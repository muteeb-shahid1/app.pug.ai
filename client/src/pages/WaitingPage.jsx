


// // src/pages/WaitingPage.jsx
// import { useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { auth, db } from "../firebase";
// import { doc, onSnapshot } from "firebase/firestore";

// const WaitingPage = () => {
//   const navigate = useNavigate();

//   useEffect(() => {
//     const user = auth.currentUser;
//     if (!user) {
//       navigate("/login", { replace: true });
//       return;
//     }

//     // Realtime listener — no setInterval needed
//     const unsub = onSnapshot(doc(db, "profiles", user.uid), (snap) => {
//       if (!snap.exists()) return;
//       const approved = snap.data()?.status?.approved === true;
//       if (approved) {
//         // show welcome screen; that page will auto-redirect to /home in 3s
//         navigate("/welcome", { replace: true });
//       }
//     });

//     return () => unsub();
//   }, [navigate]);

//   return (
//     <div className="min-h-screen bg-black text-white flex items-center justify-center">
//       <div className="max-w-lg bg-[#0a0a23] p-6 rounded-lg text-center shadow-xl">
//         <div className="bg-black p-4 rounded-lg mb-6 text-white font-semibold">
//           Profile submitted
//           <p className="mt-2 text-sm font-normal text-gray-300">
//             Your profile is being reviewed by our team. You’ll get approved within 24 hours.
//           </p>
//         </div>

//         <div className="text-left space-y-3">
//           <Step label="Account Created" />
//           <Step label="Invite Code Verified" description="Welcome to the community!" />
//           <Step label="Profile Completed" description="All information submitted" />
//           <Step label="Under Review" description="Our team is reviewing your profile" />
//           <Step label="Approved" description="Start connecting with community" />
//         </div>

//         <div className="bg-black p-4 mt-6 rounded-lg">
//           <p className="font-bold text-white">What happens next</p>
//           <p className="text-gray-300 text-sm mt-1">
//             We’ll send you a notification once you’re approved. Then you can start discovering people who share your energy nearby!
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// const Step = ({ label, description }) => (
//   <div>
//     <p className="font-semibold text-white">{label}</p>
//     {description && <p className="text-gray-400 text-sm">{description}</p>}
//   </div>
// );

// export default WaitingPage;


// src/pages/WaitingPage.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, onSnapshot } from "firebase/firestore";
import OmbreBackground from "../components/OmbreBackground";

export default function WaitingPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }

    // Realtime listener — no polling needed
    const unsub = onSnapshot(doc(db, "profiles", user.uid), (snap) => {
      if (!snap.exists()) return;
      const approved = snap.data()?.status?.approved === true;
      if (approved) {
        // Show welcome screen; that page will auto-redirect to /home in ~3s
        navigate("/welcome", { replace: true });
      }
    });

    return () => unsub();
  }, [navigate]);

  return (
    // Use Ombre background + its single corner theme toggle
    <OmbreBackground  showCornerToggle={false}>
      <div className="w-full max-w-lg px-4 mx-auto text-ink">
        <div className="text-center mb-4">
          <h2 className="text-2xl font-extrabold">PUG.ai</h2>
          <p className="text-xs text-ink-muted">
            Thanks! We’re reviewing your profile.
          </p>
        </div>

        <div className="glass p-6 rounded-2xl space-y-6">
          {/* Banner */}
          <div className="bg-surface bd p-4 rounded-xl text-center">
            <p className="font-semibold">Profile submitted</p>
            <p className="mt-2 text-sm text-ink-muted">
              Your profile is being reviewed by our team. You’ll get approved
              within 24 hours.
            </p>
          </div>

          {/* Steps */}
          <div className="space-y-4">
            <Step label="Account Created" />
            <Step
              label="Invite Code Verified"
              description="Welcome to the community!"
            />
            <Step
              label="Profile Completed"
              description="All information submitted"
            />
            <Step
              label="Under Review"
              description="Our team is reviewing your profile"
            />
            <Step
              label="Approved"
              description="Start connecting with community"
            />
          </div>

          {/* Next info */}
          <div className="bg-surface bd p-4 rounded-xl">
            <p className="font-semibold">What happens next</p>
            <p className="text-sm text-ink-muted mt-1">
              We’ll notify you as soon as you’re approved. Then you can start
              discovering people who share your energy nearby!
            </p>
          </div>
        </div>
      </div>
    </OmbreBackground>
  );
}

function Step({ label, description }) {
  return (
    <div>
      <p className="font-medium">{label}</p>
      {description && <p className="text-sm text-ink-muted">{description}</p>}
    </div>
  );
}
