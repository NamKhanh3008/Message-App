import { useState } from "react";
import AddMemberModal from "./AddMemberModal";

export default function ChatSettings({ group, onBack, onViewMembers }) {
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);

  const handleAddMemberSuccess = () => {
    // Optionally refresh group data or show success message
    console.log("Member added successfully");
  };

  return (
    <>
      <div className="flex flex-col h-full bg-white">
        {/* Settings Header */}
        <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4 shadow-sm">
          <div className="flex items-center gap-3 md:gap-4">
            <button
              onClick={onBack}
              className="px-3 py-2.5 md:py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors font-medium border border-gray-300 min-h-[44px] md:min-h-0"
            >
              ← Back
            </button>
            <h3 className="text-base md:text-lg font-semibold text-gray-800">
              {group?.name} Settings
            </h3>
          </div>
        </div>

        {/* Settings Actions */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4">
          <div className="space-y-4">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
                Member Management
              </h4>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setIsAddMemberModalOpen(true)}
                  className="w-full px-4 py-3.5 md:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm text-left min-h-[44px]"
                >
                  ➕ Add Member
                </button>
                <button
                  onClick={onViewMembers}
                  className="w-full px-4 py-3.5 md:py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium border border-gray-300 text-left min-h-[44px]"
                >
                  👥 View Members
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AddMemberModal
        isOpen={isAddMemberModalOpen}
        onClose={() => setIsAddMemberModalOpen(false)}
        gcId={group?.id}
        onSuccess={handleAddMemberSuccess}
      />
    </>
  );
}
  