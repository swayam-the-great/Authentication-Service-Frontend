import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/axios";

// ===================================================
// ASYNC THUNK: Login user with email and password
// ===================================================
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/auth/login", credentials);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Login failed");
    }
  }
);

// ===================================================
// ASYNC THUNK: Register new user
// ===================================================
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/auth/register", userData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Registration failed");
    }
  }
);

// ===================================================
// ASYNC THUNK: Refresh accessToken using refreshToken
// ===================================================
export const refreshAuthToken = createAsyncThunk(
  "auth/refreshAuthToken",
  async (refreshToken, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/auth/refresh", { refreshToken });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Token refresh failed");
    }
  }
);

// ===================================================
// ASYNC THUNK: Logout user
// ===================================================
export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const refreshToken = state.auth?.refreshToken;

      // Call logout endpoint to invalidate tokens on backend
      if (refreshToken) {
        await axiosInstance.post("/auth/logout", { refreshToken });
      }

      return null;
    } catch (error) {
      // Even if logout API fails, clear local auth state
      return null;
    }
  }
);
