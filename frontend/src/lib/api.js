import api from "./axios";

// USERS API
export const syncUser = async (userData) => {
  const { data } = await api.post("/users/sync", userData);
  return data;
};

// Tasks API
export const getAllTasks = async () => {
  const { data } = await api.get("/tasks");
  return data;
};

export const getTaskById = async (id) => {
  const { data } = await api.get(`/tasks/${id}`);
  return data;
};

export const getMyTasks = async () => {
  const { data } = await api.get("/tasks/my");
  return data;
};

export const createTask = async (taskData) => {
  const { data } = await api.post("/tasks", taskData);
  return data;
};

export const updateTask = async ({ id, ...taskData }) => {
  const { data } = await api.put(`/tasks/${id}`, taskData);
  return data;
};

export const deleteTask = async (id) => {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
};

// Ponude API
export const createPonuda = async ({ taskId, content }) => {
  const { data } = await api.post(`/ponude/${taskId}`, { content });
  return data;
};

export const deletePonuda = async ({ ponudaId }) => {
  const { data } = await api.delete(`/ponude/${ponudaId}`);
  return data;
};