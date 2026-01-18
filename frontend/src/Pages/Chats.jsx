import Sidebar from "@/features/sidebar/Sidebar";
import TopBar from "@/components/TopBar";

export default function Chats() {
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 bg-white border-l border-gray-200 flex items-center justify-center text-gray-400">
          <p>Select a chat to start messaging</p>
        </div>
      </div>
    </div>
  );
}
