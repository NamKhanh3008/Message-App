import { addMemberToGroup } from "@/features/groups/api";

export const useAddMember = () => {
  const addMember = async (gcId, email) => {
    const res = await addMemberToGroup(gcId, email);
    return res; // { chat_id, user_id }
  };

  return { addMember };
};

