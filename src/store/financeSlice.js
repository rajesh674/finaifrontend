import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../services/api";
import { logOut } from "./authSlice";

const connectionError =
  "Cannot connect to FinAI. Please check that your backend is running.";

export const loadFinanceData = createAsyncThunk(
  "finance/loadData",
  async (_, { rejectWithValue }) => {
    try {
      const [summaryResponse, transactionResponse] = await Promise.all([
        api.get("/analytics/summary"),
        api.get("/transactions"),
      ]);

      return {
        summary: summaryResponse.data,
        transactions: transactionResponse.data,
      };
    } catch {
      return rejectWithValue(connectionError);
    }
  },
  {
    condition: (_, { getState }) => Boolean(getState().auth.user),
  },
);

export const addTransaction = createAsyncThunk(
  "finance/addTransaction",
  async (transaction, { dispatch, rejectWithValue }) => {
    try {
      await api.post("/transactions", transaction);
      await dispatch(loadFinanceData());
      return true;
    } catch {
      return rejectWithValue("Could not save transaction. Please try again.");
    }
  },
);

export const deleteTransaction = createAsyncThunk(
  "finance/deleteTransaction",
  async (id, { dispatch, rejectWithValue }) => {
    try {
      await api.delete(`/transactions/${id}`);
      await dispatch(loadFinanceData());
      return id;
    } catch {
      return rejectWithValue("Could not delete transaction.");
    }
  },
);

export const previewTransactionImport = createAsyncThunk(
  "finance/previewTransactionImport",
  async (file, { rejectWithValue }) => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await api.post("/transactions/import/preview", formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Could not read this file.",
      );
    }
  },
);

export const confirmTransactionImport = createAsyncThunk(
  "finance/confirmTransactionImport",
  async (transactions, { dispatch, rejectWithValue }) => {
    try {
      const response = await api.post("/transactions/import/confirm", {
        transactions,
      });
      await dispatch(loadFinanceData());
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Could not import transactions.",
      );
    }
  },
);

const initialState = {
  summary: null,
  transactions: [],
  loading: true,
  saving: false,
  deletingId: null,
  error: "",
  requestId: null,
  importPreview: null,
  importLoading: false,
  importing: false,
};

const financeSlice = createSlice({
  name: "finance",
  initialState,
  reducers: {
    clearFinanceError(state) {
      state.error = "";
    },
    clearImportPreview(state) {
      state.importPreview = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logOut.fulfilled, () => initialState)
      .addCase(loadFinanceData.pending, (state, action) => {
        state.loading = true;
        state.requestId = action.meta.requestId;
      })
      .addCase(loadFinanceData.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.summary = action.payload.summary;
        state.transactions = action.payload.transactions;
        state.loading = false;
        state.error = "";
        state.requestId = null;
      })
      .addCase(loadFinanceData.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload || connectionError;
        state.requestId = null;
      })
      .addCase(addTransaction.pending, (state) => {
        state.saving = true;
        state.error = "";
      })
      .addCase(addTransaction.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(addTransaction.rejected, (state, action) => {
        state.saving = false;
        state.error =
          action.payload || "Could not save transaction. Please try again.";
      })
      .addCase(deleteTransaction.pending, (state, action) => {
        state.deletingId = action.meta.arg;
        state.error = "";
      })
      .addCase(deleteTransaction.fulfilled, (state) => {
        state.deletingId = null;
      })
      .addCase(deleteTransaction.rejected, (state, action) => {
        state.deletingId = null;
        state.error = action.payload || "Could not delete transaction.";
      })
      .addCase(previewTransactionImport.pending, (state) => {
        state.importLoading = true;
        state.error = "";
      })
      .addCase(previewTransactionImport.fulfilled, (state, action) => {
        state.importLoading = false;
        state.importPreview = action.payload;
      })
      .addCase(previewTransactionImport.rejected, (state, action) => {
        state.importLoading = false;
        state.error = action.payload || "Could not read this file.";
      })
      .addCase(confirmTransactionImport.pending, (state) => {
        state.importing = true;
        state.error = "";
      })
      .addCase(confirmTransactionImport.fulfilled, (state) => {
        state.importing = false;
        state.importPreview = null;
      })
      .addCase(confirmTransactionImport.rejected, (state, action) => {
        state.importing = false;
        state.error = action.payload || "Could not import transactions.";
      });
  },
});

export const { clearFinanceError, clearImportPreview } = financeSlice.actions;
export default financeSlice.reducer;
