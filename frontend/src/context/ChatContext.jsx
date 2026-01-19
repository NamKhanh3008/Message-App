import { createContext, useContext, useEffect, useState } from "react";
import { getUserGroupChats } from "@/features/groups/api";

const ChatContext = createContext();

export function ChatProvider({ children }) {
    const [groups, setGroups] = useState([]);
    const [selectedGroupId, setSelectedGroupId] = useState(null);
    const [selectedChatId, setSelectedChatId] = useState(null);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  
    useEffect(() => {
      const hydrate = async () => {
        const gcs = await getUserGroupChats();
        setGroups(gcs);
      };
      hydrate();
    }, []);
  
    const activeGroup = groups.find(
      (g) => g.id === selectedGroupId
    ) || null;
  
    const addGroup = (group) => {
      setGroups((prev) => [...prev, group]);
    };
  
    return (
      <ChatContext.Provider
        value={{
          groups,
          selectedGroupId,
          selectedChatId,
          activeGroup,
          setSelectedGroupId,
          setSelectedChatId,
          addGroup,
          setGroups,
          mobileSidebarOpen,
          setMobileSidebarOpen,
        }}
      >
        {children}
      </ChatContext.Provider>
    );
  }
  

export const useChatContext = () => useContext(ChatContext);
