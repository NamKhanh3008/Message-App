import { useChatContext } from "@/context/ChatContext";

export default function ThreadNode({ chat }) {
  const { setSelectedChatId, selectedChatId } = useChatContext();

  const isSelected = selectedChatId === chat.id;

  return (
    <div 
      onClick={() => setSelectedChatId(chat.id)}
      className={`
        px-4 py-2.5 rounded-lg cursor-pointer transition-all ml-4 border
        ${isSelected
          ? 'bg-blue-100 text-blue-900 font-semibold shadow-sm border-blue-300'
          : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:shadow-sm border-gray-200'
        }
      `}
    >
      {chat.type === "general" && (
        <span className="flex items-center">
          <span className="mr-2">#</span>
          <span>General</span>
        </span>
      )}
      {chat.type === "anonymous" && (
        <span className="flex items-center">
          <span className="mr-2">👤</span>
          <span>Anonymous</span>
        </span>
      )}
    </div>
  );
}
