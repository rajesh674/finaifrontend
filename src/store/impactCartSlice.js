import { createSlice } from "@reduxjs/toolkit";
import { logOut } from "./authSlice";

const impactCartSlice = createSlice({
  name: "impactCart",
  initialState: [],
  reducers: {
    addImpactTheme(state, action) {
      if (!state.some((item) => item.id === action.payload.id)) {
        state.push(action.payload);
      }
    },
    removeImpactTheme(state, action) {
      return state.filter((item) => item.id !== action.payload);
    },
    clearImpactCart() {
      return [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logOut.fulfilled, () => []);
  },
});

export const { addImpactTheme, removeImpactTheme, clearImpactCart } =
  impactCartSlice.actions;
export default impactCartSlice.reducer;
