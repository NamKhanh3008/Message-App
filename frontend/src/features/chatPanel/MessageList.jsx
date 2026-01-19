import { useEffect, useState, useRef, useCallback } from "react";
import { getMessages } from "@/features/messages/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useSocket } from "@/hooks/useSocket";

export default function MessageList({ gcId, chatId }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);
  const { currentUser } = useCurrentUser();
  
  // Join WebSocket room for this group chat
  const socket = useSocket(gcId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = useCallback(async () => {
    if (!gcId || !chatId) return;

    setLoading(true);
    setError("");

    try {
      const data = await getMessages(gcId, chatId);
      setMessages(data.messages || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load messages");
    } finally {
      setLoading(false);
    }
  }, [gcId, chatId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Listen for new messages via WebSocket
  useEffect(() => {
    if (!socket || !gcId || !chatId) return;

    const handleNewMessage = (messageData) => {
      // Only add message if it belongs to the current chat thread
      // Check if message should appear in current chat_id view
      // For now, we'll add it and let the backend filtering handle it on next fetch
      // Or we can check the chat_id if backend includes it in the message
      
      // For simplicity, refresh messages when we receive a new one
      // In the future, we could filter by chat_id if backend provides it
      fetchMessages();
    };

    socket.on("new_message", handleNewMessage);

    return () => {
      socket.off("new_message", handleNewMessage);
    };
  }, [socket, gcId, chatId, fetchMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Helper to get initials from name
  const getInitials = (name) => {
    if (!name) return "?";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  // Helper to get color based on user ID (consistent hashing)
  const getUserColor = (userId) => {
    const colors = [
      "bg-blue-500", "bg-green-500", "bg-purple-500", "bg-pink-500",
      "bg-yellow-500", "bg-indigo-500", "bg-red-500", "bg-teal-500"
    ];
    return colors[userId % colors.length];
  };

  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto px-6 py-4 flex items-center justify-center">
        <p className="text-gray-400 text-sm">Loading messages...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 overflow-y-auto px-6 py-4 flex items-center justify-center">
        <p className="text-red-500 text-sm">{error}</p>
      </div>
    );
  }

  // Check if message is from current user
  const isCurrentUser = (message) => {
    return !message.anonymous && currentUser && message.sender?.id === currentUser.id;
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
      {messages.length === 0 ? (
        <div className="text-gray-400 text-sm text-center mt-8">
          No messages yet. Start the conversation!
        </div>
      ) : (
        messages.map((message) => {
          const isMine = isCurrentUser(message);
          
          return (
            <div
              key={message.id}
              className={`flex items-start gap-3 ${isMine ? "flex-row-reverse" : ""}`}
            >
              {/* Avatar/Icon */}
              {message.anonymous ? (
                // Bot icon for anonymous messages
                <div className="shrink-0 w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center">
                  <span className="text-white text-lg">🤖</span>
                </div>
              ) : (
                // Sender avatar with initials
                <div className={`shrink-0 w-10 h-10 rounded-full ${getUserColor(message.sender?.id || 0)} flex items-center justify-center text-white font-semibold`}>
                  <span className="text-sm">{getInitials(message.sender?.name)}</span>
                </div>
              )}

              {/* Message Content */}
              <div className={`flex-1 min-w-0 ${isMine ? "flex items-end flex-col" : ""}`}>
                {!message.anonymous && message.sender && !isMine && (
                  <p className="text-sm font-semibold text-gray-800 mb-1">
                    {message.sender.name}
                  </p>
                )}
                <div
                  className={`rounded-lg p-3 max-w-2xl ${
                    message.anonymous
                      ? "bg-gray-100"
                      : isMine
                      ? "bg-blue-600"
                      : "bg-blue-50"
                  }`}
                >
                  <p
                    className={`text-sm ${
                      message.anonymous
                        ? "text-black font-medium"
                        : isMine
                        ? "text-white"
                        : "text-gray-800"
                    }`}
                  >
                    {message.content}
                  </p>
                </div>
              </div>
            </div>
          );
        })
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
  