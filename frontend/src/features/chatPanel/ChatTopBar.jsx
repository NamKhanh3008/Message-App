import { useChatContext } from "@/context/ChatContext";

export default function ChatTopBar({ group, chat, onClickTitle }) {
  const { setMobileSidebarOpen } = useChatContext();
  
  // Show thread name instead of group name
  const threadName = chat?.type === "general" 
    ? "# General" 
    : chat?.type === "anonymous" 
    ? "👤 Anonymous" 
    : chat?.type === "personal" && chat?.other_user
    ? `💬 ${chat.other_user.name}`
    : "Chat";
  
  return (
    <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4 shadow-sm">
      <div className="flex items-center gap-3">
        {/* Back button for mobile */}
        <button
          onClick={() => setMobileSidebarOpen(true)}
          className="md:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Back to menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        <h3
          className="text-base md:text-lg font-semibold text-gray-800 cursor-pointer hover:text-gray-600 transition-colors flex-1"
          onClick={onClickTitle}
        >
          {threadName}
        </h3>
      </div>
    </div>
  );
}
  