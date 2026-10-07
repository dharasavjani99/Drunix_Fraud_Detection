import api from "./api";

const get = (url) => api.get(url).then((r) => r.data);

export const getOverview = () => get("/analytics/overview");
export const getRiskDistribution = () => get("/analytics/risk-distribution");
export const getTransactionVolume = () => get("/analytics/transactions");
export const getFraudTrends = () => get("/analytics/fraud-trends");
export const getAdminOverview = () => get("/admin/overview");
