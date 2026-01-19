import { useCreateGroup } from "@/features/groups/hooks/useCreateGroup";
import { useChatContext } from "@/context/ChatContext";

export default function TopBar() {
  const { createGroup } = useCreateGroup();
  const { addGroup, setMobileSidebarOpen, mobileSidebarOpen } = useChatContext();

  const handleCreate = async () => {
    const name = prompt("Group name?");
    if (!name) return;

    const group = await createGroup(name);
    addGroup(group);
  };

  return (
    <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4 shadow-sm">
      <div className="flex items-center gap-3">
        {/* Hamburger menu button for mobile */}
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="md:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        
        <button 
          onClick={handleCreate}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm text-sm md:text-base"
        >
          <span className="hidden md:inline">Create Group Chat</span>
          <span className="md:hidden">Create</span>
        </button>
      </div>
    </header>
  );
}
