// // src/pages/SignUpPhone.jsx
// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import OmbreBackground from "../components/OmbreBackground";
// import { auth } from "../firebase";
// import { PhoneAuthProvider, signInWithCredential } from "firebase/auth";
// import BackButton from "../components/BackButton";
// import { getAdditionalUserInfo } from "firebase/auth";

// export default function SignUpPhone() {
//   const navigate = useNavigate();
//   const [otp, setOtp] = useState("");
//   const [err, setErr] = useState("");
//   const [fullPhone, setFullPhone] = useState("");

//   useEffect(() => {
//     const vId = sessionStorage.getItem("verificationId");
//     const phone = sessionStorage.getItem("fullPhone");
//     if (!vId || !phone) {
//       // nothing to verify → back to signup
//       navigate("/signup", { replace: true });
//     } else {
//       setFullPhone(phone);
//     }
//   }, [navigate]);

//   const handleVerify = async (e) => {
//     e.preventDefault();
//     setErr("");
//     const verificationId = sessionStorage.getItem("verificationId");
//     if (!verificationId) {
//       navigate("/signup", { replace: true });
//       return;
//     }
//     try {
//       const cred = PhoneAuthProvider.credential(verificationId, otp);
//       await signInWithCredential(auth, cred);
//       // Phone user is signed in (or created)
//       navigate("/create-profile", { replace: true });
//     } catch (error) {
//       setErr("Invalid code. Please try again.");
//     }
//   };

//   return (
//     <OmbreBackground  showCornerToggle={false}>
//       <BackButton />
//       <div className="w-full max-w-md mx-auto flex flex-col items-center text-center gap-3 px-4">
//         <h1 className="text-3xl font-extrabold text-black">Verify your phone</h1>
//         <p className="text-sm text-black/60 mb-1">
//           Enter the 6-digit code we sent to <span className="font-semibold">{fullPhone}</span>.
//         </p>

//         <div
//           className="w-full p-6 rounded-2xl"
//           style={{
//             background: "rgba(255, 255, 255, 0.6)",
//             backdropFilter: "blur(10px)",
//             WebkitBackdropFilter: "blur(10px)",
//             border: "1px solid rgba(255,255,255,0.7)",
//             boxShadow: "0 20px 60px rgba(0,0,0,0.08)",
//           }}
//         >
//           <form onSubmit={handleVerify}>
//             <input
//               type="text"
//               inputMode="numeric"
//               maxLength={6}
//               placeholder="123456"
//               value={otp}
//               onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
//               className="mt-2 w-full bg-transparent text-black border border-white px-4 py-3 rounded-lg placeholder-black/40 backdrop-blur-md tracking-widest text-center"
//             />

//             <button
//               type="submit"
//               disabled={otp.length !== 6}
//               className={`w-full mt-4 rounded-full py-3 font-semibold border border-white transition-colors
//                 ${otp.length !== 6
//                   ? "bg-white/30 text-black/40 cursor-not-allowed"
//                   : "bg-white/80 text-black hover:bg-white hover:shadow-md"}`}
//             >
//               Verify Code
//             </button>

//             {err && <p className="text-red-500 text-sm mt-3">{err}</p>}

//             <button
//               type="button"
//               onClick={() => navigate("/signup", { replace: true })}
//               className="mt-3 text-xs underline"
//             >
//               Change phone number
//             </button>
//           </form>
//         </div>
//       </div>
//     </OmbreBackground>
//   );
// }


// src/pages/SignUpPhone.jsx
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import OmbreBackground from "../components/OmbreBackground";
import BackButton from "../components/BackButton";

import { auth } from "../firebase";
import {
  PhoneAuthProvider,
  signInWithCredential,
  getAdditionalUserInfo,
} from "firebase/auth";

import { postAuthRedirect } from "../auth/postAuthRedirect";

export default function SignUpPhone() {
  const navigate = useNavigate();
  const location = useLocation();
  const intent = location.state?.intent === "login" ? "login" : "signup";

  const [otp, setOtp] = useState("");
  const [err, setErr] = useState("");
  const [fullPhone, setFullPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const vId = sessionStorage.getItem("verificationId");
    const phone = sessionStorage.getItem("fullPhone");
    if (!vId || !phone) {
      // Nothing to verify → go back to the appropriate entry page
      navigate(intent === "login" ? "/login" : "/signup", { replace: true });
    } else {
      setFullPhone(phone);
    }
  }, [navigate, intent]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 6 || submitting) return;

    setErr("");
    setSubmitting(true);
    const verificationId = sessionStorage.getItem("verificationId");
    if (!verificationId) {
      navigate(intent === "login" ? "/login" : "/signup", { replace: true });
      return;
    }

    try {
      const credential = PhoneAuthProvider.credential(verificationId, otp);
      const result = await signInWithCredential(auth, credential);
      const info = getAdditionalUserInfo(result);

      // Clear session storage once used
      try {
        sessionStorage.removeItem("verificationId");
        sessionStorage.removeItem("fullPhone");
      } catch {}

      if (intent === "login") {
        await postAuthRedirect(navigate, result.user.uid);
        return;
      }

      // Sign-up: if brand-new user, take them to profile setup; else normal redirect
      if (info?.isNewUser) {
        navigate("/create-profile", { replace: true });
      } else {
        await postAuthRedirect(navigate, result.user.uid);
      }
    } catch (error) {
      setErr("Invalid code. Please try again.");
      setSubmitting(false);
    }
  };

  const goChangeNumber = () => {
    navigate(intent === "login" ? "/login" : "/signup", { replace: true });
  };

  // ...
return (
  <OmbreBackground showCornerToggle={false}>
    <BackButton />

    <div className="w-full max-w-md mx-auto flex flex-col items-center text-center gap-3 px-4">
      <h1 className="text-3xl font-extrabold text-ink">Verify your phone</h1>
      <p className="text-sm text-ink-muted">
        Enter the 6-digit code we sent to <span className="font-semibold">{fullPhone}</span>.
      </p>

      {/* was: className="card p-6 w-full mt-1" */}
      <div className="otp-card p-6 w-full mt-1">
        <form onSubmit={handleVerify} className="space-y-3">
          {/* was: className="field w-full h-12 text-center tracking-widest" */}
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            className="otp-input"
            autoFocus
            aria-label="6 digit verification code"
          />

          {/* was: className="btn-soft w-full" */}
          <button
            type="submit"
            disabled={otp.length !== 6 || submitting}
            className="btn-accent"
          >
            {submitting ? "Verifying…" : "Verify Code"}
          </button>

          {err && <p className="text-red-500 text-sm">{err}</p>}

          <button type="button" onClick={goChangeNumber} className="text-xs underline mt-1">
            Change phone number
          </button>
        </form>
      </div>
    </div>
  </OmbreBackground>
);

}
