import { useState, useEffect } from "react";
import { getGroupMembers } from "@/features/groups/api";

export const useGetMembers = (gcId) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMembers = async () => {
    if (!gcId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await getGroupMembers(gcId);
      setMembers(data || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load members");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (gcId) {
      fetchMembers();
    }
  }, [gcId]);

  return { members, loading, error, refetch: fetchMembers };
};

