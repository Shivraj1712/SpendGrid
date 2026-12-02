import axios from "axios";

const rawBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:8080/api/v2").replace(/\/+$/, "");
const baseURL = rawBaseUrl.endsWith("/api/v2") ? rawBaseUrl : `${rawBaseUrl}/api/v2`;

const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const payload = error.response?.data;
    const message =
      payload?.message ||
      error.message ||
      "Something went wrong while communicating with the server.";

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.requestId = payload?.request_id || null;
    normalizedError.response = error.response;

    if (status === 401) {
      if (!error.config?.skipUnauthorizedHandler && typeof unauthorizedHandler === "function") {
        unauthorizedHandler();
      }
      if (
        !error.config?.skipAuthRedirect &&
        typeof window !== "undefined" &&
        !["/login", "/register"].includes(window.location.pathname)
      ) {
        window.location.assign("/login");
      }
    }

    return Promise.reject(normalizedError);
  }
);

export default apiClient;

