import { api } from "../context/AuthContext";

const BACKEND_COOLDOWN_MS = 5 * 1000;
let backendUnavailableUntil = 0;

export const searchQuery = async (q, options = {}) => {
  const now = Date.now();

  if (now < backendUnavailableUntil) {
    throw new Error("BACKEND_TEMP_UNAVAILABLE");
  }

  const params = {
    q,
    videosPage: options.videosPage ?? 1,
    articlesPage: options.articlesPage ?? 1,
    coursesPage: options.coursesPage ?? 1,
    videosLimit: options.videosLimit ?? 20,
    articlesLimit: options.articlesLimit ?? 30,
    coursesLimit: options.coursesLimit ?? 30,
  };

  try {
    const res = await api.get("/api/learn-search", {
      params,
      timeout: 15000,
    });

    backendUnavailableUntil = 0;
    return res;
  } catch (error) {
    const status = error?.response?.status;

    // Network failures: no response status OR explicit gateway/overload codes
    const isNetworkFailure = !status || status === 503 || status === 504;

    if (isNetworkFailure) {
      backendUnavailableUntil = Date.now() + BACKEND_COOLDOWN_MS;
      const err = new Error("BACKEND_TEMP_UNAVAILABLE");
      err.code = "BACKEND_TEMP_UNAVAILABLE";
      err.status = status ?? null;
      err.cause = error;
      throw err;
    }

    error.status = status ?? null;
    throw error;
  }
};

/* =========================================================
   TASK API CLIENTS
========================================================= */
export const getTasksApi = async () => {
  const res = await api.get("/api/tasks");
  return res.data;
};

export const createTaskApi = async (text) => {
  const res = await api.post("/api/tasks", { text });
  return res.data;
};

export const updateTaskApi = async (id, data) => {
  const res = await api.put(`/api/tasks/${id}`, data);
  return res.data;
};

export const deleteTaskApi = async (id) => {
  const res = await api.delete(`/api/tasks/${id}`);
  return res.data;
};

export const clearCompletedTasksApi = async () => {
  const res = await api.delete("/api/tasks/clear/completed");
  return res.data;
};

/* =========================================================
   FOCUS SESSION API CLIENTS
========================================================= */
export const saveFocusSessionApi = async (duration, subject) => {
  const res = await api.post("/api/focus/session", { duration, subject });
  return res.data;
};

export const getFocusStatsApi = async () => {
  const res = await api.get("/api/focus/stats");
  return res.data;
};
