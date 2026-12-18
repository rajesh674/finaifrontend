import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  BookOpen,
  Check,
  Clipboard,
  Lightbulb,
  LoaderCircle,
  Mic,
  Plus,
  PiggyBank,
  Send,
  Sparkles,
  RefreshCw,
  Square,
  Volume2,
  VolumeX,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import FormattedAssistantText from "./FormattedAssistantText";
import AgentWorkflow from "./AgentWorkflow";
import api from "../services/api";

const suggestions = [
  {
    title: "Understand my spending",
    description: "See where your recorded expenses are going.",
    prompt: "Which category has the highest expenses?",
    Icon: Wallet,
  },
  {
    title: "Build better money habits",
    description: "Find practical ways to manage your expenses.",
    prompt: "Suggest practical ways to reduce my expenses.",
    Icon: PiggyBank,
  },
  {
    title: "Learn a finance concept",
    description: "Get a plain-language explanation of a money topic.",
    prompt: "Explain the difference between saving and investing.",
    Icon: BookOpen,
  },
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function getAssistantSpeech(content) {
  if (typeof content === "string") return content;
  if (!content || typeof content !== "object") return "";
  return [
    content.highest_spending_category &&
      `Highest spending category: ${content.highest_spending_category}.`,
    content.explanation,
    ...(content.suggestions || []),
    content.conclusion,
  ]
    .filter(Boolean)
    .join(" ");
}

async function convertWebmToWav(blob) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    throw new Error(
      "This browser cannot convert its recording format for transcription.",
    );
  }

  const context = new AudioContext();
  try {
    const audio = await context.decodeAudioData(await blob.arrayBuffer());
    const targetRate = 16000;
    const frameCount = Math.ceil(audio.length * targetRate / audio.sampleRate);
    const samples = new Float32Array(frameCount);
    const channels = Array.from(
      { length: audio.numberOfChannels },
      (_, channel) => audio.getChannelData(channel),
    );
    const ratio = audio.sampleRate / targetRate;

    for (let frame = 0; frame < frameCount; frame += 1) {
      const start = Math.floor(frame * ratio);
      const end = Math.min(Math.floor((frame + 1) * ratio), audio.length);
      let total = 0;
      let count = 0;
      for (let sourceFrame = start; sourceFrame < end; sourceFrame += 1) {
        for (const channel of channels) {
          total += channel[sourceFrame];
          count += 1;
        }
      }
      samples[frame] = count ? total / count : 0;
    }

    const wav = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(wav);
    const writeText = (offset, text) => {
      for (let index = 0; index < text.length; index += 1) {
        view.setUint8(offset + index, text.charCodeAt(index));
      }
    };
    writeText(0, "RIFF");
    view.setUint32(4, wav.byteLength - 8, true);
    writeText(8, "WAVE");
    writeText(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeText(36, "data");
    view.setUint32(40, samples.length * 2, true);
    samples.forEach((sample, index) => {
      const value = Math.max(-1, Math.min(1, sample));
      view.setInt16(
        44 + index * 2,
        value < 0 ? value * 0x8000 : value * 0x7fff,
        true,
      );
    });
    return new Blob([wav], { type: "audio/wav" });
  } finally {
    await context.close();
  }
}

