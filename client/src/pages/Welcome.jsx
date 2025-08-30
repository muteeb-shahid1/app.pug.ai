// src/pages/Welcome.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import OmbreBackground from "../components/OmbreBackground";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { ADMIN_UID } from "../config/admin";

export default function Welcome() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [photoURL, setPhotoURL] = useState("");

  useEffect(() => {
    console.log("[Welcome] Component mounted");
    const user = auth.currentUser;
    if (!user) {
      console.log("[Welcome] No user, redirecting to /login");
      navigate("/login", { replace: true });
      return;
    }

    console.log(`[Welcome] User authenticated: ${user.uid}`);
    let cancelled = false;

    (async () => {
      try {
        const snap = await getDoc(doc(db, "profiles", user.uid));
        const data = snap.exists() ? snap.data() : {};
        if (!cancelled) {
          setName(data.displayName || user.displayName || "");
          setPhotoURL(
            data.photoURL ||
              user.photoURL ||
              "https://via.placeholder.com/160?text=%20"
          );
        }
      } catch (err) {
        console.error("[Welcome] Error fetching profile:", err);
        if (!cancelled) {
          setName(user.displayName || "");
          setPhotoURL(user.photoURL || "https://via.placeholder.com/160?text=%20");
        }
      }
    })();

    // const t = setTimeout(() => navigate("/home", { replace: true }), 3000);
    // 👇 send admins to the admin dashboard, everyone else to home
    const dest = user.uid === ADMIN_UID ? "/admin" : "/home";
    console.log(`[Welcome] Setting up redirect timer to: ${dest}`);
    const t = setTimeout(() => {
      console.log(`[Welcome] Redirecting to: ${dest}`);
      navigate(dest, { replace: true });
    }, 3000);
    
    return () => {
      console.log("[Welcome] Component unmounting, clearing timeout");
      cancelled = true;
      clearTimeout(t);
    };
  }, [navigate]);

  const firstName = (name || "there").split(" ")[0];

  return (
    <OmbreBackground  showCornerToggle={false}>
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-xl text-center text-ink">
          <img
            src={photoURL}
            alt="Profile"
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover mx-auto
                       ring-2 ring-[var(--border)] shadow-lg bg-[var(--chip)]"
          />
          <h1 className="mt-6 text-2xl sm:text-3xl font-extrabold">
            We&apos;re glad to have you, {firstName}!
          </h1>

          <p className="mt-6 text-xs text-ink-muted">
            Redirecting to your home…
          </p>
        </div>
      </div>
    </OmbreBackground>
  );
}
