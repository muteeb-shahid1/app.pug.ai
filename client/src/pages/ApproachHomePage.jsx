// src/pages/ApproachHomePage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Sun, Moon } from "lucide-react";
import OmbreBackground from "../components/OmbreBackground";

import { auth, db } from "../firebase";
import {
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

/* ---------- constants ---------- */
const adminUID = "Bnyi4T4vcrdzNMjN9ndvuLZaRTj2";

/* ---------- Mini Social Sub-nav (Back + chips) ---------- */
function SocialSubnav({ active = "Approach", theme, onToggleTheme }) {
  const navigate = useNavigate();
  const tabs = ["All", "Approach", "Maps", "Activities", "Recommendations"];

  const go = (t) => {
    if (t === "All") navigate("/home");
    else if (t === "Approach") navigate("/approach");
    else navigate(`/${t.toLowerCase()}`); // wire these routes when ready
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-transparent border-b bd">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-2">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="pill-toggle"
          aria-label="Go back"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back</span>
        </button>

        {/* Sub-options */}
        <nav className="ml-2 flex items-center gap-2 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => go(t)}
              className={
                "px-3 py-1.5 rounded-full text-sm bd " +
                (t === active ? "bg-pill" : "bg-chip hover:bg-[var(--pill-hover)]")
              }
            >
              {t}
            </button>
          ))}
        </nav>

        {/* Theme toggle */}
        {/* <button
          onClick={onToggleTheme}
          className="pill-toggle ml-auto"
          title={theme === "dark" ? "Switch to light" : "Switch to dark"}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
        </button> */}
      </div>
    </header>
  );
}

