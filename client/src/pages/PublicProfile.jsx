import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  deleteDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '../firebase';

const PublicProfile = () => {
  const { id } = useParams(); // ID of the viewed profile
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState('loading'); // 'connected', 'pending', 'none'
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  const currentUser = auth.currentUser;

  useEffect(() => {
    const fetchData = async () => {
      const docRef = doc(db, 'profiles', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) setProfile(docSnap.data());

      if (!currentUser || currentUser.uid === id) return;

      // Check connections
      const connSnap = await getDocs(collection(db, 'connections'));
      const connected = connSnap.docs.some((doc) => {
        const data = doc.data();
        return (
          data.status === 'accepted' &&
          ((data.from === currentUser.uid && data.to === id) ||
            (data.from === id && data.to === currentUser.uid))
        );
      });
      if (connected) {
        setStatus('connected');
        return;
      }

      // Check pending requests
      const q = query(
        collection(db, 'connectionRequests'),
        where('from', '==', currentUser.uid),
        where('to', '==', id),
        where('status', '==', 'pending')
      );
      const requestSnap = await getDocs(q);
      if (!requestSnap.empty) {
        setStatus('pending');
      } else {
        setStatus('none');
      }
    };

    fetchData();
  }, [id, currentUser]);

  const sendConnectionRequest = async () => {
    try {
      setSending(true);
      await addDoc(collection(db, 'connectionRequests'), {
        from: currentUser.uid,
        to: id,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      setStatus('pending');
      alert('Connection request sent!');
    } catch (err) {
      console.error('Error sending request:', err);
      alert('Something went wrong.');
    } finally {
      setSending(false);
    }
  };

  const removeConnection = async () => {
    const connSnap = await getDocs(collection(db, 'connections'));
    const connDoc = connSnap.docs.find((doc) => {
      const data = doc.data();
      return (
        data.status === 'accepted' &&
        ((data.from === currentUser.uid && data.to === id) ||
          (data.from === id && data.to === currentUser.uid))
      );
    });

    if (connDoc) {
      await deleteDoc(doc(db, 'connections', connDoc.id));
      setStatus('none');
      alert('Connection removed.');
    }
  };

  const startChat = async () => {
    const chatId = [currentUser.uid, id].sort().join('_');
    const chatRef = doc(db, 'chats', chatId);
    const chatSnap = await getDoc(chatRef);

    if (!chatSnap.exists()) {
      await setDoc(chatRef, {
        participants: [currentUser.uid, id],
        createdAt: serverTimestamp(),
      });
    }

    navigate(`/chat/${chatId}`);
  };

  if (!profile) return <div className="text-white p-6">Loading...</div>;

  return (
    <div className="min-h-screen bg-black text-white flex justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Back button */}
        <button className="text-white text-2xl mb-3" onClick={() => navigate(-1)}>
          ←
        </button>

        {/* Profile Image */}
        <img
  src={profile.photoURL}
  srcSet={`${profile.photoURL} 1x, ${profile.photoURL2x ?? profile.photoURL} 2x`}
  sizes="(min-width: 640px) 448px, 90vw"   // adjust to your actual layout width
  width={448}                              // match your CSS box width
  height={560}                             // keep your aspect (or remove if square)
  alt={`${profile.displayName}'s photo`}
  className="block w-full h-auto object-cover rounded-3xl"
/>


        {/* Name + Role */}
        <div className="px-1">
          <h2 className="text-xl font-semibold">
            {profile.displayName || 'Name'}, {profile.age || 'Age'}
          </h2>
          <p className="text-sm text-gray-400 mb-4">{profile.role || 'Role'}</p>

          {/* About */}
          <h3 className="font-medium mb-1">About</h3>
          <p className="text-sm text-gray-300 mb-4">
            {profile.bio || 'No bio provided.'}
          </p>

          {/* Vibes */}
          <h3 className="font-medium mb-1">Vibes</h3>
          {Array.isArray(profile.vibes) && profile.vibes.length > 0 ? (
            <div className="flex flex-wrap gap-2 mb-8">
              {profile.vibes.map((vibe, idx) => (
                <span
                  key={idx}
                  className="bg-[#1e1f2a] text-gray-200 text-sm px-3 py-1 rounded-full"
                >
                  {vibe}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 mb-8">No vibes selected.</p>
          )}

          {/* Action Buttons */}
          {currentUser?.uid !== id && (
            <>
              {status === 'connected' ? (
                <div className="flex gap-3">
                  <button
                    onClick={startChat}
                    className="w-1/2 bg-green-500 text-white py-3 rounded-full"
                  >
                    Chat
                  </button>
                  <button
                    onClick={removeConnection}
                    className="w-1/2 bg-red-600 text-white py-3 rounded-full"
                  >
                    Remove
                  </button>
                </div>
              ) : status === 'pending' ? (
                <button
                  className="w-full bg-gray-600 text-white font-semibold py-3 rounded-full"
                  disabled
                >
                  Request Pending
                </button>
              ) : (
                <button
                  className="w-full bg-white text-black font-semibold py-3 rounded-full"
                  onClick={sendConnectionRequest}
                  disabled={sending}
                >
                  {sending ? 'Sending...' : 'Connect'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicProfile;
