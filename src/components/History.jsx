import React from "react";

const History = (props) => {
  const { createNewChat, chatData, setactiveChatId, deleteChatById } = props;

  const chatList = [...chatData.entries()];

  const handleDeleteChat = (e, chatId) => {
    e.stopPropagation(); // Prevent triggering the chat selection
    if (deleteChatById) {
      deleteChatById(chatId);
    }
  };
  
  return (
    <div className="text-white">
      <div className="text-lg text-white pt-2">History</div>
      <button
        onClick={() => {
          createNewChat();
        }}
        className="pt-2 px-0 mx-[12px] mb-5 flex items-center gap-4 text-white hover:text-zinc-300 transition-colors"
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        New Chat
      </button>

      {chatList.map(([key, value]) => (
        <div key={key} className="mt-2">
          {value.messages?.length > 0 && (
            <div
              role="presentation"
              onClick={() => {
                setactiveChatId(value?.chatId);
              }}
              className="group px-3 py-2 text-sm text-white bg-zinc-700/50 hover:bg-zinc-700/70 hover:text-gray-300 mx-[12px] rounded-md cursor-pointer transition-all duration-200 border-l-2 border-r-2 border-transparent hover:border-zinc-600 flex items-center justify-between"
            >
              <span className="truncate flex-1 mr-2">
                {value?.messages?.[0]?.question}
              </span>
              <button
                onClick={(e) => handleDeleteChat(e, value?.chatId)}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-red-500/20 rounded text-white hover:text-red-400"
                title="Delete chat"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18" />
                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                  <path d="M8 6V4c0-1 1-2 2-2h4c0 1 1 2 2 2v2" />
                  <line x1="10" y1="11" x2="10" y2="17" />
                  <line x1="14" y1="11" x2="14" y2="17" />
                </svg>
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default History;