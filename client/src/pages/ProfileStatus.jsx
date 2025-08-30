// src/pages/ProfileStatus.jsx
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { useNavigate } from "react-router-dom";
import OmbreBackground from "../components/OmbreBackground";

export default function ProfileStatus() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // fetch profile status (now wrapped with try/catch and quick exit if signed out)
  useEffect(() => {
    let mounted = true;

    const fetchStatus = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      try {
        const snap = await getDoc(doc(db, "profiles", uid));
        if (!mounted) return;

        if (snap.exists()) {
          const profileStatus = snap.data()?.status || {};
          setStatus(profileStatus);
        } else {
          console.warn("Profile document not found");
          setStatus({});
        }
      } catch (e) {
        console.warn("Failed to read profile status:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchStatus();
    const id = setInterval(fetchStatus, 10_000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  // routing side-effects
  useEffect(() => {
    if (!status) return;
    if (status.approved === true) {
      navigate("/home", { replace: true });
    } else if (status.approved === false && status.underReview === false) {
      navigate("/profile-rejected", { replace: true });
    }
  }, [status, navigate]);

  // don't show a screen when loading or when we're already going to /home
  if (loading || status?.approved === true) return null;

  return (
    <OmbreBackground showCornerToggle={false}>
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-xl text-center">
          <h2 className="text-3xl font-extrabold mb-1 text-ink">PUG.ai</h2>
          <h1 className="text-2xl font-bold mb-4 text-ink">Profile Status</h1>

          {/* Glass card (same shell as auth screens) */}
          <div className="glass p-8 text-left space-y-6 mx-auto">
            {/* Banner */}
            <div className="bg-[var(--surface)] bd rounded-2xl p-4 text-center shadow">
              <h3 className="text-sm font-semibold text-ink mb-1">
                Profile submitted
              </h3>
              <p className="text-sm text-ink-muted">
                Your profile is being reviewed by our team. You’ll get approved
                within 24 hours.
              </p>
            </div>

            {/* Status list */}
            <div className="space-y-4">
              <StatusItem
                label="Account Created"
                active={!!status?.accountCreated}
              />
              <StatusItem
                label="Invite Code Verified"
                active={!!status?.inviteCodeVerified}
                subText="Welcome to the community!"
              />
              <StatusItem
                label="Profile Completed"
                active={!!status?.profileCompleted}
                subText="All information submitted"
              />
              <StatusItem
                label="Under Review"
                active={!!status?.underReview}
                subText="Our team is reviewing your profile"
              />
              <StatusItem
                label="Approved"
                active={!!status?.approved}
                subText="Start connecting with community"
              />
            </div>

            {/* What’s next */}
            <div className="bg-[var(--surface)] bd rounded-2xl p-4 shadow">
              <h4 className="text-sm font-semibold text-ink mb-1">
                What happens next
              </h4>
              <p className="text-sm text-ink-muted">
                We’ll send you a notification once you’re approved. Then you can
                start discovering people who share your energy nearby!
              </p>
            </div>
          </div>
        </div>
      </div>
    </OmbreBackground>
  );
}

/** Small row for each milestone */
function StatusItem({ label, active, subText }) {
  return (
    <div className="flex items-start gap-3">
      <span
        className={[
          "mt-1 h-3 w-3 rounded-full bd",
          active ? "bg-green-500 border-transparent" : "bg-[var(--chip)]",
        ].join(" ")}
      />
      <div>
        <p className={`font-medium ${active ? "text-green-600" : "text-ink"}`}>
          {label}
        </p>
        {subText && <p className="text-sm text-ink-muted">{subText}</p>}
      </div>
    </div>
  );
}
