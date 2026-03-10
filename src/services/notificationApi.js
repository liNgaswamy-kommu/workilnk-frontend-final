// services/notificationApi.js
import { apiRequest } from "./api";

export const getNotifications = () => apiRequest("/api/notifications");
export const getUnreadCount   = () => apiRequest("/api/notifications/unread-count");
export const markAllRead      = () => apiRequest("/api/notifications/mark-read", "POST");