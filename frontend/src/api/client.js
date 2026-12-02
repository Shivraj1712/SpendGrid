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

const GENERIC_HTTP_MESSAGES = new Set([
  "bad request",
  "not found",
  "unauthorized",
  "forbidden",
  "conflict",
  "internal server error",
  "too many requests",
  "request timeout",
  "unprocessable entity",
]);

function formatFriendlyError(error) {
  if (!error.response) {
    return "Unable to reach the server. Please check your connection and try again.";
  }

  const status = error.response.status;
  const url = String(error.config?.url || "").toLowerCase();
  const rawMessage = String(error.response?.data?.message || "").trim();
  const lowerMessage = rawMessage.toLowerCase();
  const isGenericOrValidator =
    !rawMessage ||
    GENERIC_HTTP_MESSAGES.has(lowerMessage) ||
    rawMessage.includes("Key:") ||
    rawMessage.includes("Field validation");

  if (url.includes("/user/login")) {
    if (status === 404) {
      return "User not found. Please check your email or create an account.";
    }
    if (status === 400 || status === 401) {
      return "Wrong email or password. Please check your credentials.";
    }
  }

  if (url.includes("/user/register")) {
    if (status === 409) {
      return "An account with this email already exists. Try signing in instead.";
    }
    if (status === 400) {
      return "Please enter a valid name, email, and password (at least 8 characters).";
    }
  }

  if (url.includes("/user/profile") && status === 400) {
    return "Please enter a valid name and email address.";
  }

  if (url.includes("/user/password") && status === 400) {
    return "Password must be at least 8 characters long.";
  }

  if (url.includes("/expense")) {
    if (status === 404) {
      return "Expense not found. It may have already been removed.";
    }
    if (status === 400 && url.includes("/filter")) {
      return "Please select a valid expense category.";
    }
    if (status === 400 && url.includes("/search")) {
      return "Enter a keyword or amount to search.";
    }
    if (status === 400 && isGenericOrValidator) {
      return "Please check the expense details and try again.";
    }
  }

  if (status === 401) {
    return "Your session has expired. Please sign in again.";
  }
  if (status === 403) {
    return "You do not have permission to perform this action.";
  }
  if (status === 404) {
    return "The requested item could not be found.";
  }
  if (status === 409) {
    return "This record already exists.";
  }
  if (status === 429) {
    return "Too many requests right now. Please wait a moment and try again.";
  }
  if (status >= 500) {
    return "Something went wrong on our end. Please try again shortly.";
  }

  if (isGenericOrValidator) {
    return "Something went wrong. Please check your input and try again.";
  }

  return rawMessage;
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const payload = error.response?.data;
    const message = formatFriendlyError(error);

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
