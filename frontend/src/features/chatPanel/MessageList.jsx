export default function MessageList({ gcId, chatId }) {
  // TODO: Fetch messages using gcId and chatId from API
  // GET /api/messages/{gcId}/{chatId}
  
  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
      {/* Placeholder - messages will go here */}
      <div className="text-gray-400 text-sm text-center">
        Messages will appear here
      </div>
      <div className="bg-gray-100 rounded-lg p-3 max-w-xs">
        <p className="text-sm">Hello 👋</p>
      </div>
      <div className="bg-blue-100 rounded-lg p-3 max-w-xs ml-auto">
        <p className="text-sm">This is a placeholder</p>
      </div>
    </div>
  );
}
  