// src/pages/SignUpPassword.jsx
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
} from "firebase/auth";
import OmbreBackground from "../components/OmbreBackground";
import BackButton from "../components/BackButton";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { ChevronLeft } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import OmbreBackground from "../components/OmbreBackground";

export default function SignUpPassword() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const initialEmail = state?.email || "";
  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [pwd, setPwd] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!initialEmail) {
      navigate("/signup", { replace: true });
    }
  }, [initialEmail, navigate]);

  const ok = useMemo(
    () => email.trim() && pwd.length >= 8 && pwd === confirm && agree && !loading,
    [email, pwd, confirm, agree, loading]
  );

  const onRegister = async (e) => {
    e.preventDefault();
    if (!ok) return;

    setErr("");
    setNote("");
    setLoading(true);

    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), pwd);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      await sendEmailVerification(cred.user);
      setNote("Verification email sent. Please check your inbox and verify your account.");
      setTimeout(() => navigate("/login"), 2000);
    } catch (e) {
      setErr(e?.message || "Could not create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    
    <OmbreBackground showCornerToggle={false}>
      {/* Back (matches login) */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="fixed left-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-2 bd bg-surface text-ink hover:opacity-90"
      >
        <ChevronLeft size={16} />
        <span className="text-sm">Back</span>
      </button>
      <div className="w-full max-w-lg px-4 text-center text-ink mx-auto">
        <h1 className="text-2xl font-extrabold">Create your account</h1>
        <p className="text-xs text-ink-muted mt-1">
          Enter your details, then we’ll send a verification email.
        </p>

        {/* Same card look & feel as SignUp/Login */}
        <div className="glass-blend p-8 mt-4 text-left space-y-6">
          <form onSubmit={onRegister} className="space-y-6" autoComplete="off">
            {/* Full name */}
            <div>
              <label className="label-ink">Full name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="input-underline"
                autoComplete="name"
              />
            </div>

            {/* Email */}
            <div>
              <label className="label-ink">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="input-underline"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <label className="label-ink">Create a password (min 8 chars)</label>
              <div className="relative">
                <input
                  type={showPwd ? "text" : "password"}
                  value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                  placeholder="••••••••"
                  className="input-underline pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-md text-ink-muted hover:bg-[var(--pill-hover)]/40"
                  aria-label={showPwd ? "Hide password" : "Show password"}
                >
                  {showPwd ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label className="label-ink">Confirm password</label>
              <div className="relative">
                <input
                  type={showConfirmPwd ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="input-underline pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd((v) => !v)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-md text-ink-muted hover:bg-[var(--pill-hover)]/40"
                  aria-label={showConfirmPwd ? "Hide password" : "Show password"}
                >
                  {showConfirmPwd ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Terms */}
            <label className="flex items-start gap-2 text-sm text-ink">
              <input
                type="checkbox"
                className="mt-1 w-4 h-4 accent-[var(--accent)]"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
              />
              <span className="text-ink">
                I agree to the <span className="underline">Terms and Conditions</span>.
              </span>
            </label>

            {err && <p className="text-red-500 text-sm">{err}</p>}
            {note && <p className="text-green-600 text-sm">{note}</p>}

            <button
              type="submit"
              disabled={!ok}
              className="btn-soft"
            >
              {loading ? "Registering…" : "Register"}
            </button>
          </form>
        </div>
      </div>
    </OmbreBackground>
  );
}
