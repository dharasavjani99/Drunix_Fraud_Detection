import axios from "axios";

export const TOKEN_KEY = "drunix_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const onAuthPage = ["/login", "/register"].includes(window.location.pathname);
    if (err.response?.status === 401 && !onAuthPage) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.assign("/login");
    }
    return Promise.reject(err);
  }
);

// Turns any backend/network error into a short, user-safe message.
export function getErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (!err.response) return err.code === "ECONNABORTED" ? "The server took too long to respond." : "Cannot reach the server.";
  const data = err.response.data;
  if (Array.isArray(data?.detail)) return data.detail.map((d) => d.msg.replace(/^Value error, /, "")).join(". ");
  return data?.detail || data?.message || fallback;
}

export default api;
