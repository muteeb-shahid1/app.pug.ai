// // src/pages/AuthAction.jsx
// import { useEffect, useState } from "react";
// import { useSearchParams, useNavigate } from "react-router-dom";
// import {
//   applyActionCode,
//   checkActionCode,
//   confirmPasswordReset,
//   verifyPasswordResetCode,
// } from "firebase/auth";
// import { auth } from "../firebase";

// export default function AuthAction() {
//   const [sp] = useSearchParams();
//   const navigate = useNavigate();
//   const mode = sp.get("mode");     // 'verifyEmail' | 'resetPassword' | 'recoverEmail'
//   const oobCode = sp.get("oobCode");

//   const [status, setStatus] = useState("working"); // 'working' | 'ok' | 'error'
//   const [msg, setMsg] = useState("");
//   const [newPwd, setNewPwd] = useState("");

//   useEffect(() => {
//     if (!mode || !oobCode) {
//       setStatus("error");
//       setMsg("Invalid link.");
//       return;
//     }

//     (async () => {
//       try {
//         if (mode === "verifyEmail") {
//           await applyActionCode(auth, oobCode);
//           setStatus("ok");
//           setMsg("Email verified! You can log in now.");
//         } else if (mode === "recoverEmail") {
//           // Undo the email change
//           const info = await checkActionCode(auth, oobCode);
//           await applyActionCode(auth, oobCode);
//           setStatus("ok");
//           setMsg(`Email restored to ${info.data.email}.`);
//         } 
//         // For resetPassword we’ll render a form below after verifying the code
//         else if (mode === "resetPassword") {
//           await verifyPasswordResetCode(auth, oobCode);
//           setStatus("ok");
//           setMsg("Enter a new password.");
//         } else {
//           throw new Error("Unsupported action.");
//         }
//       } catch (e) {
//         setStatus("error");
//         setMsg(e.message || "Link invalid or expired.");
//       }
//     })();
//   }, [mode, oobCode]);

//   const onReset = async (e) => {
//     e.preventDefault();
//     try {
//       await confirmPasswordReset(auth, oobCode, newPwd);
//       setMsg("Password updated! You can log in now.");
//     } catch (e) {
//       setMsg(e.message || "Failed to reset password.");
//     }
//   };

//   if (mode === "resetPassword" && status !== "error") {
//     return (
//       <div className="min-h-screen grid place-items-center">
//         <form onSubmit={onReset} className="glass p-6 space-y-4">
//           <div>{msg}</div>
//           <input
//             type="password"
//             value={newPwd}
//             onChange={(e) => setNewPwd(e.target.value)}
//             placeholder="New password"
//             className="border p-2 rounded w-full"
//           />
//           <button className="rounded bg-black text-white px-4 py-2">Update</button>
//         </form>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen grid place-items-center">
//       <div className="glass p-6">
//         {status === "working" ? "Working..." : msg}
//       </div>
//     </div>
//   );
// }


// src/pages/AuthAction.jsx
import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { applyActionCode, checkActionCode } from "firebase/auth";
import { auth } from "../firebase";
import OmbreBackground from "../components/OmbreBackground";

export default function AuthAction() {
  const [sp] = useSearchParams();
  const navigate = useNavigate();

  const mode = sp.get("mode");        // 'verifyEmail' | 'resetPassword' | 'recoverEmail'
  const oobCode = sp.get("oobCode");
  const [msg, setMsg] = useState("Working…");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!mode || !oobCode) {
      setErr("Invalid or missing link parameters.");
      return;
    }

    (async () => {
      try {
        if (mode === "resetPassword") {
          // Let your dedicated page handle verification + UI
          navigate(`/reset/confirm${window.location.search}`, { replace: true });
          return;
        }

        if (mode === "verifyEmail") {
          await applyActionCode(auth, oobCode);
          setMsg("Email verified! Redirecting to login…");
          setTimeout(() => navigate("/login", { replace: true }), 1200);
          return;
        }

        if (mode === "recoverEmail") {
          const info = await checkActionCode(auth, oobCode);
          await applyActionCode(auth, oobCode);
          setMsg(`Email restored to ${info.data.email}. Redirecting to login…`);
          setTimeout(() => navigate("/login", { replace: true }), 1500);
          return;
        }

        throw new Error("Unsupported action.");
      } catch (e) {
        setErr(e?.message || "Link invalid or expired.");
      }
    })();
  }, [mode, oobCode, navigate]);

  return (
    <OmbreBackground showCornerToggle={false}>
      <div className="w-full max-w-lg px-4 text-center mx-auto">
        <h1 className="text-2xl font-extrabold text-black">PUG.ai</h1>
        <p className="text-xs text-black/60 mt-1">Auth Action</p>

        <div className="glass p-8 mt-4">
          {err ? (
            <p className="text-red-600 font-medium">{err}</p>
          ) : (
            <p className="text-black/80">{msg}</p>
          )}
        </div>
      </div>
    </OmbreBackground>
  );
}
