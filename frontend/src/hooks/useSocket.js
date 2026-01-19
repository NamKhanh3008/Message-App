import { useEffect, useRef } from "react";
import socket from "@/services/socketClient";

/**
 * Hook to manage WebSocket room joining/leaving for group chats
 */
export const useSocket = (gcId) => {
  const currentRoomRef = useRef(null);

  useEffect(() => {
    if (!gcId) return;

    const room = `group_chat_${gcId}`;
    const token = localStorage.getItem("authToken");

    // Join the room
    socket.emit("join_room", { gc_id: gcId, token });

    socket.on("joined_room", (data) => {
      console.log("Joined room:", data);
      currentRoomRef.current = data.room;
    });

    socket.on("error", (data) => {
      console.error("Socket error:", data.message);
    });

    // Cleanup: Leave room on unmount or gcId change
    return () => {
      if (currentRoomRef.current) {
        socket.emit("leave_room", { gc_id: gcId });
        console.log("Left room:", currentRoomRef.current);
        currentRoomRef.current = null;
      }
    };
  }, [gcId]);

  return socket;
};

