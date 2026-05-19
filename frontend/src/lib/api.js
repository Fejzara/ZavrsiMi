import api from "./axios";

// USERS API
export const syncUser = async (userData) => {
  const { data } = await api.post("/users/sync", userData);
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/users/me");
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

export const getMyTasks = async (userId) => {
  const { data } = await api.get(`/tasks/user/${userId}`);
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
export const completeTask = async (id, ...taskData) => {
  const { data } = await api.put(`/tasks/${id}/complete`, taskData);
  return data;
}
export const deleteTask = async (id) => {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
};

// Ponude API
export const createOffer = async ({ taskId, message, price }) => {
  const { data } = await api.post(`/ponude/${taskId}`, { message, price });
  return data;
};

export const deleteOffer = async ({ offerId }) => {
  const { data } = await api.delete(`/ponude/${offerId}`);
  return data;
};
export const acceptOffer = async ({ offerId }) => {
  const { data } = await api.patch(`/ponude/${offerId}/accept`);
  return data;
};

export const rejectOffer = async ({ offerId }) => {
  const { data } = await api.patch(`/ponude/${offerId}/reject`);
  return data;
};

// Badges API
export const getAllBadges = async () => {
  const { data } = await api.get("/userbadges");
  return data;
};

export const getUserBadges = async (userId) => {
  const { data } = await api.get(`/userbadges/user/${userId}`);
  return data;
};

export const assignBadgeToUser = async (userId, badgeId) => {
  const { data } = await api.post("/userbadges/assign", { userId, badgeId });
  return data;
};

export const removeBadgeFromUser = async (userBadgeId) => {
  const { data } = await api.delete(`/userbadges/${userBadgeId}`);
  return data;
};