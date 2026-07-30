import axios from "axios";
import { BASE_URL } from "./apiPaths";
import { toast } from "react-hot-toast";
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 80000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request Interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("token");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
     if (error.response.status === 500) {
        console.error("Server error. Please try again later.");
      }

      if (error.response?.status === 401) {
        const url = error.config?.url || "";
        if (!url.includes("change-password")) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          if (window.location.pathname !== "/login") window.location.href = "/login";
        }
      }
      
      if (error.response.status === 429) {
        const retryAfter = error.response?.data?.retryAfterSeconds;
        const message = retryAfter
          ? `Too many requests. Try again in ${retryAfter} seconds.`
          : error.response?.data?.error || "Too many requests. Please try again later.";

        toast.error(message);
      }

    } else if (error.code === "ECONNABORTED") {
      console.error("Request timeout. Please try again.");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
