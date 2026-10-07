import api from "./api";

export const listAlerts = (params) => api.get("/alerts", { params }).then((r) => r.data);
export const setAlertResolved = (id, is_resolved) => api.patch(`/alerts/${id}`, { is_resolved }).then((r) => r.data);
