import { useCreateGroup } from "@/features/groups/hooks/useCreateGroup";
import { useChatContext } from "@/context/ChatContext";

export default function TopBar() {
  const { createGroup } = useCreateGroup();
  const { addGroup } = useChatContext();

  const handleCreate = async () => {
    const name = prompt("Group name?");
    if (!name) return;

    const group = await createGroup(name);
    addGroup(group);
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
      <button 
        onClick={handleCreate}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
      >
        Create Group Chat
      </button>
    </header>
  );
}
