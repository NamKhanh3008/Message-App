import { useState } from "react";

export default function MessageInput({ gcId, chatId }) {
  const [text, setText] = useState("");

  const sendMessage = () => {
    if (!text.trim() || !gcId || !chatId) return;

    // TODO: Send message using API
    // POST /api/messages/{gcId}/{chatId}
    // Body: { content: text, anonymous: false, recipient_id: null }
    console.log("Send message:", text, "to gc:", gcId, "chat:", chatId);
    setText("");
  };

  return (
    <div className="bg-white border-t border-gray-200 px-6 py-4">
      <div className="flex gap-3">
        <input
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button 
          onClick={sendMessage}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Send
        </button>
      </div>
    </div>
  );
}
