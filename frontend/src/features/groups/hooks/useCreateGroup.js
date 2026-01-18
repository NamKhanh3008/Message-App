// TODO: Implement useCreateGroup hook
import api from "@/services/apiClient";

export const useCreateGroup = () => {
  const createGroup = async (name) => {
    const res = await api.post("/group-chats/create", { name });
    return res.data; // { id, name }
  };

  return { createGroup };
};

