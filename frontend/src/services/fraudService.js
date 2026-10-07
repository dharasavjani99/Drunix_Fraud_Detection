import api from "./api";

export const analyzeTransaction = (payload) => api.post("/fraud/analyze", payload).then((r) => r.data);
export const getAnalysis = (id) => api.get(`/fraud/${id}`).then((r) => r.data);
