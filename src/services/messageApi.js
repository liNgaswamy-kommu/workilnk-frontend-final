import { apiRequest } from "./api";

export const sendMessage   = (taskId, content) => apiRequest(`/api/messages/tasks/${taskId}`, "POST", { content });
export const getMessages   = (taskId)          => apiRequest(`/api/messages/tasks/${taskId}`);
export const getUnreadMsgs = (taskId)          => apiRequest(`/api/messages/tasks/${taskId}/unread`);