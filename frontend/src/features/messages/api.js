import api from "@/services/apiClient";

export const getMessages = async (gcId, chatId) => {
  const res = await api.get(`/messages/${gcId}/${chatId}`);
  return res.data; // { gc_id, chat_id, messages: [...] }
};

export const sendMessage = async (gcId, chatId, content, anonymous = false, recipientId = null) => {
  const res = await api.post(`/messages/${gcId}/${chatId}`, {
    content,
    anonymous,
    recipient_id: recipientId
  });
  return res.data;
};

