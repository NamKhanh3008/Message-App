import { io } from "socket.io-client";

// Get JWT token from localStorage
const getToken = () => {
  return localStorage.getItem("authToken");
};

// Create socket instance
const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
  auth: {
    token: getToken()
  },
  transports: ["websocket", "polling"], // Fallback to polling if WebSocket fails
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5
});

// Connection event handlers
socket.on("connect", () => {
  console.log("WebSocket connected:", socket.id);
});

socket.on("disconnect", (reason) => {
  console.log("WebSocket disconnected:", reason);
});

socket.on("connect_error", (error) => {
  console.error("WebSocket connection error:", error);
});

socket.on("error", (data) => {
  console.error("WebSocket error:", data);
});

socket.on("connected", (data) => {
  console.log("Socket authenticated:", data);
});

export default socket;

