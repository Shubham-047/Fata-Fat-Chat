import { useEffect, useRef, useState } from 'react'
import './App.css'
import { URL } from './constant';
import Answers from './components/Answers';
import { v4 as uuidv4 } from 'uuid';
import History from './components/History';

const App = () => {
  const [question, setQuestion] = useState("");
  const [chatData, setChatData] = useState(() => new Map());
  const [activeChatId, setactiveChatId] = useState(null);
  const [isAsking, setIsAsking] = useState(false);
  const initialized = useRef(false);

  
  useEffect(() => {
    const serialized = JSON.stringify([...chatData.entries()]);
    window.localStorage.setItem("chats", serialized);
  }, [chatData]);
  
  useEffect(() => {
    if(initialized.current) return;
    initialized.current = true;
    createNewChat();
  }, []);


  // for creating new Chat
  const createNewChat = () => {
    const chatId = uuidv4();

    setChatData(prev => {
      const newChat = new Map(prev);
      newChat.set(chatId, {
        chatId,
        createdAt: Date.now(),
        messages: [],
      })
      return newChat;
    });

    setactiveChatId(chatId);
  };

  // For deleting a chat
  const deleteChatById = (chatId) => {
    setChatData(prev => {
      const newChat = new Map(prev);
      newChat?.delete(chatId);

      // After deleting moving active chat to below chat
      if(chatId === activeChatId){
        const newChatId = newChat?.keys()?.next?.value?.chatId || null;
        setactiveChatId(newChatId);
      }
      return newChat;
    });
  };


  // For adding question
  const addQuestions = (ques, ans) => {

    if(!activeChatId) return;

    setChatData(prev => {
      const newChat = new Map(prev);
      const chat = newChat.get(activeChatId);

      if(!chat) return prev;

      const newMessage = {
        id: uuidv4(),
        question: ques,
        answer: ans,
        createdAt: Date.now(),
      }
      newChat.set(activeChatId, {
      ...chat,
      messages: [...chat.messages, newMessage],
    });
      return newChat;
    })
  };


  const askQuestion = async () => {
  if (isAsking || !question.trim()) return;

  setIsAsking(true); 
  const currentQuestion = question; // snapshot
  setQuestion(""); // clear input immediately

  try {
    const payload = {
      contents: [
        {
          parts: [{ text: currentQuestion }],
        },
      ],
    };

    let response = await fetch(URL, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    response = await response.json();

    const dataToString =
      response?.candidates?.[0]?.content?.parts?.[0]?.text
        ?.split("* ")
        .map(val => val.trim());

    // USE SNAPSHOT
    addQuestions(currentQuestion, dataToString);
    
  } catch (err) {
    console.error(err);
  } finally {
    setIsAsking(false); // UNLOCK
  }
};
  
  const activeChatData = chatData.get(activeChatId);

  return (
    <div className="grid grid-cols-5 h-screen">
      <div className="col-span-1 bg-zinc-900">
        <History createNewChat={createNewChat} chatData={chatData} setactiveChatId={setactiveChatId} deleteChatById={deleteChatById} />
      </div>
      <div className="col-span-4 flex flex-col h-screen pt-10">
        <div className="flex-1 container overflow-y-auto scrollbar-hide text-center px-[100px]">
          <div className="text-zinc-300">
            <ul>
             { activeChatData?.messages?.map((item) => (
              <div key={item.id} className=''>
              <li key={item.id} className="text-left rounded-tl-lg rounded-bl-lg rounded-br-lg w-fit max-w-xs px-3 py-2 bg-zinc-900 text-white ml-auto mb-2 mr-3 shadow-sm">
                <Answers answers={item.question} index={item.id} />
              </li>
              {item.answer.map((val, valIndex) => (
                <li key={`${item.id}-${valIndex}`} className="text-left p-1 ml-5">
                  <Answers answers={val} index={item.id} />
                </li>
                ))}
              </div>
             ))

             }
            {/* {chatData.map((item, index) =>
              item.type === "q" ? (
                <li key={index + Math.random()} className="text-left p-1">
                  <Answers answers={item.text} index={index} />
                </li>
              ) : (
                item.text.map((val, valIndex) => (
                <li key={valIndex + Math.random()} className="text-left p-1">
                  <Answers answers={val} index={index} />
                </li>
                )
              ))
            )} */}
            </ul>
          </div>
        </div>
        <div className="pb-8 pt-4">
          <div className="bg-zinc-900 w-1/2 text-white m-auto p-1 pr-5 rounded-4xl border border-zinc-700 flex h-16">
            <input
              className="w-full h-full p-3 outline-none"
              type="text"
              placeholder="Ask me anything"
              value={question}
              onChange={(event) => setQuestion(event?.target?.value)}
            />
            <button
              onClick={() => {
                askQuestion();
              }}
              disabled={isAsking}
            >
              {isAsking ? "Thinking" : "Ask"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App
