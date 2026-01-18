import { useChatContext } from "@/context/ChatContext";
import GroupNode from "./GroupNode";
import ThreadNode from "./ThreadNode";
import EmptySidebar from "./EmptySidebar";
import { useGroup } from "@/features/groups/hooks/useGroup";

export default function Sidebar() {
  const { groups, selectedGroupId, selectedChatId, setSelectedGroupId, setSelectedChatId } = useChatContext();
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
  };

  if (groups.length === 0) {
    return <EmptySidebar />;
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full overflow-hidden">
      {/* Back Button - Show when navigating */}
      {(selectedGroupId || selectedChatId) && (
        <div className="p-3 border-b border-gray-200">
          <button
            onClick={handleBack}
            className="w-full px-3 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors font-medium border border-gray-300"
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
            {group?.chats?.map(chat => (
              <ThreadNode key={chat.id} chat={chat} />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
