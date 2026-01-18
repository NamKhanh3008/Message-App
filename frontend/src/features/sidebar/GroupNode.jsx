import { useChatContext } from "@/context/ChatContext";

export default function GroupNode({ group }) {
  const { setSelectedGroupId, setSelectedChatId, selectedGroupId } = useChatContext();

  const isSelected = selectedGroupId === group.id;

  return (
    <div
      onClick={() => {
        setSelectedGroupId(group.id);
        setSelectedChatId(null);
      }}
      className={`
        px-4 py-3 rounded-lg cursor-pointer transition-all border
        ${isSelected 
          ? 'bg-blue-100 text-blue-900 font-semibold shadow-sm border-blue-300' 
          : 'bg-gray-50 text-gray-700 hover:bg-gray-100 hover:shadow-sm border-gray-200'
        }
      `}
    >
      <div className="flex items-center">
        <span className="text-lg mr-2">💬</span>
        <span className="truncate">{group.name}</span>
      </div>
    </div>
  );
}
