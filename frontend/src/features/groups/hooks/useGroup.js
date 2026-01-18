import api from "@/services/apiClient";
import { useEffect, useState } from "react";

export const useGroup = (groupId) => {
  const [group, setGroup] = useState(null);

  useEffect(() => {
    if (!groupId) return;

    api.get(`/group-chats/${groupId}`).then(res => {
      setGroup(res.data);
    });
  }, [groupId]);

  return { group };
};