/* ---------- Page ---------- */
export default function ApproachHomePage() {
  const navigate = useNavigate();

  // theme
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute("data-theme") || "light"
  );
  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved && saved !== theme) {
        setTheme(saved);
        document.documentElement.setAttribute("data-theme", saved);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch {}
  };

  // data
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [recommendedProfiles, setRecommendedProfiles] = useState([]);
  const [connections, setConnections] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [connectionProfiles, setConnectionProfiles] = useState([]);
  const [showRequests, setShowRequests] = useState(false);
  const [showConnections, setShowConnections] = useState(false);
  const [loading, setLoading] = useState(true);

  /* auth + profile gate */
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        navigate("/login");
        return;
      }

      const userRef = doc(db, "profiles", currentUser.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) { navigate("/create-profile"); return; }

      const profileData = userSnap.data();
      if (!profileData?.status) { navigate("/create-profile"); return; }

      if (profileData.status?.approved === true) {
        setUser(currentUser);
        setIsAdmin(currentUser.uid === adminUID);
        setLoading(false);
      } else if (profileData.status?.underReview === true) {
        navigate("/profile-status");
      } else {
        navigate("/waiting");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  /* fetching helpers */
  const fetchConnections = async () => {
    const snapshot = await getDocs(collection(db, "connections"));
    const connectedUIDs = snapshot.docs
      .map((d) => d.data())
      .filter(
        (c) =>
          c.status === "accepted" &&
          (c.from === user?.uid || c.to === user?.uid)
      )
      .map((c) => (c.from === user?.uid ? c.to : c.from));

    setConnections(connectedUIDs);
    return connectedUIDs;
  };

  const fetchProfiles = async (connectedUIDs) => {
    const profileSnap = await getDocs(collection(db, "profiles"));
    const allProfiles = profileSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const requestsSnap = await getDocs(collection(db, "connectionRequests"));
    const pendingToUIDs = requestsSnap.docs
      .map((d) => d.data())
      .filter((r) => r.from === user?.uid && r.status === "pending")
      .map((r) => r.to);

    const profiles = allProfiles.filter(
      (p) =>
        p.status?.approved &&
        p.uid !== user?.uid &&
        !connectedUIDs.includes(p.uid) &&
        !pendingToUIDs.includes(p.uid)
    );

    setRecommendedProfiles(profiles.slice(0, 8)); // show more in grid
  };

  const fetchIncomingRequests = async () => {
    const snapshot = await getDocs(collection(db, "connectionRequests"));
    const incoming = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((r) => r.to === user?.uid && r.status === "pending");

    const profSnap = await getDocs(collection(db, "profiles"));
    const enriched = incoming.map((r) => {
      const m = profSnap.docs.find((d) => d.data().uid === r.from);
      return { ...r, ...(m?.data() || {}) };
    });
    setIncomingRequests(enriched);
  };

  const fetchConnectionProfiles = async () => {
    const profSnap = await getDocs(collection(db, "profiles"));
    const all = profSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const matched = all.filter((p) => connections.includes(p.uid));
    setConnectionProfiles(matched);
  };

  useEffect(() => {
    if (!user) return;

    (async () => {
      const c = await fetchConnections();
      await Promise.all([fetchProfiles(c), fetchIncomingRequests(), fetchConnectionProfiles()]);
    })();

    // expose refreshers if you need them elsewhere
    window.fetchIncomingRequests = fetchIncomingRequests;
    window.fetchConnections = fetchConnections;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  /* actions */
  const handleLogout = async () => { await signOut(auth); navigate("/login"); };

  const handleAccept = async (id, fromUID) => {
    await updateDoc(doc(db, "connectionRequests", id), { status: "accepted" });
    await setDoc(doc(db, "connections", id), { from: fromUID, to: user.uid, status: "accepted" });
    const c = await window.fetchConnections();
    await Promise.all([fetchIncomingRequests(), fetchProfiles(c), fetchConnectionProfiles()]);
  };

  const handleReject = async (id) => {
    await deleteDoc(doc(db, "connectionRequests", id));
    await fetchIncomingRequests();
  };

  const getChatId = (uid1, uid2) => [uid1, uid2].sort().join("_");

  const openOrCreateChat = async (uid1, uid2) => {
    const chatId = getChatId(uid1, uid2);
    const chatRef = doc(db, "chats", chatId);
    const chatSnap = await getDoc(chatRef);
    if (!chatSnap.exists()) {
      await setDoc(chatRef, { participants: [uid1, uid2] });
    }
    navigate(`/chat/${chatId}`);
  };

  if (loading) return null;

  return (
    <OmbreBackground center={false} showCornerToggle={false}>
      {/* // <OmbreBackground center={false} showCornerToggle={false}> */}
      {/* sticky back + social subnav + theme */}
      <SocialSubnav active="Approach" theme={theme} onToggleTheme={toggleTheme} />

      <main className="mx-auto max-w-6xl px-4 py-8 text-ink">
        {/* Page header row (you already built) */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Approachable</h1>

          <div className="relative flex items-center gap-3">
            {/* Requests bell */}
            <button
              className="pill-toggle relative"
              onClick={() => setShowRequests((v) => !v)}
              title="Connection requests"
            >
              🔔
              {incomingRequests.length > 0 && (
                <span className="absolute -top-2 -right-2 text-[10px] rounded-full px-1.5 py-0.5 bg-[var(--accent)] text-white">
                  {incomingRequests.length}
                </span>
              )}
            </button>

            {/* My Connections */}
            <button
              onClick={() => setShowConnections((v) => !v)}
              className="pill-toggle"
            >
              My Connections
            </button>

            {/* Requests popover */}
            {showRequests && (
              <div className="absolute right-0 top-12 z-10 w-80 glass p-4 rounded-xl">
                <p className="font-semibold mb-2">Connection Requests</p>
                {incomingRequests.length === 0 ? (
                  <p className="text-sm text-ink-muted">No requests</p>
                ) : (
                  <div className="space-y-2">
                    {incomingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between py-2 bd rounded-lg px-3"
                      >
                        <div className="min-w-0">
                          <p className="font-medium truncate">
                            {req.displayName || "Unknown"}
                          </p>
                          <p className="text-xs text-ink-muted truncate">
                            {req.role || ""}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            className="btn-soft px-2 py-1 text-xs"
                            onClick={() => handleAccept(req.id, req.from)}
                          >
                            Accept
                          </button>
                          <button
                            className="px-2 py-1 text-xs rounded-2xl bg-[var(--danger-bg)]"
                            onClick={() => handleReject(req.id)}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Connections popover */}
            {showConnections && (
              <div className="absolute right-0 top-14 z-10 w-80 glass p-4 rounded-xl">
                <p className="font-semibold mb-2">My Connections</p>
                {connectionProfiles.length === 0 ? (
                  <p className="text-sm text-ink-muted">No connections yet</p>
                ) : (
                  <div className="space-y-1">
                    {connectionProfiles.map((p) => (
                      <button
                        key={p.uid}
                        className="w-full text-left text-sm underline-offset-2 hover:underline"
                        onClick={() => navigate(`/profile/${p.uid}`)}
                      >
                        {p.displayName || "Unnamed"} — {p.role || ""}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search name, vibe and more"
          className="w-full h-12 px-4 rounded-xl bg-[var(--surface)] bd placeholder:text-ink-muted mb-6 outline-none"
        />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <StatBox label="Nearby" count={15} />
          <StatBox label="Events" count={13} onClick={() => navigate("/events")} />
          <StatBox label="Activities" count={9} />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {["All", "Founders", "Creatives", "Very Close"].map((f) => (
            <span key={f} className="pill-toggle">{f}</span>
          ))}
        </div>

        {/* Recommended */}
        <h2 className="text-lg font-semibold mb-3">Recommended Profiles</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-10">
          {recommendedProfiles.map((profile) => (
            <article
              key={profile.id}
              className="glass p-4 rounded-2xl text-center flex flex-col items-center gap-2"
            >
              <img
                src={profile.photoURL || "https://via.placeholder.com/100"}
                alt={profile.displayName || "User"}
                className="w-20 h-20 rounded-full object-cover bd"
              />
              <p className="font-medium text-sm truncate">
                {profile.displayName || "Name"}
              </p>
              <p className="text-xs text-ink-muted truncate">
                {profile.role || "Role"}
              </p>

              <div className="flex gap-2 mt-1">
                <button
                  onClick={() => navigate(`/profile/${profile.id}`)}
                  className="btn-soft text-sm px-3 py-1"
                >
                  Approach
                </button>
                <button
                  onClick={() => openOrCreateChat(user.uid, profile.uid || profile.id)}
                  className="text-sm px-3 py-1 rounded-2xl bd"
                >
                  Message
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* CTA */}
        <div className="glass p-6 rounded-2xl text-center mb-6">
          <h3 className="text-lg font-semibold mb-1">Approachable</h3>
          <p className="text-sm text-ink-muted mb-3">Connect with purpose</p>
          <button className="btn-soft" onClick={() => navigate("/connect")}>
            Connect
          </button>
        </div>

        {/* Admin action */}
        {isAdmin && (
          <button
            onClick={() => navigate("/admin-dashboard")}
            className="btn-soft w-full py-3 font-semibold mb-4"
          >
            Verify User Profiles
          </button>
        )}

        <button
          onClick={handleLogout}
          className="w-full text-center text-sm underline text-ink-muted"
        >
          Logout
        </button>
      </main>
    </OmbreBackground>
  );
}

/* --- small subcomponent --- */
function StatBox({ label, count, onClick }) {
  return (
    <button
      onClick={onClick}
      className="glass p-4 rounded-2xl w-full text-center hover:opacity-95"
    >
      <p className="text-xl font-bold">{count}</p>
      <p className="text-sm text-ink-muted">{label}</p>
    </button>
  );
}
