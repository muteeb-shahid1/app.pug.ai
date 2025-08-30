import { useEffect,useMemo, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { ChevronLeft, Phone, Mail  } from "lucide-react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

import OmbreBackground from "../components/OmbreBackground";
import { auth } from "../firebase";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { signInWithGoogle } from "../auth/googleSignIn";
import { postAuthRedirect } from "../auth/postAuthRedirect";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("email");
  const [countryCode, setCountryCode] = useState("+1");
  const [phone, setPhone] = useState("");
  const fullPhone = useMemo(() => `${countryCode}${phone.replace(/\D/g, "")}`, [countryCode, phone]);
  const phoneValid = /^\+\d{10,15}$/.test(fullPhone);
  const [smsLoading, setSmsLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [err, setErr] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const canSubmit = email.trim() && password.length >= 6 && !emailLoading && !googleLoading;

  // Prevent navigating to signup page from triggering auth redirects
  const navigateToSignup = () => {
    // Using direct window.location instead of navigate to bypass auth listeners
    window.location.href = "/signup";
  };

  // Add auth state listener to detect successful sign-ins
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        // Clear any pending Google intent
        try {
          sessionStorage.removeItem("googleIntent");
        } catch {}
        
        // Redirect to appropriate page
        postAuthRedirect(navigate, user.uid);
      }
    });
    
    return () => unsubscribe();
  }, [navigate]);

  const ensureRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", { size: "invisible" });
    }
    return window.recaptchaVerifier;
  };
  const onPhoneContinue = async () => {
    setErr("");
    if (!phoneValid || smsLoading || googleLoading) return;
    setSmsLoading(true);
    try {
      const appVerifier = ensureRecaptcha();
      const confirmation = await signInWithPhoneNumber(auth, fullPhone, appVerifier);
      sessionStorage.setItem("verificationId", confirmation.verificationId);
      sessionStorage.setItem("fullPhone", fullPhone);
      // Reuse your existing OTP screen
      navigate("/signup/phone", { state: { intent: "login" } });
    } catch (error) {
      setErr(error?.message || "Could not start phone verification.");
      try { window.recaptchaVerifier?.clear(); window.recaptchaVerifier = null; } catch {}
    } finally { setSmsLoading(false); }
  };

  const onEmailLogin = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setErr("");
    setEmailLoading(true);
    try {
      const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!user.emailVerified) {
        setErr("Please verify your email before logging in.");
        setEmailLoading(false);
        return;
      }
      await postAuthRedirect(navigate, user.uid);
    } catch (error) {
      setErr(
        error?.code === "auth/invalid-credential"
          ? "Invalid email or password."
          : error?.code === "auth/too-many-requests"
          ? "Too many failed attempts. Please try again later."
          : error?.code === "auth/user-disabled"
          ? "This account has been disabled."
          : error?.code === "auth/user-not-found"
          ? "No account found with this email."
          : "Could not sign in. Please try again."
      );
      setEmailLoading(false);
    }
  };

  const onGoogle = async () => {
    if (googleLoading) return;
    setErr("");
    setGoogleLoading(true);
    try {
      await signInWithGoogle(
        async (user) => { 
          await postAuthRedirect(navigate, user.uid); 
          setGoogleLoading(false); 
        },
        (error) => { 
          setErr(error?.message || "Google sign-in failed."); 
          setGoogleLoading(false); 
        },
        "login"
      );
    } catch (e) {
      setErr(e?.message || "Google sign-in failed."); 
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
    <OmbreBackground showCornerToggle={false}>
      <button
        onClick={() => navigate(-1)}
        aria-label="Back"
        disabled={emailLoading || googleLoading}
        className="fixed left-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-2 bd bg-surface text-ink hover:opacity-90
                   disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="text-sm">Back</span>
      </button>

      <div className="w-full max-w-lg px-4 text-center text-ink mx-auto">
        <h1 className="text-2xl font-extrabold">PUG.ai</h1>
        <p className="text-xs text-ink-muted mt-1">Welcome back</p>

        <div className="glass-blend p-8 mt-4 space-y-6 text-left">

  {/* Label + toggle (same as SignUp) */}
  <div className="flex items-center justify-between">
    <label className="label-ink">{mode === "email" ? "Email" : "Phone"}</label>
    <button
      type="button"
      onClick={() => setMode((m) => (m === "email" ? "phone" : "email"))}
      className="pill-toggle"
      title={mode === "email" ? "Use Phone Number" : "Use Email"}
      disabled={emailLoading || googleLoading || smsLoading}
    >
      {mode === "email" ? <Phone className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
      <span>{mode === "email" ? "Use Phone Number" : "Use Email"}</span>
    </button>
  </div>

  {/* Email mode */}
  {mode === "email" ? (
    <form onSubmit={onEmailLogin} autoComplete="off" className="space-y-5">
      <input type="text" name="prevent_autofill_username" autoComplete="username" className="hidden" />
      <input type="password" name="prevent_autofill_password" autoComplete="new-password" className="hidden" />

      <div>
        <label className="label-ink mb-1">Email</label>
        <input
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          autoComplete="off"
          disabled={emailLoading || googleLoading}
          className="input-underline disabled:opacity-50"
        />
      </div>

      <div>
        <label className="label-ink mb-1">Password</label>
        <div className="relative">
          <input
            type={showPwd ? "text" : "password"}
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
            disabled={emailLoading || googleLoading}
            className="input-underline pr-10 disabled:opacity-50"
          />
          <button
            type="button"
            onClick={() => setShowPwd((v) => !v)}
            disabled={emailLoading || googleLoading}
            className="absolute inset-y-0 right-0 flex items-center text-ink-muted disabled:opacity-50"
          >
            {showPwd ? <FaEyeSlash /> : <FaEye />}
          </button>

          {err && <p className="text-red-500 text-sm">{err}</p>}


        </div>
      </div>

      <button type="submit" disabled={!canSubmit} className="btn-soft flex items-center justify-center gap-2">
        {emailLoading ? (
          <>
            <div className="w-4 h-4 border-2 border-[var(--border)] border-t-ink rounded-full animate-spin"></div>
            <span>Signing in...</span>
          </>
        ) : ("Log In")}
      </button>
    </form>
  ) : (
    /* Phone mode */
    <div className="space-y-5">
      <div className="flex gap-3">
        <input
          type="text"
          value={countryCode}
          onChange={(e) => setCountryCode(e.target.value)}
          className="input-underline w-24"
          disabled={googleLoading || smsLoading}
        />
        <input
          type="tel"
          inputMode="tel"
          placeholder="(555) 123-4567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="input-underline flex-1"
          disabled={googleLoading || smsLoading}
        />
      </div>

      <div id="recaptcha-container" className="mt-1" />

      <button
        type="button"
        onClick={onPhoneContinue}
        disabled={!phoneValid || smsLoading || googleLoading}
        className="btn-soft"
      >
        {smsLoading ? "Sending code…" : "Continue with Phone"}
      </button>
    </div>
  )}

  {/* Forgot password (email mode only) */}
  {mode === "email" && (
    <p className="text-xs text-ink-muted text-center mt-2">
      <button
        type="button"
        onClick={() => navigate("/reset")}
        disabled={emailLoading || googleLoading}
        className="underline hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Forgot password?
      </button>
    </p>
  )}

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
    disabled={googleLoading || emailLoading || smsLoading}
    className="btn-soft flex items-center justify-center gap-3"
  >
    {googleLoading ? (
      <>
        <div className="w-5 h-5 border-2 border-[var(--border)] border-t-ink rounded-full animate-spin"></div>
        <span>Signing in...</span>
      </>
    ) : (
      <>
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
        Continue with Google
      </>
    )}
  </button>

  {err && <p className="text-red-500 text-sm">{err}</p>}

  <p className="text-center text-xs text-ink-muted">
    Not registered yet?{" "}
    <Link to="/signup" className="underline">Register</Link>
  </p>
</div>

      </div>
    </OmbreBackground>
  );
}
