import { useEffect, useState } from 'react';
import { auth, db, app } from '../firebase';
import { signOut } from 'firebase/auth';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { getFunctions, httpsCallable /*, connectFunctionsEmulator*/ } from 'firebase/functions';
import { useNavigate } from 'react-router-dom';

const ADMIN_UID = 'sCTnotVuKmY6dwkNNeI8zoRjzZ53';

export default function AdminDashboard() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const navigate = useNavigate();

  const functions = getFunctions(app); // add region here if your functions aren't us-central1
  // If using the emulator locally:
  // connectFunctionsEmulator(functions, "localhost", 5001);

  const listFn = httpsCallable(functions, 'adminListPendingProfiles');
  const getInfoFn = httpsCallable(functions, 'adminGetUserInfo');

  const ensureEnriched = async (items) => {
    // For any item with missing email or displayName, call adminGetUserInfo
    return Promise.all(
      items.map(async (p) => {
        if (p.email && p.displayName) return p;
        try {
          const { data } = await getInfoFn({ uid: p.id });
          const email = p.email || data?.email || "";
          const displayName = p.displayName || data?.displayName || "";

          if (email || displayName) {
            // persist once
            try {
              await updateDoc(doc(db, 'profiles', p.id), {
                ...(email ? { email } : {}),
                ...(displayName ? { displayName } : {})
              });
            } catch {}
          }
          return { ...p, email, displayName };
        } catch {
          return p;
        }
      })
    );
  };

  const fetchViaCallable = async () => {
    // Try the fast path: one function returns enriched list
    const { data } = await listFn({});
    const arr = data?.profiles || [];
    setProfiles(arr);
  };

  const fetchViaClient = async () => {
    // Fallback path: read Firestore and enrich missing with single-user callable
    const snap = await getDocs(collection(db, 'profiles'));
    const pending = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() || {};
      const s = d.status || {};
      if (s.underReview === true && s.approved === false) {
        pending.push({
          id: docSnap.id,
          role: d.role || null,
          company: d.company || null,
          bio: d.bio || null,
          email: d.email || "",
          displayName: d.displayName || d.name || d.fullName || "",
          status: s,
        });
      }
    });
    const enriched = await ensureEnriched(pending);
    setProfiles(enriched);
  };

  const load = async () => {
    setLoading(true);
    const u = auth.currentUser;
    if (!u || u.uid !== ADMIN_UID) {
      setAccessDenied(true);
      setLoading(false);
      return;
    }
    try {
      // Try callable first (if not deployed this throws)
      await fetchViaCallable();
    } catch {
      await fetchViaClient();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAction = async (id, approved) => {
    try {
      await updateDoc(doc(db, 'profiles', id), {
        'status.underReview': false,
        'status.approved': !!approved,
      });
      setProfiles((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      console.error('update status failed', e);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  if (accessDenied) return <div className="min-h-screen bg-black text-white p-6">Access denied</div>;

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            className="bg-slate-200 text-black px-3 py-2 rounded font-semibold disabled:opacity-60"
            disabled={refreshing}
          >
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          <button
            onClick={handleLogout}
            className="bg-red-500 px-4 py-2 rounded text-white font-semibold"
          >
            Logout
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading profiles...</p>
      ) : profiles.length === 0 ? (
        <p>No profiles pending review.</p>
      ) : (
        <div className="space-y-4">
          {profiles.map((p) => (
            <div key={p.id} className="bg-[#1c1f2e] p-4 rounded-xl shadow-lg">
              <h2 className="text-xl font-semibold">
                👤 {p.displayName || '(no name)'}
              </h2>
              <p className="text-gray-400">Role: {p.role || '—'}</p>
              <p className="text-gray-400">Company: {p.company || '—'}</p>
              <p className="text-gray-400">Email: {p.email || '—'}</p>
              <p className="text-sm mt-2">Bio: {p.bio || '—'}</p>
              <div className="flex gap-4 mt-3">
                <button
                  onClick={() => handleAction(p.id, true)}
                  className="bg-green-500 px-4 py-2 rounded text-black font-semibold"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleAction(p.id, false)}
                  className="bg-red-500 px-4 py-2 rounded text-black font-semibold"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
