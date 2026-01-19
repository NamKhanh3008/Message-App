import api from "@/services/apiClient";

export const getUserGroupChats = async () => {
  const res = await api.get("/group-chats");
  return res.data;
};

export const getGroupChat = async (gcId) => {
  const res = await api.get(`/group-chats/${gcId}`);
  return res.data;
};

export const createGroupChat = async (name) => {
  const res = await api.post("/group-chats/create", { name });
  return res.data;
};

export const addMemberToGroup = async (gcId, email) => {
  const res = await api.post(`/group-chats/${gcId}/add-member`, { email });
  return res.data;
};

export const getGroupMembers = async (gcId) => {
  const res = await api.get(`/group-chats/${gcId}/members`);
  return res.data;
};
