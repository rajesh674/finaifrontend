import { useEffect, useState } from "react";
import { Bot, MessageSquareText, UserRound } from "lucide-react";
import AgentWorkflow from "../components/AgentWorkflow";
import FormattedAssistantText from "../components/FormattedAssistantText";
import api from "../services/api";

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

function MessageContent({ content, isAssistant }) {
  if (typeof content === "string") {
    return isAssistant ? (
      <FormattedAssistantText text={content} />
    ) : (
      <p>{content}</p>
    );
  }
  if (!content || typeof content !== "object") {
    return <p>{String(content ?? "")}</p>;
  }

  const explanation = content.explanation || content.analysis;
  return (
    <>
      {content.highest_spending_category && (
        <p>
          Highest spending category: <strong>{content.highest_spending_category}</strong>
          {content.highest_spending_amount != null &&
            ` · ₹${Number(content.highest_spending_amount).toLocaleString("en-IN")}`}
        </p>
      )}
      {explanation && (
        <FormattedAssistantText
          text={explanation}
          className="chat-history-assistant-answer"
        />
      )}
      {content.suggestions?.length > 0 && (
        <ul className="chat-history-suggestions">
          {content.suggestions.map((suggestion, index) => (
            <li key={`${index}-${suggestion}`}>{suggestion}</li>
          ))}
        </ul>
      )}
      {content.conclusion && <p><strong>{content.conclusion}</strong></p>}
      <AgentWorkflow
        steps={content.workflow_steps}
        sources={content.rag_sources}
      />
      {!explanation &&
        !content.highest_spending_category &&
        !content.conclusion && <p>No text content in this response.</p>}
    </>
  );
}

export default function ChatHistoryPage() {
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/chat")
      .then((response) => {
        if (!active) return;
        const items = response.data.conversations || [];
        setConversations(items);
        setSelectedId(items[0]?.id || null);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.detail ||
              "Could not load your saved chat history.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return undefined;
    }

    let active = true;
    setLoadingMessages(true);
    setError("");
    api.get(`/chat/${selectedId}/history`)
      .then((response) => {
        if (active) setMessages(response.data.messages || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.detail ||
              "Could not load this conversation.",
          );
          setMessages([]);
        }
      })
      .finally(() => {
        if (active) setLoadingMessages(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId]);

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedId,
  );

  return (
    <>
      <section className="page-intro wealth-report-intro">
        <span className="section-label">FINAI ASSISTANT</span>
        <h2>Chat History</h2>
        <p>Revisit previous conversations with your FinAI assistant.</p>
      </section>

      {error && <div className="error-banner" role="alert">{error}</div>}

      <section className="chat-history-layout">
        <aside className="panel chat-history-list-panel">
          <div className="section-heading">
            <div>
              <span className="section-label">SAVED CONVERSATIONS</span>
              <h3>Your chats</h3>
            </div>
          </div>
          {loadingList ? (
            <div className="loading-state">Loading chat history...</div>
          ) : conversations.length ? (
            <div className="chat-history-list">
              {conversations.map((conversation) => (
                <button
                  type="button"
                  key={conversation.id}
                  className={`chat-history-list-item${
                    selectedId === conversation.id ? " selected" : ""
                  }`}
                  onClick={() => setSelectedId(conversation.id)}
                  aria-current={selectedId === conversation.id ? "true" : undefined}
                >
                  <strong>{conversation.title}</strong>
                  <span>{formatDate(conversation.last_message_at)}</span>
                  <small>
                    {conversation.message_count}{" "}
                    {conversation.message_count === 1 ? "message" : "messages"}
                  </small>
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-state chat-history-empty">
              <MessageSquareText size={25} aria-hidden="true" />
              <strong>No saved chats yet</strong>
              <p>Conversations appear here after you chat with FinAI.</p>
            </div>
          )}
        </aside>

        <section className="panel chat-history-detail-panel">
          {selectedConversation && (
            <div className="section-heading chat-history-detail-heading">
              <div>
                <span className="section-label">CONVERSATION</span>
                <h3>{selectedConversation.title}</h3>
                <p>Started {formatDate(selectedConversation.created_at)}</p>
              </div>
            </div>
          )}
          {loadingMessages ? (
            <div className="loading-state">Loading conversation...</div>
          ) : messages.length ? (
            <div className="chat-history-messages">
              {messages.map((message) => {
                const isAssistant = message.role === "assistant";
                return (
                  <article
                    className={`chat-history-message ${message.role}`}
                    key={message.id}
                  >
                    <span className="chat-history-message-icon">
                      {isAssistant ? (
                        <Bot size={17} aria-hidden="true" />
                      ) : (
                        <UserRound size={17} aria-hidden="true" />
                      )}
                    </span>
                    <div className="chat-history-message-body">
                      <div className="chat-history-message-meta">
                        <strong>{isAssistant ? "FinAI" : "You"}</strong>
                        <time dateTime={message.created_at}>
                          {formatDate(message.created_at)}
                        </time>
                      </div>
                      <MessageContent
                        content={message.content}
                        isAssistant={isAssistant}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          ) : !loadingMessages && selectedConversation ? (
            <div className="empty-state chat-history-empty">
              <p>This conversation has no saved messages.</p>
            </div>
          ) : !loadingList && !conversations.length ? (
            <div className="empty-state chat-history-empty">
              <MessageSquareText size={25} aria-hidden="true" />
              <strong>Select a conversation</strong>
              <p>Choose a saved chat to view its messages.</p>
            </div>
          ) : null}
        </section>
      </section>
    </>
  );
}
