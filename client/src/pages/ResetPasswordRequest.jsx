import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

import OmbreBackground from "../components/OmbreBackground";
import { auth } from "../firebase";

export default function ResetPasswordRequest() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault();
    if (!email.trim() || loading) return;

    setMsg("");
    setErr("");
    setLoading(true);
    try {
      const actionCodeSettings = {
        // TODO: replace with your production domain when ready
        url: "https://approach-b6057.web.app/reset/confirm",
        handleCodeInApp: true,
      };
      await sendPasswordResetEmail(auth, email.trim(), actionCodeSettings);
      setMsg("Password reset email sent! Check your inbox.");
    } catch (error) {
      setErr(
        error?.code === "auth/user-not-found" ? "No account found with this email."
        : error?.code === "auth/invalid-email" ? "Invalid email address."
        : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <OmbreBackground showCornerToggle={false}>
      {/* Back (matches SignUp/Login) */}
      <button
        onClick={() => navigate(-1)}
        className="fixed left-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-2 bd bg-surface text-ink hover:opacity-90"
      >
        <ChevronLeft size={16} />
        <span className="text-sm">Back</span>
      </button>

      <div className="w-full max-w-lg px-4 text-center text-ink mx-auto">
        <h1 className="text-2xl font-extrabold">PUG.ai</h1>
        <p className="text-xs text-ink-muted mt-1">Reset Password</p>

        {/* Same card style as SignUp/Login */}
        <div className="glass-blend p-8 mt-4 space-y-6 text-left">
          <form onSubmit={handleReset} className="space-y-6">
            <div>
              <label className="label-ink">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                autoComplete="email"
                className="input-underline"
              />
            </div>

            {msg && <p className="text-green-600 text-sm">{msg}</p>}
            {err && <p className="text-red-500 text-sm">{err}</p>}

            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="btn-soft"
            >
              {loading ? "Sending…" : "Send Reset Link"}
            </button>

            <p className="text-center text-xs">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="underline text-ink-muted hover:opacity-90"
              >
                Back to Login
              </button>
            </p>
          </form>
        </div>
      </div>
    </OmbreBackground>
  );
}
