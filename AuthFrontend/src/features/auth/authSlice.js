import { createSlice } from "@reduxjs/toolkit";
import { loginUser, registerUser, logoutUser, refreshAuthToken } from "./authApi";
import { getCookie, setCookie, deleteCookie } from "../../utils/cookieUtils";

// ===================================================
// INITIAL STATE
// ===================================================
const initialState = {
  user: null,           // User object: { id, email, name, role }
  accessToken: null,    // JWT accessToken
  refreshToken: null,   // JWT refreshToken (stored in state for refresh logic)
  loading: false,       // Loading state for async operations
  error: null           // Error message for display
};

// Load tokens from cookies if they exist (for page refresh)
const savedAccessToken = getCookie("accessToken");
const savedRefreshToken = getCookie("refreshToken");
const savedUser = getCookie("user");

if (savedAccessToken && savedRefreshToken) {
  initialState.accessToken = savedAccessToken;
  initialState.refreshToken = savedRefreshToken;
  if (savedUser) {
    try {
      initialState.user = JSON.parse(decodeURIComponent(savedUser));
    } catch (e) {
      // If cookie parsing fails, just skip
    }
  }
}

// ===================================================
// AUTH SLICE
// ===================================================
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Clear error message
    clearError: (state) => {
      state.error = null;
    },

    // Set tokens manually (used by axios interceptor)
    setTokens: (state, action) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      setCookie("accessToken", action.payload.accessToken, 7);
      setCookie("refreshToken", action.payload.refreshToken, 7);
    },

    // Clear all auth data (logout)
    clearAuth: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.error = null;
      deleteCookie("accessToken");
      deleteCookie("refreshToken");
      deleteCookie("user");
    }
  },
  extraReducers: (builder) => {
    // ===================================================
    // LOGIN USER
    // ===================================================
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        const { accessToken, refreshToken, user } = action.payload;

        // Save tokens and user to state
        state.accessToken = accessToken;
        state.refreshToken = refreshToken;
        state.user = user;

        // Persist to cookies for persistence across page refresh
        setCookie("accessToken", accessToken, 7);
        setCookie("refreshToken", refreshToken, 7);
        setCookie("user", encodeURIComponent(JSON.stringify(user)), 7);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Login failed";
      });

    // ===================================================
    // REGISTER USER
    // ===================================================
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        const { accessToken, refreshToken, user } = action.payload;

        // Save tokens and user to state
        state.accessToken = accessToken;
        state.refreshToken = refreshToken;
        state.user = user;

        // Persist to cookies
        setCookie("accessToken", accessToken, 7);
        setCookie("refreshToken", refreshToken, 7);
        setCookie("user", encodeURIComponent(JSON.stringify(user)), 7);
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Registration failed";
      });

    // ===================================================
    // REFRESH TOKEN
    // ===================================================
    builder
      .addCase(refreshAuthToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        setCookie("accessToken", action.payload.accessToken, 7);
        setCookie("refreshToken", action.payload.refreshToken, 7);
      })
      .addCase(refreshAuthToken.rejected, (state) => {
        // If refresh fails, clear auth so user is logged out
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        deleteCookie("accessToken");
        deleteCookie("refreshToken");
        deleteCookie("user");
      });

    // ===================================================
    // LOGOUT USER
    // ===================================================
    builder
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        // Clear all auth data
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.error = null;
        deleteCookie("accessToken");
        deleteCookie("refreshToken");
        deleteCookie("user");
      })
      .addCase(logoutUser.rejected, (state) => {
        state.loading = false;
        // Even on error, clear local auth data
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        deleteCookie("accessToken");
        deleteCookie("refreshToken");
        deleteCookie("user");
      });
  }
});

export const { clearError, setTokens, clearAuth } = authSlice.actions;
export default authSlice.reducer;
