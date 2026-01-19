import { useChatContext } from "@/context/ChatContext";

export default function GroupNode({ group }) {
  const { setSelectedGroupId, setSelectedChatId, selectedGroupId, setMobileSidebarOpen } = useChatContext();

  const isSelected = selectedGroupId === group.id;

  return (
    <div
      onClick={() => {
        setSelectedGroupId(group.id);
        setSelectedChatId(null);
        // Close sidebar on mobile after selection
        if (window.innerWidth < 768) {
          setMobileSidebarOpen(false);
        }
      }}
      className={`
        px-4 py-3.5 md:py-3 rounded-lg cursor-pointer transition-all border min-h-[44px] md:min-h-0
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
