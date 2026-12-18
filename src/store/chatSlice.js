import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../services/api";
import { logOut } from "./authSlice";

const CONVERSATION_STORAGE_KEY = "finai_conversation_id";

export const restoreConversation = createAsyncThunk(
  "chat/restoreConversation",
  async () => {
    const savedId = localStorage.getItem(CONVERSATION_STORAGE_KEY);
    if (!savedId) return null;

    try {
      const response = await api.get(`/chat/${savedId}/history`);
      return {
        conversationId: savedId,
        messages: response.data.messages || [],
      };
    } catch (error) {
      console.error("Could not restore chat history:", error);
      localStorage.removeItem(CONVERSATION_STORAGE_KEY);
      return null;
    }
  },
);

export const sendChatQuestion = createAsyncThunk(
  "chat/sendQuestion",
  async (question, { getState }) => {
    const { conversationId } = getState().chat;
    const userId = getState().auth.user?.id;
    const response = await api.post("/chat", {
      question,
      ...(conversationId && { conversation_id: conversationId }),
    });

    if (getState().auth.user?.id === userId) {
      localStorage.setItem(
        CONVERSATION_STORAGE_KEY,
        response.data.conversation_id,
      );
    }
    return response.data;
  },
);

export const startNewConversation = () => (dispatch) => {
  localStorage.removeItem(CONVERSATION_STORAGE_KEY);
  dispatch(clearConversation());
};

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    conversationId: null,
    messages: [],
    busy: false,
    activeRequestId: null,
    restoreRequestId: null,
  },
  reducers: {
    clearConversation(state) {
      state.conversationId = null;
      state.messages = [];
      state.busy = false;
      state.activeRequestId = null;
      state.restoreRequestId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logOut.fulfilled, () => ({
        conversationId: null,
        messages: [],
        busy: false,
        activeRequestId: null,
        restoreRequestId: null,
      }))
      .addCase(restoreConversation.pending, (state, action) => {
        state.restoreRequestId = action.meta.requestId;
      })
      .addCase(restoreConversation.fulfilled, (state, action) => {
        if (state.restoreRequestId !== action.meta.requestId) return;
        state.restoreRequestId = null;
        if (!action.payload) return;
        state.conversationId = action.payload.conversationId;
        state.messages = action.payload.messages;
      })
      .addCase(sendChatQuestion.pending, (state, action) => {
        state.activeRequestId = action.meta.requestId;
        state.restoreRequestId = null;
        state.busy = true;
        state.messages.push({
          role: "user",
          content: action.meta.arg,
        });
      })
      .addCase(sendChatQuestion.fulfilled, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;
        const { conversation_id: conversationId, answer } = action.payload;
        state.conversationId = conversationId;
        state.messages.push({ role: "assistant", content: answer });
        state.busy = false;
        state.activeRequestId = null;
      })
      .addCase(sendChatQuestion.rejected, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;
        state.messages.push({
          role: "assistant",
          content: {
            explanation:
              "I could not process your request. Please check your backend and Gemini configuration.",
            suggestions: [],
            conclusion: "Please try again.",
          },
        });
        state.busy = false;
        state.activeRequestId = null;
      });
  },
});

export const { clearConversation } = chatSlice.actions;
export default chatSlice.reducer;
