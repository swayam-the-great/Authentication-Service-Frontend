import axios from "axios";
import { getCookie } from "../utils/cookieUtils";

// Create axios instance with base URL
const axiosInstance = axios.create({
  baseURL: "http://localhost:8081/api/v1"
});

// ===================================================
// REQUEST INTERCEPTOR - Attach accessToken to all requests
// ===================================================
axiosInstance.interceptors.request.use(
  (config) => {
    // Get the current accessToken from cookies
    const token = getCookie("accessToken");

    // If token exists, add it to Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ===================================================
// RESPONSE INTERCEPTOR - Handle token refresh on 401
// ===================================================
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If we get a 401 and haven't tried refreshing yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = getCookie("refreshToken");

        // Call refresh endpoint to get new accessToken
        if (refreshToken) {
          const response = await axios.post(
            "http://localhost:8080/api/v1/auth/refresh",
            { refreshToken }
          );

          const { accessToken, refreshToken: newRefreshToken } = response.data;

          // Save new tokens to cookies
          const setCookie = (name, value, days = 7) => {
            const date = new Date();
            date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
            const expires = `expires=${date.toUTCString()}`;
            document.cookie = `${name}=${value}; ${expires}; path=/`;
          };

          setCookie("accessToken", accessToken, 7);
          setCookie("refreshToken", newRefreshToken, 7);

          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        // If refresh fails, clear cookies
        const deleteCookie = (name) => {
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        };
        
        deleteCookie("accessToken");
        deleteCookie("refreshToken");
        deleteCookie("user");
        
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
