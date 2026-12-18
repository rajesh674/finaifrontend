import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../services/api";

const CONVERSATION_STORAGE_KEY = "finai_conversation_id";

const getErrorMessage = (error, fallback) => {
  const detail = error.response?.data?.detail;
  return typeof detail === "string" ? detail : error.message || fallback;
};

const authRequest = (endpoint) =>
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await api.post(`/auth/${endpoint}`, credentials);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Authentication failed."));
    }
  };

export const checkAuth = createAsyncThunk(
  "auth/check",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/auth/me");
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) return null;
      return rejectWithValue(
        "Could not connect to FinAI. Check that the backend is running.",
      );
    }
  },
);

export const signIn = createAsyncThunk("auth/signIn", authRequest("login"));
export const signUp = createAsyncThunk("auth/signUp", authRequest("signup"));

export const logOut = createAsyncThunk(
  "auth/logOut",
  async (_, { rejectWithValue }) => {
    try {
      await api.post("/auth/logout");
      localStorage.removeItem(CONVERSATION_STORAGE_KEY);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Could not sign out. Please try again."),
      );
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    checked: false,
    submitting: false,
    error: "",
  },
  reducers: {
    clearAuthError(state) {
      state.error = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.checked = true;
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.user = null;
        state.checked = true;
        state.error = action.payload || "Could not verify your session.";
      })
      .addCase(signIn.pending, (state) => {
        state.submitting = true;
        state.error = "";
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.user = action.payload;
        state.submitting = false;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Could not sign in.";
      })
      .addCase(signUp.pending, (state) => {
        state.submitting = true;
        state.error = "";
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.user = action.payload;
        state.submitting = false;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Could not create your account.";
      })
      .addCase(logOut.pending, (state) => {
        state.submitting = true;
        state.error = "";
      })
      .addCase(logOut.fulfilled, (state) => {
        state.user = null;
        state.submitting = false;
      })
      .addCase(logOut.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Could not sign out.";
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
