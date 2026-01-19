import { useGetMembers } from "@/features/groups/hooks/useGetMembers";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export default function MembersView({ group, onBack }) {
  const { members, loading, error } = useGetMembers(group?.id);
  const { currentUser } = useCurrentUser();

  // Helper to get initials from name
  const getInitials = (name) => {
    if (!name) return "?";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  // Helper to get color based on user ID (consistent hashing)
  const getUserColor = (userId) => {
    const colors = [
      "bg-blue-500", "bg-green-500", "bg-purple-500", "bg-pink-500",
      "bg-yellow-500", "bg-indigo-500", "bg-red-500", "bg-teal-500"
    ];
    return colors[userId % colors.length];
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4 shadow-sm">
        <div className="flex items-center gap-3 md:gap-4">
          <button
            onClick={onBack}
            className="px-3 py-2.5 md:py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors font-medium border border-gray-300 min-h-[44px] md:min-h-0"
          >
            ← Back
          </button>
          <h3 className="text-base md:text-lg font-semibold text-gray-800 truncate">
            Members - {group?.name}
          </h3>
        </div>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-gray-400 text-sm">Loading members...</p>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-red-500 text-sm">{error}</p>
          </div>
        ) : members.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-gray-400 text-sm">No members found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {members.map((member) => {
              const isCurrentUserMember = currentUser && member.id === currentUser.id;
              
              return (
                <div
                  key={member.id}
                  className={`flex items-center gap-3 md:gap-4 p-3 md:p-4 rounded-lg border min-h-[60px] md:min-h-0 ${
                    isCurrentUserMember
                      ? "bg-blue-50 border-blue-200"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  {/* Avatar */}
                  <div className={`shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full ${getUserColor(member.id)} flex items-center justify-center text-white font-semibold`}>
                    <span className="text-sm md:text-base">{getInitials(member.name)}</span>
                  </div>
                  
                  {/* Member Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800">
                      {member.name}
                      {isCurrentUserMember && (
                        <span className="ml-2 text-xs text-blue-600 font-normal">(You)</span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{member.email}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

