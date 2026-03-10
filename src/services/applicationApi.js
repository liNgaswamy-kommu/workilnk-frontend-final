import { apiRequest } from "./api";

export const applyForTask = (taskId, data) => {
  return apiRequest(`/api/applications/tasks/${taskId}/apply`, "POST", data);
};

export const hasAppliedForTask = (taskId) => {
  return apiRequest(`/api/applications/tasks/${taskId}/applied`);
};

export const getApplicationsByTask = (taskId) => {
  return apiRequest(`/api/applications/task/${taskId}`);
};

export const acceptApplication = (taskId, applicationId) => {
  return apiRequest(`/api/applications/tasks/${taskId}/applications/${applicationId}/accept`, "POST");
};

export const rejectApplication = (applicationId) => {
  return apiRequest(`/api/applications/${applicationId}/reject`, "POST");
};

// Worker withdraws BEFORE acceptance
export const withdrawApplication = (taskId) => {
  return apiRequest(`/api/applications/tasks/${taskId}/withdraw`, "POST");
};

// Worker backs out AFTER acceptance (task goes back to POSTED)
export const workerBackOut = (taskId) => {
  return apiRequest(`/api/applications/tasks/${taskId}/backout`, "POST");
};

// Worker re-applies after withdrawal (max 2 times)
export const reapplyForTask = (taskId, data) => {
  return apiRequest(`/api/applications/tasks/${taskId}/reapply`, "POST", data);
};