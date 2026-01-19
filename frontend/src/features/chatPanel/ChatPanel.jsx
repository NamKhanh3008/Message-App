import { useState } from "react";
import { useChatContext } from "@/context/ChatContext";
import { useGroup } from "@/features/groups/hooks/useGroup";
import ChatTopBar from "./ChatTopBar";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import ChatSettings from "./ChatSettings";
import MembersView from "./MembersView";

export default function ChatPanel() {
  const { selectedGroupId, selectedChatId, setMobileSidebarOpen } = useChatContext();
  const { group } = useGroup(selectedGroupId);
  const [mode, setMode] = useState("chat"); // "chat", "settings", "members"
  const [addMessageFn, setAddMessageFn] = useState(null);

  // Show empty state if no thread is selected (only check selectedChatId)
  if (!selectedChatId) {
    return (
      <div className="flex-1 bg-white border-l border-gray-200 flex items-center justify-center text-gray-400 px-4">
        <p className="text-sm md:text-base text-center">Select a thread to start messaging</p>
      </div>
    );
  }

  // Get the selected chat thread info
  const selectedChat = group?.chats?.find((chat) => chat.id === selectedChatId);

  return (
    <div className="flex-1 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
      {mode === "chat" ? (
        <>
          <ChatTopBar
            group={group}
            chat={selectedChat}
            onClickTitle={() => setMode("settings")}
          />

          <MessageList 
            gcId={selectedGroupId}
            chatId={selectedChatId}
            onAddMessage={setAddMessageFn}
          />

          <MessageInput 
            gcId={selectedGroupId}
            chatId={selectedChatId}
            chatType={selectedChat?.type}
            onMessageSent={(message) => {
              // Optimistically add message immediately (before WebSocket)
              if (addMessageFn) {
                addMessageFn(message);
              }
            }}
          />
        </>
      ) : mode === "settings" ? (
        <ChatSettings
          group={group}
          onBack={() => setMode("chat")}
          onViewMembers={() => setMode("members")}
        />
      ) : (
        <MembersView
          group={group}
          onBack={() => setMode("settings")}
        />
      )}
    </div>
  );
}
