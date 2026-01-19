import Sidebar from "@/features/sidebar/Sidebar";
import ChatPanel from "@/features/chatPanel/ChatPanel";
import TopBar from "@/components/TopBar";

export default function Chats() {
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Hidden on mobile when chat is selected, overlay on mobile */}
        <Sidebar />
        {/* Chat Panel - Full width on mobile when selected */}
        <ChatPanel />
      </div>
    </div>
  );
}
  