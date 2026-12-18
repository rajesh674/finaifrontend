import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../services/api";
import { logOut } from "./authSlice";

const errorMessage = (error, fallback) => {
  const detail = error.response?.data?.detail;
  return typeof detail === "string" && detail.trim()
    ? detail
    : error.message || fallback;
};

export const loadEPFContributions = createAsyncThunk(
  "epfPassbook/load",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/epf-passbook");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not load EPF contribution history."),
      );
    }
  },
  {
    condition: (_, { getState }) => Boolean(getState().auth.user),
  },
);

export const previewEPFImport = createAsyncThunk(
  "epfPassbook/previewImport",
  async (file, { rejectWithValue }) => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await api.post(
        "/epf-passbook/import/preview",
        formData,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not read this EPF passbook."),
      );
    }
  },
);

export const confirmEPFImport = createAsyncThunk(
  "epfPassbook/confirmImport",
  async (contributions, { dispatch, rejectWithValue }) => {
    try {
      const response = await api.post("/epf-passbook/import/confirm", {
        contributions,
      });
      dispatch(loadEPFContributions());
      return response.data;
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not import EPF contributions."),
      );
    }
  },
);

const initialState = {
  contributions: [],
  loading: true,
  error: "",
  importPreview: null,
  importPreviewing: false,
  importing: false,
  importResult: null,
};

const epfPassbookSlice = createSlice({
  name: "epfPassbook",
  initialState,
  reducers: {
    clearEPFError(state) {
      state.error = "";
    },
    clearEPFImportPreview(state) {
      state.importPreview = null;
      state.importResult = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logOut.fulfilled, () => initialState)
      .addCase(loadEPFContributions.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(loadEPFContributions.fulfilled, (state, action) => {
        state.contributions = action.payload;
        state.loading = false;
        state.error = "";
      })
      .addCase(loadEPFContributions.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Could not load EPF contribution history.";
      })
      .addCase(previewEPFImport.pending, (state) => {
        state.importPreviewing = true;
        state.importResult = null;
        state.error = "";
      })
      .addCase(previewEPFImport.fulfilled, (state, action) => {
        state.importPreviewing = false;
        state.importPreview = action.payload;
      })
      .addCase(previewEPFImport.rejected, (state, action) => {
        state.importPreviewing = false;
        state.error = action.payload || "Could not read this EPF passbook.";
      })
      .addCase(confirmEPFImport.pending, (state) => {
        state.importing = true;
        state.error = "";
      })
      .addCase(confirmEPFImport.fulfilled, (state, action) => {
        state.importing = false;
        state.importPreview = null;
        state.importResult = action.payload;
      })
      .addCase(confirmEPFImport.rejected, (state, action) => {
        state.importing = false;
        state.error = action.payload || "Could not import EPF contributions.";
      });
  },
});

export const { clearEPFError, clearEPFImportPreview } =
  epfPassbookSlice.actions;
export default epfPassbookSlice.reducer;
