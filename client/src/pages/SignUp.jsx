import { useMemo, useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Phone, Mail, ChevronLeft } from "lucide-react";

import OmbreBackground from "../components/OmbreBackground";
import { RecaptchaVerifier, signInWithPhoneNumber, getAdditionalUserInfo } from "firebase/auth";
import { auth } from "../firebase";
import { postAuthRedirect } from "../auth/postAuthRedirect";
import { signInWithGoogle } from "../auth/googleSignIn";
import ThemeToggle from "../components/ThemeToggle";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export default function SignUp() {
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("email");
  const [email, setEmail] = useState("");

  const [countryCode, setCountryCode] = useState("+1");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [err, setErr] = useState("");

  const emailValid = useMemo(() => emailRegex.test(email), [email]);
  const fullPhone = useMemo(() => `${countryCode}${phone.replace(/\D/g, "")}`, [countryCode, phone]);
  const phoneValid = /^\+\d{10,15}$/.test(fullPhone);

  const ensureRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", { size: "invisible" });
    }
    return window.recaptchaVerifier;
  };

  const onContinue = async () => {
    setErr("");
    if (mode === "email") {
      if (!emailValid) return;
      navigate("/signup/password", { state: { email } });
      return;
    }
    if (!phoneValid || loading) return;
    setLoading(true);
    try {
      const appVerifier = ensureRecaptcha();
      const confirmation = await signInWithPhoneNumber(auth, fullPhone, appVerifier);
      sessionStorage.setItem("verificationId", confirmation.verificationId);
      sessionStorage.setItem("fullPhone", fullPhone);
      navigate("/signup/phone");
    } catch (error) {
      setErr(error?.message || "Could not start phone verification.");
      try { window.recaptchaVerifier?.clear(); window.recaptchaVerifier = null; } catch {}
    } finally { setLoading(false); }
  };

  const onGoogle = async () => {
    if (googleLoading) return;
    setErr("");
    setGoogleLoading(true);
    try {
      await signInWithGoogle(
        async (user, result) => {
          const info = getAdditionalUserInfo(result);
          if (info?.isNewUser) {
            navigate("/create-profile", { replace: true });
            setGoogleLoading(false);
            return;
          }
          await postAuthRedirect(navigate, user.uid);
          setGoogleLoading(false);
        },
        (e) => { setErr(e?.message || "Google sign-up failed."); setGoogleLoading(false); },
        "signup"
      );
    } catch (e) {
      setErr(e?.message || "Google sign-up failed.");
      setGoogleLoading(false);
    }
  };

  useEffect(() => {
    try {
      const msg = sessionStorage.getItem("authError");
      if (msg) { setErr(msg); sessionStorage.removeItem("authError"); }
    } catch {}
  }, [location]);

  return (
    // <OmbreBackground>
    <OmbreBackground showCornerToggle={false}>
      {/* Back (matches login) */}
      <button
        onClick={() => navigate(-1)}
        className="fixed left-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-2 bd bg-surface text-ink hover:opacity-90"
      >
        <ChevronLeft size={16} /> <span className="text-sm">Back</span>
      </button>
      {/* Theme toggle (top-right) */}
    <div className="fixed right-4 top-4 z-50">
      <ThemeToggle />
    </div>

      <div className="w-full max-w-lg px-4 text-center text-ink mx-auto">
        <h1 className="text-2xl font-extrabold">Welcome to PUG.ai</h1>
        <p className="text-xs text-ink-muted mt-1">Please sign in or sign up below.</p>

        <div className="glass-blend p-8 mt-4 space-y-6 text-left">
          {/* Label + toggle */}
          <div className="flex items-center justify-between">
            <label className="label-ink">{mode === "email" ? "Email" : "Phone"}</label>
            <button
              type="button"
              onClick={() => setMode((m) => (m === "email" ? "phone" : "email"))}
              className="pill-toggle"
              title={mode === "email" ? "Use Phone Number" : "Use Email"}
              disabled={googleLoading}
            >
              {mode === "email" ? <Phone className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
              <span>{mode === "email" ? "Use Phone Number" : "Use Email"}</span>
            </button>
          </div>

          {/* Inputs */}
          {mode === "email" ? (
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              className="input-underline"
              type="email"
              autoComplete="email"
              disabled={googleLoading}
            />
          ) : (
            <div className="flex gap-3">
              <input
                type="text"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="input-underline w-24"
                disabled={googleLoading}
              />
              <input
                type="tel"
                inputMode="tel"
                placeholder="(555) 123-4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-underline flex-1"
                disabled={googleLoading}
              />
            </div>
          )}

          <div id="recaptcha-container" className="mt-1" />

          {/* Primary CTA */}
          <button
            type="button"
            disabled={
              googleLoading || (mode === "email" ? !emailValid || loading : !phoneValid || loading)
            }
            onClick={onContinue}
            className="btn-soft"
          >
            {loading ? (mode === "email" ? "Continuing…" : "Sending code…")
                     : `Continue with ${mode === "email" ? "Email" : "Phone"}`}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="h-px bg-[var(--divider)] flex-1 rounded-full" />
            <span className="text-xs text-ink-muted">or</span>
            <div className="h-px bg-[var(--divider)] flex-1 rounded-full" />
          </div>

          {/* Google */}
          <button
            type="button"
            onClick={onGoogle}
            disabled={googleLoading}
            className="btn-soft flex items-center justify-center gap-3"
          >
            {googleLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-[var(--border)] border-t-ink rounded-full animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  alt="Google"
                  className="w-5 h-5"
                />
                Sign up with Google
              </>
            )}
          </button>

          {err && <p className="text-red-500 text-xs">{err}</p>}

          <div className="text-center text-xs text-ink-muted">
            Already have an account?{" "}
            <Link to="/login" className="underline">Log in</Link>
          </div>
        </div>
      </div>
    </OmbreBackground>
  );
}
