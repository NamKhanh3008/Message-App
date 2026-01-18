export default function ChatTopBar({ group, chat, onClickTitle }) {
  // Show thread name instead of group name
  const threadName = chat?.type === "general" ? "# General" : chat?.type === "anonymous" ? "👤 Anonymous" : "Chat";
  
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
      <h3
        className="text-lg font-semibold text-gray-800 cursor-pointer hover:text-gray-600 transition-colors"
        onClick={onClickTitle}
      >
        {threadName}
      </h3>
    </div>
  );
}
  