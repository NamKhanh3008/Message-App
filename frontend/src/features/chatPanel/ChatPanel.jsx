import { useState } from "react";
import { useChatContext } from "@/context/ChatContext";
import { useGroup } from "@/features/groups/hooks/useGroup";
import ChatTopBar from "./ChatTopBar";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import ChatSettings from "./ChatSettings";

export default function ChatPanel() {
  const { selectedGroupId, selectedChatId } = useChatContext();
  const { group } = useGroup(selectedGroupId);
  const [mode, setMode] = useState("chat");
  const [refreshTrigger, setRefreshTrigger] = useState(0); // To trigger MessageList refresh

  // Show empty state if no thread is selected (only check selectedChatId)
  if (!selectedChatId) {
    return (
      <div className="flex-1 bg-white border-l border-gray-200 flex items-center justify-center text-gray-400">
        <p>Select a thread to start messaging</p>
      </div>
    );
  }

  // Get the selected chat thread info
  const selectedChat = group?.chats?.find((chat) => chat.id === selectedChatId);

  const handleMessageSent = () => {
    // Trigger MessageList refresh by incrementing trigger
    setRefreshTrigger((prev) => prev + 1);
  };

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
            refreshTrigger={refreshTrigger}
          />

          <MessageInput 
            gcId={selectedGroupId}
            chatId={selectedChatId}
            chatType={selectedChat?.type}
            onMessageSent={handleMessageSent}
          />
        </>
      ) : (
        <ChatSettings
          group={group}
          onBack={() => setMode("chat")}
        />
      )}
    </div>
  );
}
