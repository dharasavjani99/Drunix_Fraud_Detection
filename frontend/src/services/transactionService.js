import api from "./api";

export const listTransactions = (params) => api.get("/transactions", { params }).then((r) => r.data);
export const getTransaction = (id) => api.get(`/transactions/${id}`).then((r) => r.data);
