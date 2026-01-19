import { useChatContext } from "@/context/ChatContext";
import GroupNode from "./GroupNode";
import ThreadNode from "./ThreadNode";
import EmptySidebar from "./EmptySidebar";
import { useGroup } from "@/features/groups/hooks/useGroup";

export default function Sidebar() {
  const { groups, selectedGroupId, selectedChatId, setSelectedGroupId, setSelectedChatId, mobileSidebarOpen, setMobileSidebarOpen } = useChatContext();
  const { group } = useGroup(selectedGroupId);

  const handleBack = () => {
    if (selectedChatId) {
      // Back from chat thread to threads list
      setSelectedChatId(null);
    } else if (selectedGroupId) {
      // Back from threads list to groups list
      setSelectedGroupId(null);
      setSelectedChatId(null);
    }
    // On mobile, close sidebar when going back
    if (window.innerWidth < 768) {
      setMobileSidebarOpen(false);
    }
  };

  if (groups.length === 0) {
    return <EmptySidebar />;
  }

  return (
    <>
      {/* Mobile overlay backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside
        className={`
          fixed md:static
          w-64 bg-white border-r border-gray-200 
          flex flex-col h-full overflow-hidden z-50
          transform transition-transform duration-300 ease-in-out
          ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
      {/* Back Button - Show when navigating */}
      {(selectedGroupId || selectedChatId) && (
        <div className="p-3 border-b border-gray-200">
          <button
            onClick={handleBack}
            className="w-full px-3 py-3 md:py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors font-medium border border-gray-300 min-h-[44px] md:min-h-0"
          >
            ← Back
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {/* Group Chat List - Always visible */}
        <div className="p-2 space-y-1 border-b border-gray-200 pb-3">
          <div className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Group Chats
          </div>
          {groups.map(gc => <GroupNode key={gc.id} group={gc} />)}
        </div>

        {/* Threads List - Visible when a group is selected (always shown when group is selected) */}
        {selectedGroupId && (
          <div className="p-2 space-y-1 mt-2">
            <div className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Threads
            </div>
            {group?.chats
              ?.filter(chat => chat.type !== "anonymous") // Temporarily hide anonymous threads
              ?.map(chat => (
                <ThreadNode key={chat.id} chat={chat} />
              ))}
          </div>
        )}
      </div>
    </aside>
    </>
  );
}
