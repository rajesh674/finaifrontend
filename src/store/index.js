import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import chatReducer from "./chatSlice";
import financeReducer from "./financeSlice";
import mutualFundsReducer from "./mutualFundsSlice";
import epfPassbookReducer from "./epfPassbookSlice";
import impactCartReducer from "./impactCartSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    chat: chatReducer,
    finance: financeReducer,
    mutualFunds: mutualFundsReducer,
    epfPassbook: epfPassbookReducer,
    impactCart: impactCartReducer,
  },
});

export default store;
