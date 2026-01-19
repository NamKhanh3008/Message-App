import { useEffect, useState, useRef, useCallback } from "react";
import { getMessages } from "@/features/messages/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useSocket } from "@/hooks/useSocket";

export default function MessageList({ gcId, chatId, onAddMessage }) {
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
      // Filter out any null/undefined messages to prevent errors
      const validMessages = (data.messages || []).filter((msg) => msg && msg.id);
      setMessages(validMessages);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load messages");
    } finally {
      setLoading(false);
    }
  }, [gcId, chatId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Add a message directly to state (for optimistic updates)
  const addMessage = useCallback((newMessage) => {
    // Validate newMessage before processing
    if (!newMessage || !newMessage.id) {
      console.warn("Invalid message received:", newMessage);
      return;
    }

    setMessages((prev) => {
      // Filter out any null/undefined messages and check for duplicates
      const validPrev = prev.filter((msg) => msg && msg.id);
      
      // Check if message already exists (avoid duplicates)
      if (validPrev.some((msg) => msg.id === newMessage.id)) {
        return prev; // Return original to maintain reference if no change
      }
      
      // Add new message and sort by created_at
      const updated = [...validPrev, newMessage];
      return updated.sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at) : new Date(0);
        const dateB = b.created_at ? new Date(b.created_at) : new Date(0);
        return dateA - dateB;
      });
    });
  }, []);

  // Expose addMessage to parent component
  useEffect(() => {
    if (typeof onAddMessage === 'function') {
      onAddMessage(addMessage);
    }
  }, [addMessage, onAddMessage]);

  // Listen for new messages via WebSocket
  useEffect(() => {
    if (!socket || !gcId || !chatId) return;

    const handleNewMessage = (messageData) => {
      // Add message directly to state instead of refetching
      // This provides instant updates without reload
      addMessage(messageData);
    };

    socket.on("new_message", handleNewMessage);

    return () => {
      socket.off("new_message", handleNewMessage);
    };
  }, [socket, gcId, chatId, addMessage]);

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
        messages
          .filter((message) => message && message.id) // Filter out any null/undefined messages
          .map((message) => {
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
