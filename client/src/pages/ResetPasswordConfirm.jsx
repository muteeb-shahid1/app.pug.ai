import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { verifyPasswordResetCode, confirmPasswordReset } from "firebase/auth";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";

import OmbreBackground from "../components/OmbreBackground";
import { auth } from "../firebase";

export default function ResetPasswordConfirm() {
  const [sp] = useSearchParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState("verifying"); // verifying | ready | done | error
  const [oobCode, setOobCode] = useState("");
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");

  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [show1, setShow1] = useState(false);
  const [show2, setShow2] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const code = sp.get("oobCode");
    if (!code) {
      setErr("Missing reset code.");
      setStatus("error");
      return;
    }
    setOobCode(code);

    verifyPasswordResetCode(auth, code)
      .then((mail) => {
        setEmail(mail);
        setStatus("ready");
      })
      .catch(() => {
        setErr("Invalid or expired reset link.");
        setStatus("error");
      });
  }, [sp]);

  const submitNewPassword = async (e) => {
    e.preventDefault();
    setErr("");

    if (pw1.length < 6) return setErr("Password must be at least 6 characters.");
    if (pw1 !== pw2) return setErr("Passwords do not match.");

    try {
      setSaving(true);
      await confirmPasswordReset(auth, oobCode, pw1);
      setStatus("done");
      setTimeout(() => navigate("/login"), 1200);
    } catch {
      setErr("Could not set your password. The link may be invalid or expired.");
    } finally {
      setSaving(false);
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
        <p className="text-xs text-ink-muted mt-1">Set a New Password</p>

        <div className="glass-blend p-8 mt-4 space-y-6 text-left">
          {status === "verifying" && (
            <p className="text-center text-ink-muted">Checking your link…</p>
          )}

          {status === "error" && (
            <p className="text-center text-red-500 font-medium">
              {err || "Invalid or expired reset link."}
            </p>
          )}

          {status === "ready" && (
            <form onSubmit={submitNewPassword} className="space-y-6">
              <p className="text-sm text-ink-muted text-center">
                Account: <span className="font-medium text-ink">{email}</span>
              </p>

              {/* New password */}
              <div>
                <label className="label-ink">New password</label>
                <div className="relative">
                  <input
                    type={show1 ? "text" : "password"}
                    value={pw1}
                    onChange={(e) => setPw1(e.target.value)}
                    placeholder="••••••••"
                    className="input-underline pr-10"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShow1((s) => !s)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-[var(--pill-hover)]/40 text-ink-muted"
                    aria-label={show1 ? "Hide password" : "Show password"}
                  >
                    {show1 ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label className="label-ink">Confirm new password</label>
                <div className="relative">
                  <input
                    type={show2 ? "text" : "password"}
                    value={pw2}
                    onChange={(e) => setPw2(e.target.value)}
                    placeholder="••••••••"
                    className="input-underline pr-10"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShow2((s) => !s)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-[var(--pill-hover)]/40 text-ink-muted"
                    aria-label={show2 ? "Hide password" : "Show password"}
                  >
                    {show2 ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {err && <p className="text-red-500 text-xs">{err}</p>}

              <button
                type="submit"
                disabled={saving}
                className="btn-soft"
              >
                {saving ? "Updating…" : "Update Password"}
              </button>
            </form>
          )}

          {status === "done" && (
            <p className="text-center text-green-600 font-medium">
              Password updated. Redirecting to login…
            </p>
          )}
        </div>
      </div>
    </OmbreBackground>
  );
}
