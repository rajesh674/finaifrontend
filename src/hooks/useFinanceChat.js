import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  restoreConversation,
  sendChatQuestion,
  startNewConversation,
} from "../store/chatSlice";

export function useFinanceChat(setError) {
  const dispatch = useDispatch();
  const [question, setQuestion] = useState("");
  const { messages: chatMessages, busy } = useSelector((state) => state.chat);

  useEffect(() => {
    dispatch(restoreConversation());
  }, [dispatch]);

  const askAI = async (event) => {
    event.preventDefault();
    const userQuestion = question.trim();

    if (!userQuestion || busy) return;

    setError("");
    setQuestion("");

    try {
      await dispatch(sendChatQuestion(userQuestion)).unwrap();
    } catch (error) {
      console.error("FinAI chat error:", error);
    }
  };

  const startNewChat = () => {
    dispatch(startNewConversation());
    setQuestion("");
  };

  return {
    question,
    setQuestion,
    chatMessages,
    busy,
    askAI,
    startNewChat,
  };
}
