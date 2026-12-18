import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../services/api";
import { logOut } from "./authSlice";

const errorMessage = (error, fallback) => {
  const detail = error.response?.data?.detail;
  return typeof detail === "string" && detail.trim()
    ? detail
    : error.message || fallback;
};

export const loadMutualFunds = createAsyncThunk(
  "mutualFunds/load",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/mutual-funds");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not load mutual fund holdings."),
      );
    }
  },
  {
    condition: (_, { getState }) => Boolean(getState().auth.user),
  },
);

export const createMutualFund = createAsyncThunk(
  "mutualFunds/create",
  async (holding, { rejectWithValue }) => {
    try {
      const response = await api.post("/mutual-funds", holding);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not save this mutual fund holding."),
      );
    }
  },
);

export const updateMutualFund = createAsyncThunk(
  "mutualFunds/update",
  async ({ id, ...holding }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/mutual-funds/${id}`, holding);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not update this mutual fund holding."),
      );
    }
  },
);

export const deleteMutualFund = createAsyncThunk(
  "mutualFunds/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/mutual-funds/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not delete this mutual fund holding."),
      );
    }
  },
);

export const previewMutualFundImport = createAsyncThunk(
  "mutualFunds/previewImport",
  async (file, { rejectWithValue }) => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await api.post(
        "/mutual-funds/import/preview",
        formData,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not read this investment file."),
      );
    }
  },
);

export const confirmMutualFundImport = createAsyncThunk(
  "mutualFunds/confirmImport",
  async (holdings, { dispatch, rejectWithValue }) => {
    try {
      const response = await api.post("/mutual-funds/import/confirm", {
        holdings,
      });
      dispatch(loadMutualFunds());
      return response.data;
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not import investment holdings."),
      );
    }
  },
);

const initialState = {
  holdings: [],
  loading: true,
  saving: false,
  deletingId: null,
  error: "",
  importPreview: null,
  importPreviewing: false,
  importing: false,
  importResult: null,
};

const mutualFundsSlice = createSlice({
  name: "mutualFunds",
  initialState,
  reducers: {
    clearMutualFundsError(state) {
      state.error = "";
    },
    clearMutualFundImportPreview(state) {
      state.importPreview = null;
      state.importResult = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logOut.fulfilled, () => initialState)
      .addCase(loadMutualFunds.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(loadMutualFunds.fulfilled, (state, action) => {
        state.holdings = action.payload;
        state.loading = false;
        state.error = "";
      })
      .addCase(loadMutualFunds.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Could not load mutual fund holdings.";
      })
      .addCase(createMutualFund.pending, (state) => {
        state.saving = true;
        state.error = "";
      })
      .addCase(createMutualFund.fulfilled, (state, action) => {
        state.saving = false;
        state.holdings.unshift(action.payload);
      })
      .addCase(createMutualFund.rejected, (state, action) => {
        state.saving = false;
        state.error =
          action.payload || "Could not save this mutual fund holding.";
      })
      .addCase(updateMutualFund.pending, (state) => {
        state.saving = true;
        state.error = "";
      })
      .addCase(updateMutualFund.fulfilled, (state, action) => {
        state.saving = false;
        state.holdings = state.holdings.map((holding) =>
          holding.id === action.payload.id ? action.payload : holding,
        );
      })
      .addCase(updateMutualFund.rejected, (state, action) => {
        state.saving = false;
        state.error =
          action.payload || "Could not update this mutual fund holding.";
      })
      .addCase(deleteMutualFund.pending, (state, action) => {
        state.deletingId = action.meta.arg;
        state.error = "";
      })
      .addCase(deleteMutualFund.fulfilled, (state, action) => {
        state.deletingId = null;
        state.holdings = state.holdings.filter(
          (holding) => holding.id !== action.payload,
        );
      })
      .addCase(deleteMutualFund.rejected, (state, action) => {
        state.deletingId = null;
        state.error =
          action.payload || "Could not delete this mutual fund holding.";
      })
      .addCase(previewMutualFundImport.pending, (state) => {
        state.importPreviewing = true;
        state.error = "";
        state.importResult = null;
      })
      .addCase(previewMutualFundImport.fulfilled, (state, action) => {
        state.importPreviewing = false;
        state.importPreview = action.payload;
      })
      .addCase(previewMutualFundImport.rejected, (state, action) => {
        state.importPreviewing = false;
        state.error =
          action.payload || "Could not read this investment file.";
      })
      .addCase(confirmMutualFundImport.pending, (state) => {
        state.importing = true;
        state.error = "";
      })
      .addCase(confirmMutualFundImport.fulfilled, (state, action) => {
        state.importing = false;
        state.importPreview = null;
        state.importResult = action.payload;
      })
      .addCase(confirmMutualFundImport.rejected, (state, action) => {
        state.importing = false;
        state.error =
          action.payload || "Could not import investment holdings.";
      });
  },
});

export const {
  clearMutualFundsError,
  clearMutualFundImportPreview,
} = mutualFundsSlice.actions;
export default mutualFundsSlice.reducer;
