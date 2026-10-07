import api, { TOKEN_KEY } from "./api";

export const login = (email, password) => api.post("/auth/login", { email, password }).then((r) => r.data);
export const register = (payload) => api.post("/auth/register", payload).then((r) => r.data);
export const me = () => api.get("/auth/me").then((r) => r.data);

export const saveToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);
export const hasToken = () => !!localStorage.getItem(TOKEN_KEY);
