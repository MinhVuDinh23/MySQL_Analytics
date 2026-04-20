import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const getRevenueSummary = () => api.get("/revenue/summary");
export const getRevenueByProductLine = () => api.get("/revenue/by-product-line");
export const getRevenueByCountry = () => api.get("/revenue/by-country");
export const getRevenueByYear = () => api.get("/revenue/by-year");
export const getTopProducts = (limit = 10) => api.get(`/revenue/top-products?limit=${limit}`);
export const getRevenuePivot = () => api.get("/revenue/pivot");

export const getCustomers = (params: Record<string, unknown>) =>
  api.get("/customers/", { params });
export const getCustomerCountries = () => api.get("/customers/countries");
export const getTopCustomersByRevenue = (limit = 10) =>
  api.get(`/customers/top-by-revenue?limit=${limit}`);
export const getCustomersByCountry = () => api.get("/customers/by-country");
export const getCustomer = (id: number) => api.get(`/customers/${id}`);

export const getOrders = (params: Record<string, unknown>) =>
  api.get("/orders/", { params });
export const getOrderStatuses = () => api.get("/orders/statuses");
export const getOrdersByStatus = () => api.get("/orders/by-status");
export const getMonthlyTrend = () => api.get("/orders/monthly-trend");
export const getOrdersPivot = () => api.get("/orders/pivot");
export const getOrder = (id: number) => api.get(`/orders/${id}`);

export const getProducts = (params: Record<string, unknown>) =>
  api.get("/products/", { params });
export const getProductLines = () => api.get("/products/lines");

export const sendChatMessage = (messages: { role: string; content: string }[]) =>
  api.post("/chat/", { messages });
