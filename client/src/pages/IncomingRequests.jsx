import { useEffect, useState } from 'react';
import { db, auth } from '../firebase';
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  setDoc
} from 'firebase/firestore';

const IncomingRequests = () => {
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    const currentUserId = auth.currentUser?.uid;
    if (!currentUserId) return;

    setLoading(true);

    const q = query(
      collection(db, 'connectionRequests'),
      where('toUserId', '==', currentUserId),
      where('status', '==', 'pending')
    );

    const snapshot = await getDocs(q);

    const enriched = await Promise.all(
      snapshot.docs.map(async (docSnap) => {
        const requestData = docSnap.data();
        const senderRef = doc(db, 'users', requestData.fromUserId);
        const senderSnap = await getDoc(senderRef);
        return {
          id: docSnap.id,
          ...requestData,
          sender: senderSnap.exists() ? senderSnap.data() : null,
        };
      })
    );

    setIncomingRequests(enriched);
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAccept = async (requestId, fromUserId) => {
    const currentUserId = auth.currentUser?.uid;
    if (!currentUserId) return;

    await updateDoc(doc(db, 'connectionRequests', requestId), {
      status: 'accepted',
    });

    const connectionId = [fromUserId, currentUserId].sort().join('_');
    await setDoc(doc(db, 'connections', connectionId), {
      user1: fromUserId,
      user2: currentUserId,
      createdAt: new Date(),
    });

    fetchRequests(); // Refresh list
  };

  const handleReject = async (requestId) => {
    await deleteDoc(doc(db, 'connectionRequests', requestId));
    fetchRequests(); // Refresh list
  };

  if (loading) return <p className="text-white">Loading requests...</p>;

  return (
    <div className="max-w-xl mx-auto p-4 mt-6 bg-[#121a27] rounded-xl shadow text-white">
      <h2 className="text-2xl font-bold mb-4">Incoming Requests</h2>

      {incomingRequests.length === 0 ? (
        <p className="text-gray-400">No connection requests yet.</p>
      ) : (
        incomingRequests.map((req) => (
          <div key={req.id} className="flex items-center gap-4 mb-4 border-b border-gray-700 pb-4">
            <img
              src={req.sender?.photoURL || 'https://via.placeholder.com/80'}
              alt="Sender"
              className="w-14 h-14 rounded-full object-cover border"
            />
            <div className="flex-1">
              <p className="font-semibold">{req.sender?.name || 'Unknown User'}</p>
              <p className="text-gray-400 text-sm">{req.sender?.role}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleAccept(req.id, req.fromUserId)}
                className="bg-green-600 px-3 py-1 rounded hover:bg-green-700"
              >
                Accept
              </button>
              <button
                onClick={() => handleReject(req.id)}
                className="bg-red-600 px-3 py-1 rounded hover:bg-red-700"
              >
                Reject
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default IncomingRequests;
