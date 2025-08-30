import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { useNavigate } from 'react-router-dom';
import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';

const adminUID = 'Bnyi4T4vcrdzNMjN9ndvuLZaRTj2';

const Home = () => {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [recommendedProfiles, setRecommendedProfiles] = useState([]);
  const [connections, setConnections] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [showRequests, setShowRequests] = useState(false);
  const [showConnections, setShowConnections] = useState(false);
  const [connectionProfiles, setConnectionProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        navigate('/login');
        return;
      }

      const userRef = doc(db, 'profiles', currentUser.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        navigate('/create-profile');
        return;
      }

      const profileData = userSnap.data();

      if (!profileData?.status) {
        navigate('/create-profile');
        return;
      }

      if (profileData.status?.approved === true) {
        setUser(currentUser);
        setIsAdmin(currentUser.uid === adminUID);
        setLoading(false);
      } else if (profileData.status?.underReview === true) {
        navigate('/profile-status');
      } else {
        navigate('/waiting');
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const fetchConnections = async () => {
      const snapshot = await getDocs(collection(db, 'connections'));
      const connectedUIDs = snapshot.docs
        .map((doc) => doc.data())
        .filter(
          (conn) =>
            conn.status === 'accepted' &&
            (conn.from === user?.uid || conn.to === user?.uid)
        )
        .map((conn) => (conn.from === user?.uid ? conn.to : conn.from));
      setConnections(connectedUIDs);
      return connectedUIDs;
    };

    const fetchProfiles = async (connectedUIDs) => {
      const profileSnap = await getDocs(collection(db, 'profiles'));
      const allProfiles = profileSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

      const requestsSnap = await getDocs(collection(db, 'connectionRequests'));
      const pendingToUIDs = requestsSnap.docs
        .map((doc) => doc.data())
        .filter((r) => r.from === user?.uid && r.status === 'pending')
        .map((r) => r.to);

      const profiles = allProfiles.filter(
        (p) =>
          p.status?.approved &&
          p.uid !== user?.uid &&
          !connectedUIDs.includes(p.uid) &&
          !pendingToUIDs.includes(p.uid)
      );

      setRecommendedProfiles(profiles.slice(0, 5));
    };

    const fetchIncomingRequests = async () => {
      const snapshot = await getDocs(collection(db, 'connectionRequests'));
      const incoming = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((r) => r.to === user?.uid && r.status === 'pending');

      const profSnap = await getDocs(collection(db, 'profiles'));
      const enriched = incoming.map((r) => {
        const matched = profSnap.docs.find((d) => d.data().uid === r.from);
        return {
          ...r,
          ...matched?.data(),
        };
      });

      setIncomingRequests(enriched);
    };

    const fetchConnectionProfiles = async () => {
      const profSnap = await getDocs(collection(db, 'profiles'));
      const all = profSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      const matched = all.filter((p) => connections.includes(p.uid));
      setConnectionProfiles(matched);
    };

    if (user) {
      fetchConnections().then((c) => {
        fetchProfiles(c);
        fetchConnectionProfiles();
      });
      fetchIncomingRequests();
    }

    window.fetchIncomingRequests = fetchIncomingRequests;
    window.fetchConnections = fetchConnections;
  }, [user, connections]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const handleAccept = async (id, fromUID) => {
    await updateDoc(doc(db, 'connectionRequests', id), { status: 'accepted' });
    await setDoc(doc(db, 'connections', id), {
      from: fromUID,
      to: user.uid,
      status: 'accepted',
    });
    const newConnections = await window.fetchConnections();
    window.fetchIncomingRequests();
    fetchProfiles(newConnections);
  };

  const handleReject = async (id) => {
    await deleteDoc(doc(db, 'connectionRequests', id));
    window.fetchIncomingRequests();
  };

  const getChatId = (uid1, uid2) => {
    return [uid1, uid2].sort().join('_');
  };

  const openOrCreateChat = async (uid1, uid2) => {
    const chatId = getChatId(uid1, uid2);
    const chatRef = doc(db, 'chats', chatId);
    const chatSnap = await getDoc(chatRef);
    if (!chatSnap.exists()) {
      await setDoc(chatRef, {
        participants: [uid1, uid2],
      });
    }
    navigate(`/chat/${chatId}`);
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-black text-white px-4 py-6">
      <div className="flex justify-between items-center mb-6 relative">
        <h1 className="text-2xl font-bold">Approachable</h1>
        <div className="flex gap-4 items-center relative">
          <button
            className="text-yellow-400 text-xl relative"
            onClick={() => setShowRequests((prev) => !prev)}
          >
            🔔
            {incomingRequests.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-red-500 text-white rounded-full text-xs px-1">
                {incomingRequests.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setShowConnections((prev) => !prev)}
            className="bg-white text-black font-medium px-3 py-1 rounded-full text-sm"
          >
            My Connections
          </button>

          {showRequests && (
            <div className="absolute right-0 top-10 w-72 bg-[#1e1f2a] rounded-lg shadow-lg p-4 z-10">
              <p className="font-semibold text-white mb-2">Connection Requests</p>
              {incomingRequests.length === 0 ? (
                <p className="text-sm text-gray-400">No requests</p>
              ) : (
                incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex justify-between items-center text-sm text-white border-b border-gray-700 py-2"
                  >
                    <div>
                      <p className="font-medium">{req.displayName || 'Unknown'}</p>
                      <p className="text-xs text-gray-400">{req.role || ''}</p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        className="bg-green-500 text-white px-2 py-1 text-xs rounded"
                        onClick={() => handleAccept(req.id, req.from)}
                      >
                        Accept
                      </button>
                      <button
                        className="bg-red-500 text-white px-2 py-1 text-xs rounded"
                        onClick={() => handleReject(req.id)}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {showConnections && (
            <div className="absolute right-0 top-20 w-72 bg-[#1e1f2a] rounded-lg shadow-lg p-4 z-10">
              <p className="font-semibold text-white mb-2">My Connections</p>
              {connectionProfiles.length === 0 ? (
                <p className="text-sm text-gray-400">No connections yet</p>
              ) : (
                connectionProfiles.map((p) => (
                  <div
                    key={p.uid}
                    className="text-white text-sm py-1 hover:underline cursor-pointer"
                    onClick={() => navigate(`/profile/${p.uid}`)}
                  >
                    {p.displayName || 'Unnamed'} - {p.role || ''}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <input
        type="text"
        placeholder="Search name, vibe and more"
        className="w-full p-3 mb-6 rounded-lg bg-[#1e1f2a] text-white placeholder-gray-400"
      />

      <div className="flex justify-between gap-3 mb-6">
        <StatBox label="Nearby" count={15} />
        <StatBox label="Events" count={13} onClick={() => navigate('/events')} />
        <StatBox label="Activities" count={9} />
      </div>

      <div className="flex gap-3 overflow-x-auto mb-6">
        {['All', 'Founders', 'Creatives', 'Very Close'].map((filter) => (
          <button
            key={filter}
            className="bg-[#1e1f2a] px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap"
          >
            {filter}
          </button>
        ))}
      </div>

      <h2 className="text-lg font-semibold mb-4">Recommended Profiles</h2>
      <div className="grid grid-cols-2 gap-4 mb-8">
        {recommendedProfiles.map((profile) => (
          <div
            key={profile.id}
            className="bg-[#1e1f2a] rounded-xl p-3 text-center flex flex-col items-center"
          >
            <img
              src={profile.photoURL || 'https://via.placeholder.com/100'}
              alt={profile.displayName || 'User'}
              className="w-20 h-20 rounded-full object-cover mb-2"
            />
            <p className="font-medium text-sm">{profile.displayName || 'Name'}, 26</p>
            <p className="text-xs text-gray-400">{profile.role || 'Role'}</p>
            <button
              onClick={() => navigate(`/profile/${profile.id}`)}
              className="mt-2 bg-white text-black px-4 py-1 rounded-full text-sm font-medium"
            >
              Approach
            </button>
          </div>
        ))}
      </div>

      <div className="bg-[#1e1f2a] p-5 rounded-xl text-center mb-6">
        <h3 className="text-lg font-semibold mb-1">Approachable</h3>
        <p className="text-sm text-gray-400 mb-3">Connect with purpose</p>
        <button
          className="bg-white text-black font-medium px-4 py-2 rounded-full"
          onClick={() => navigate('/connect')}
        >
          Connect
        </button>
      </div>

      {isAdmin && (
        <button
          onClick={() => navigate('/admin-dashboard')}
          className="bg-white text-black w-full py-3 rounded-full font-semibold mb-4"
        >
          Verify User Profiles
        </button>
      )}

      <button
        onClick={handleLogout}
        className="text-sm underline text-gray-400 text-center w-full"
      >
        Logout
      </button>
    </div>
  );
};

const StatBox = ({ label, count, onClick }) => (
  <div
    className="bg-[#1c1f2e] p-3 rounded-lg w-full text-center cursor-pointer hover:bg-[#2a2f40]"
    onClick={onClick}
  >
    <p className="text-xl font-bold">{count}</p>
    <p className="text-sm text-gray-400">{label}</p>
  </div>
);

export default Home;