export default function AssistantChat({
  question,
  setQuestion,
  chatMessages,
  busy,
  askAI,
  startNewChat,
}) {
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [speakingMessage, setSpeakingMessage] = useState(null);
  const [pendingSpeechMessage, setPendingSpeechMessage] = useState(null);
  const [copiedMessage, setCopiedMessage] = useState(null);
  const [actionError, setActionError] = useState("");
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const audioContextRef = useRef(null);
  const speechReaderRef = useRef(null);
  const speechSourcesRef = useRef(new Set());
  const speechScheduleTimeRef = useRef(0);
  const speechRequestRef = useRef(0);
  const composerRef = useRef(null);
  const chatEndRef = useRef(null);
  const recordingSupported =
    typeof window !== "undefined" &&
    typeof window.MediaRecorder !== "undefined" &&
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia);
  const speechOutputSupported =
    typeof window !== "undefined" && typeof window.Audio === "function";

  useEffect(
    () => () => {
      window.clearTimeout(recordingTimerRef.current);
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.onstop = null;
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      speechRequestRef.current += 1;
      clearSpeechAudio();
    },
    [],
  );

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chatMessages.length, busy]);

  useEffect(() => {
    if (chatMessages.length === 0) setCopiedMessage(null);
  }, [chatMessages.length]);

  function getRecordingMimeType() {
    const candidates = [
      "audio/webm;codecs=opus",
      "audio/mp4",
      "audio/ogg;codecs=opus",
      "audio/webm",
      "audio/ogg",
    ];
    if (typeof window.MediaRecorder.isTypeSupported !== "function") return;
    return candidates.find((mimeType) =>
      window.MediaRecorder.isTypeSupported(mimeType),
    );
  }

  function stopVoiceInput() {
    if (listening) {
      window.clearTimeout(recordingTimerRef.current);
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }
      return;
    }
  }

  async function toggleVoiceInput() {
    if (listening) {
      stopVoiceInput();
      return;
    }

    if (!recordingSupported) {
      setVoiceError(
        window.isSecureContext
          ? "This browser does not support audio recording. You can type your question instead."
          : "Microphone recording requires a secure connection (HTTPS or localhost).",
      );
      return;
    }

    try {
      setVoiceError("");
      setVoiceStatus("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];
      const mimeType = getRecordingMimeType();
      const recorder = new window.MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined,
      );
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size) audioChunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        window.clearTimeout(recordingTimerRef.current);
        setVoiceError("Recording failed. Please try again or type your question.");
        setListening(false);
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
      };
      recorder.onstop = async () => {
        window.clearTimeout(recordingTimerRef.current);
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setListening(false);

        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || mimeType || "application/octet-stream",
        });
        audioChunksRef.current = [];
        if (!blob.size) {
          setVoiceError("No audio was recorded. Try again when you are ready.");
          setVoiceStatus("");
          return;
        }

        setTranscribing(true);
        setVoiceStatus("Transcribing your recording…");
        try {
          const uploadBlob = blob.type.includes("webm")
            ? await convertWebmToWav(blob)
            : blob;
          const extension = uploadBlob.type.includes("wav")
            ? "wav"
            : uploadBlob.type.includes("mp4")
              ? "m4a"
              : uploadBlob.type.includes("ogg")
                ? "ogg"
                : uploadBlob.type.includes("webm")
                  ? "webm"
                  : "audio";
          const formData = new FormData();
          formData.append("audio", uploadBlob, `voice-question.${extension}`);
          const response = await api.post("/chat/transcribe", formData, {
            timeout: 60000,
          });
          const transcript = response.data.transcript?.trim();
          if (!transcript) {
            throw new Error("No speech was recognized. Please try again.");
          }
          setQuestion(transcript.slice(0, 1000));
          setVoiceStatus("Voice captured. Review your question, then ask FinAI.");
        } catch (error) {
          setVoiceStatus("");
          setVoiceError(
            error.response?.data?.detail ||
              error.message ||
              "Voice transcription failed. Please try again or type your question.",
          );
        } finally {
          setTranscribing(false);
          recorderRef.current = null;
        }
      };
      recorder.start();
      setListening(true);
      setVoiceStatus("Recording… Speak your question, then select Stop.");
      recordingTimerRef.current = window.setTimeout(() => {
        if (recorder.state === "recording") {
          setVoiceStatus("Recording limit reached. Transcribing your question…");
          recorder.stop();
        }
      }, 60000);
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      const errorName = error.name;
      setVoiceError(
        errorName === "NotAllowedError" || errorName === "SecurityError"
          ? "Microphone access was denied. Allow microphone access in browser settings."
          : errorName === "NotFoundError"
            ? "No microphone was found. Connect a microphone or type your question."
            : `Could not start recording: ${error.message || "please try again"}`,
      );
    }
  }

  function clearSpeechAudio() {
    const reader = speechReaderRef.current;
    speechReaderRef.current = null;
    if (reader) {
      reader.cancel().catch(() => {});
    }
    speechSourcesRef.current.forEach((source) => {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // A scheduled source may have already stopped.
      }
    });
    speechSourcesRef.current.clear();
    const audioContext = audioContextRef.current;
    audioContextRef.current = null;
    if (audioContext && audioContext.state !== "closed") {
      audioContext.close().catch((error) => {
        console.error("Could not close speech audio context:", error);
      });
    }
  }

  function stopSpeechOutput() {
    speechRequestRef.current += 1;
    clearSpeechAudio();
    setSpeakingMessage(null);
    setPendingSpeechMessage(null);
    setVoiceStatus("");
  }

  async function toggleSpeechOutput(messageId, content) {
    if (speakingMessage === messageId) {
      stopSpeechOutput();
      return;
    }

    const text = getAssistantSpeech(content);
    if (!text) {
      setVoiceError("This response does not contain text to read aloud.");
      return;
    }

    stopSpeechOutput();
    const requestId = ++speechRequestRef.current;
    setVoiceError("");
    setVoiceStatus("Connecting to speech service…");
    setSpeakingMessage(messageId);
    setPendingSpeechMessage(messageId);

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      setSpeakingMessage(null);
      setPendingSpeechMessage(null);
      setVoiceStatus("");
      setVoiceError("This browser does not support streamed audio playback.");
      return;
    }

    const audioContext = new AudioContext();
    audioContextRef.current = audioContext;
    speechScheduleTimeRef.current = audioContext.currentTime;
    const resumePromise =
      audioContext.state === "suspended"
        ? audioContext.resume()
        : Promise.resolve();

    try {
      const response = await fetch(api.getUri({ url: "/chat/synthesize" }), {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "audio/L16",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) {
        let detail = `Speech generation failed (${response.status}).`;
        try {
          const errorPayload = await response.json();
          if (typeof errorPayload.detail === "string") {
            detail = errorPayload.detail;
          }
        } catch {
          // Keep the HTTP status message when the response is not JSON.
        }
        throw new Error(detail);
      }
      if (!response.body) {
        throw new Error("This browser cannot receive streamed speech audio.");
      }
      await resumePromise;
      if (requestId !== speechRequestRef.current) return;

      const reader = response.body.getReader();
      speechReaderRef.current = reader;
      let pendingByte = null;
      let hasAudio = false;
      let streamEnded = false;
      const finishPlayback = () => {
        if (
          streamEnded &&
          speechSourcesRef.current.size === 0 &&
          requestId === speechRequestRef.current
        ) {
          audioContextRef.current = null;
          audioContext.close().catch((error) => {
            console.error("Could not close speech audio context:", error);
          });
          setSpeakingMessage(null);
          setPendingSpeechMessage(null);
          setVoiceStatus("");
        }
      };

      while (requestId === speechRequestRef.current) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value?.length) continue;

        const chunk = new Uint8Array(
          value.length + (pendingByte === null ? 0 : 1),
        );
        let offset = 0;
        if (pendingByte !== null) {
          chunk[0] = pendingByte;
          pendingByte = null;
          offset = 1;
        }
        chunk.set(value, offset);
        const usableLength = chunk.length - (chunk.length % 2);
        if (usableLength === 0) {
          pendingByte = chunk[0];
          continue;
        }
        if (usableLength < chunk.length) pendingByte = chunk[usableLength];

        const frameCount = usableLength / 2;
        const audioBuffer = audioContext.createBuffer(1, frameCount, 24000);
        const samples = audioBuffer.getChannelData(0);
        const data = new DataView(chunk.buffer, chunk.byteOffset, usableLength);
        for (let frame = 0; frame < frameCount; frame += 1) {
          samples[frame] = data.getInt16(frame * 2, true) / 32768;
        }

        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.onended = () => {
          speechSourcesRef.current.delete(source);
          finishPlayback();
        };
        speechSourcesRef.current.add(source);
        const startTime = Math.max(
          speechScheduleTimeRef.current,
          audioContext.currentTime + 0.01,
        );
        source.start(startTime);
        speechScheduleTimeRef.current =
          startTime + audioBuffer.duration;
        if (!hasAudio) {
          hasAudio = true;
          setPendingSpeechMessage(null);
          setVoiceStatus("Speaking response…");
        }
      }

      if (pendingByte !== null) {
        throw new Error("The generated speech audio stream was incomplete.");
      }
      if (!hasAudio) {
        throw new Error("Speech generation returned no audio.");
      }
      if (speechReaderRef.current === reader) {
        speechReaderRef.current = null;
      }
      reader.releaseLock();
      streamEnded = true;
      finishPlayback();
    } catch (error) {
      if (requestId !== speechRequestRef.current) return;
      console.error("Could not read FinAI response aloud:", error);
      clearSpeechAudio();
      setSpeakingMessage(null);
      setPendingSpeechMessage(null);
      setVoiceStatus("");
      setVoiceError(
        error.message || "Speech generation is temporarily unavailable.",
      );
    }
  }

  function handleComposerKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  async function copyResponse(messageId, content) {
    const text = getAssistantSpeech(content);
    if (!text) {
      setActionError("This response does not contain text to copy.");
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setActionError("");
      setCopiedMessage(messageId);
    } catch (error) {
      console.error("Could not copy FinAI response:", error);
      setActionError("Could not copy the response. Check clipboard permissions and try again.");
    }
  }

  return (
    <section className="panel ai-panel">
      <div className="ai-header">
        <div className="ai-brand">
          <div className="ai-brand-icon">
            <Bot size={25} />
          </div>
          <div>
            <span className="section-label">GENERATIVE AI</span>
            <h3>Meet your FinAI assistant</h3>
            <p>Ask questions about your recorded financial activity.</p>
          </div>
        </div>
        <div className="ai-header-actions">
          <button
            type="button"
            className="new-chat-button"
            onClick={startNewChat}
          >
            <Plus size={15} />
            New Chat
          </button>
          <Link className="ai-history-link" to="/chat-history">
            Chat history
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <span className="ai-status">
            <i /> Ready to help
          </span>
        </div>
      </div>

      <form className="ai-input-form" onSubmit={askAI}>
        <textarea
          ref={composerRef}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={handleComposerKeyDown}
          placeholder="Ask about your spending, savings, or a finance concept..."
          maxLength={1000}
          rows={2}
          aria-label="Ask FinAI a question"
        />
        <button
          type="button"
          className={`ai-voice-button${listening ? " listening" : ""}`}
          onClick={toggleVoiceInput}
          disabled={!recordingSupported || busy || transcribing}
          aria-label={
            listening
              ? "Stop recording"
              : transcribing
                ? "Transcribing recording"
                : "Ask by voice"
          }
          title={
            recordingSupported
              ? "Ask by voice"
              : "Audio recording requires a supported browser and HTTPS or localhost"
          }
        >
          {transcribing ? (
            <LoaderCircle size={17} className="spin" aria-hidden="true" />
          ) : listening ? (
            <Square size={15} aria-hidden="true" />
          ) : (
            <Mic size={17} aria-hidden="true" />
          )}
          {transcribing ? "Transcribing" : listening ? "Stop" : "Voice"}
        </button>
        <button
          type="submit"
          className="primary-button ai-submit"
          disabled={busy || listening || transcribing || !question.trim()}
        >
          {busy ? (
            <RefreshCw size={17} className="spin" />
          ) : (
            <Send size={17} />
          )}
          {busy ? "Thinking..." : "Ask FinAI"}
        </button>
      </form>
      <div className="ai-composer-meta">
        <span>Enter to send · Shift + Enter for a new line</span>
        <span>{question.length}/1000</span>
      </div>

      {voiceStatus && (
        <p className="ai-voice-status" role="status">{voiceStatus}</p>
      )}
      <p className="ai-voice-hint">
        Voice recordings are sent to FinAI’s backend and Gemini for transcription.
        Review the transcript before sending it as a chat question.
      </p>
      {!recordingSupported && (
        <p className="ai-voice-hint">
          Audio recording is unavailable here. You can still type your question.
        </p>
      )}
      {voiceError && (
        <p className="ai-voice-error" role="alert">{voiceError}</p>
      )}
      {actionError && (
        <p className="ai-voice-error" role="alert">{actionError}</p>
      )}

      {chatMessages.length === 0 && !busy && (
        <div className="ai-welcome">
          <div className="ai-welcome-heading">
            <Sparkles size={17} aria-hidden="true" />
            <div>
              <strong>What would you like to explore?</strong>
              <span>Choose a starting point or ask in your own words.</span>
            </div>
          </div>
          <div className="ai-prompt-cards">
            {suggestions.map(({ title, description, prompt, Icon }) => (
              <button
                className="ai-prompt-card"
                key={title}
                type="button"
                onClick={() => {
                  setQuestion(prompt);
                  composerRef.current?.focus();
                }}
              >
                <Icon size={18} aria-hidden="true" />
                <strong>{title}</strong>
                <span>{description}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}

      {busy && (
        <div className="ai-loading">
          <Sparkles size={20} />
          FinAI is analyzing your financial data...
        </div>
      )}

      {chatMessages.length > 0 && (
        <div className="chat-history">
          {chatMessages.map((message, index) => {
            const isAssistant = message.role === "assistant";
            const content = message.content;

            return (
              <div
                className={`chat-message ${message.role}`}
                key={message.id ?? index}
              >
                <div className="chat-message-avatar">
                  {isAssistant ? <Bot size={18} /> : <span>Y</span>}
                </div>
                <div className="chat-message-content">
                  <div className="chat-message-heading">
                    <strong>{isAssistant ? "FinAI" : "You"}</strong>
                    {isAssistant && (
                      <div className="ai-message-actions">
                        {speechOutputSupported && (
                          <button
                            type="button"
                            className="ai-read-aloud-button"
                            onClick={() =>
                              toggleSpeechOutput(message.id ?? index, content)
                            }
                            aria-label={
                              pendingSpeechMessage === (message.id ?? index)
                                ? "Cancel speech generation"
                                : speakingMessage === (message.id ?? index)
                                  ? "Stop reading response aloud"
                                  : "Read response aloud"
                            }
                            aria-live="polite"
                          >
                            {pendingSpeechMessage === (message.id ?? index) ? (
                              <LoaderCircle
                                size={15}
                                className="spin"
                                aria-hidden="true"
                              />
                            ) : speakingMessage === (message.id ?? index) ? (
                              <VolumeX size={15} aria-hidden="true" />
                            ) : (
                              <Volume2 size={15} aria-hidden="true" />
                            )}
                            {pendingSpeechMessage === (message.id ?? index)
                              ? "Preparing…"
                              : speakingMessage === (message.id ?? index)
                                ? "Stop"
                                : "Read aloud"}
                          </button>
                        )}
                        <button
                          type="button"
                          className="ai-read-aloud-button"
                          onClick={() =>
                            copyResponse(message.id ?? index, content)
                          }
                          aria-label={
                            copiedMessage === (message.id ?? index)
                              ? "Response copied"
                              : "Copy response"
                          }
                        >
                          {copiedMessage === (message.id ?? index) ? (
                            <Check size={15} aria-hidden="true" />
                          ) : (
                            <Clipboard size={15} aria-hidden="true" />
                          )}
                          {copiedMessage === (message.id ?? index)
                            ? "Copied"
                            : "Copy"}
                        </button>
                      </div>
                    )}
                  </div>
                  {isAssistant && typeof content === "object" ? (
                    <>
                      {content.highest_spending_category && (
                        <div className="highest-expense">
                          <span>Highest spending category</span>
                          <div>
                            <strong>
                              {content.highest_spending_category}
                            </strong>
                            <b>{money(content.highest_spending_amount)}</b>
                          </div>
                        </div>
                      )}
                      {content.explanation && (
                        <div className="ai-explanation">
                          {content.question_type !== "financial_knowledge" && (
                            <h4>Analysis</h4>
                          )}
                          <FormattedAssistantText text={content.explanation} />
                        </div>
                      )}
                      {content.suggestions?.length > 0 && (
                        <div className="ai-suggestions">
                          <h4>
                            <Lightbulb size={17} />
                            Practical suggestions
                          </h4>
                          {content.suggestions.map((item, itemIndex) => (
                            <div
                              className="ai-suggestion-item"
                              key={itemIndex}
                            >
                              <span>{itemIndex + 1}</span>
                              <p>{item}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      {content.conclusion && (
                        <div className="ai-conclusion">
                          <strong>FinAI conclusion</strong>
                          <p>{content.conclusion}</p>
                        </div>
                      )}
                    </>
                  ) : (
                    isAssistant ? (
                      <FormattedAssistantText
                        text={
                          typeof content === "string"
                            ? content
                            : JSON.stringify(content)
                        }
                      />
                    ) : (
                      <p>
                        {typeof content === "string"
                          ? content
                          : JSON.stringify(content)}
                      </p>
                    )
                  )}
                  {isAssistant && typeof content === "object" && (
                    <AgentWorkflow
                      steps={content.workflow_steps}
                      sources={content.rag_sources}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div ref={chatEndRef} />

      <div className="ai-disclaimer">
        <Sparkles size={14} />
        FinAI uses your saved records for account questions. Responses are
        informational, not personalized investment, tax, or legal advice.
      </div>
    </section>
  );
}
