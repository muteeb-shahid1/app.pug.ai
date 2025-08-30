import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { auth, db } from '../firebase';
import {
  collection,
  query,
  where,
  addDoc,
  orderBy,
  onSnapshot,
  doc,
  serverTimestamp,
  getDocs,
  setDoc
} from 'firebase/firestore';

const ChatPage = () => {
  const { chatId } = useParams();
  const currentUser = auth.currentUser;
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');

  useEffect(() => {
    const msgRef = collection(db, 'chats', chatId, 'messages');
    const q = query(msgRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [chatId]);

  const sendMessage = async () => {
    if (newMsg.trim() === '') return;

    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderId: currentUser.uid,
      text: newMsg,
      timestamp: serverTimestamp()
    });
    setNewMsg('');
  };

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <h2 className="text-xl font-bold mb-4">Chat</h2>
      <div className="h-[70vh] overflow-y-scroll border rounded-md p-2 mb-4 bg-[#1e1f2a]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`my-2 p-2 rounded-md max-w-xs ${
              msg.senderId === currentUser.uid ? 'bg-blue-600 ml-auto' : 'bg-gray-700'
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={newMsg}
          onChange={(e) => setNewMsg(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 p-2 rounded-md bg-[#1e1f2a] text-white"
        />
        <button onClick={sendMessage} className="bg-yellow-400 text-black px-4 py-2 rounded-md">
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatPage;
