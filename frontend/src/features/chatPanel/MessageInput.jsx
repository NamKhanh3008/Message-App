import { useState } from "react";
import { sendMessage as sendMessageAPI } from "@/features/messages/api";

export default function MessageInput({ gcId, chatId, chatType, onMessageSent }) {
  const [text, setText] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendMessage = async () => {
    if (!text.trim() || !gcId || !chatId) return;

    setLoading(true);
    setError("");

    try {
      // For general thread: recipient_id is null
      // For general thread: anonymous can be true or false
      const recipientId = chatType === "general" ? null : undefined;
      
      const message = await sendMessageAPI(gcId, chatId, text.trim(), anonymous, recipientId);
      
      // Optimistically add message immediately (before WebSocket)
      if (onMessageSent && message) {
        onMessageSent(message);
      }
      
      setText("");
      setAnonymous(false);
      // MessageList will also receive new message via WebSocket as backup
    } catch (err) {
      setError(err.response?.data?.error || "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Only show anonymous toggle for general thread
  const showAnonymousToggle = chatType === "general";

  return (
    <div className="bg-white border-t border-gray-200 px-4 md:px-6 py-3 md:py-4">
      {error && (
        <p className="text-red-500 text-sm mb-2">{error}</p>
      )}
      
      {showAnonymousToggle && (
        <div className="mb-3 flex items-center gap-2">
          <input
            type="checkbox"
            id="anonymous-toggle"
            checked={anonymous}
            onChange={(e) => setAnonymous(e.target.checked)}
            className="w-5 h-5 md:w-4 md:h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            disabled={loading}
          />
          <label htmlFor="anonymous-toggle" className="text-sm md:text-sm text-gray-700 cursor-pointer">
            Send anonymously
          </label>
        </div>
      )}

      <div className="flex gap-2 md:gap-3">
        <input
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          className="flex-1 px-4 py-3 md:py-2 text-base md:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        />
        <button 
          onClick={sendMessage}
          disabled={loading || !text.trim()}
          className="px-5 md:px-6 py-3 md:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base min-w-[70px] md:min-w-0"
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  );
}
