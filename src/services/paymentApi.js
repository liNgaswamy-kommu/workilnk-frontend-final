import { apiRequest } from "./api";

export const createPaymentOrder = (taskId) =>
  apiRequest("/api/payments/create-order", "POST", { taskId });

export const verifyPayment = (data) =>
  apiRequest("/api/payments/verify", "POST", data);
