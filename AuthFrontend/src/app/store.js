import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";

// ===================================================
// REDUX STORE CONFIGURATION
// ===================================================
const store = configureStore({
  reducer: {
    // Add our auth slice to the store
    auth: authReducer
  }
});

export { store };
export default store;
