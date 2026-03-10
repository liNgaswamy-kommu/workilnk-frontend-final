import { apiRequest } from "./api";

/* ================= TASK APIs ================= */

export function createTask(taskData) {
  return apiRequest("/api/tasks", "POST", taskData);
}

export function updateTask(taskId, taskData) {
  return apiRequest(`/api/tasks/${taskId}`, "PUT", taskData);
}

export function deleteTask(taskId) {
  return apiRequest(`/api/tasks/${taskId}`, "DELETE");
}

export function getAllTasks() {
  return apiRequest("/api/tasks");
}

export const getMyWorkerTasks = () => {
  return apiRequest("/api/tasks/worker/my");
};

export function getMyPostedTasks() {
  return apiRequest("/api/tasks/me/tasks");
}

export function startTask(taskId) {
  return apiRequest(`/api/tasks/${taskId}/start`, "POST");
}

export function completeTask(taskId) {
  return apiRequest(`/api/tasks/${taskId}/complete`, "POST");
}

export function confirmTask(taskId) {
  return apiRequest(`/api/tasks/${taskId}/confirm`, "POST");
}

// Open tasks with optional search/filter params (sorted by priority server-side)
export const getOpenTasks = (params = {}) => {
  const q = new URLSearchParams();
  if (params.category)  q.set("category",  params.category);
  if (params.location)  q.set("location",  params.location);
  if (params.minBudget) q.set("minBudget", params.minBudget);
  if (params.maxBudget) q.set("maxBudget", params.maxBudget);
  if (params.search)    q.set("search",    params.search);
  if (params.workerLat) q.set("workerLat", params.workerLat);
  if (params.workerLng) q.set("workerLng", params.workerLng);
  if (params.radiusKm)  q.set("radiusKm",  params.radiusKm);
  const qs = q.toString();
  return apiRequest(`/api/tasks/open${qs ? "?" + qs : ""}`);
};

export const getPosterTasksByStatus = (status) => {
  return apiRequest(`/api/tasks/me?status=${status}`);
};

export function getTaskById(taskId) {
  return apiRequest(`/api/tasks/${taskId}`);
}

export function rejectTask(taskId) {
  return apiRequest(`/api/tasks/${taskId}/cancel`, "POST");
}

export function repostTask(taskId) {
  return apiRequest(`/api/tasks/${taskId}/repost`, "POST");
}