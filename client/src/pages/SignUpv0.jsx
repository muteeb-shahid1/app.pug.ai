import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../firebase";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
} from "firebase/auth";
import OmbreBackground from "../components/OmbreBackground";
import { signInWithGoogle, handleGoogleRedirectResult } from "../auth/googleSignIn";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export default function SignUp() {
  const navigate = useNavigate();

  const [step, setStep] = useState("email"); // "email" | "details"
  const [form, setForm] = useState({ name: "", email: "", password: "", agree: false });
  const [error, setError] = useState("");
  const [showTerms, setShowTerms] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    handleGoogleRedirectResult(
      () => (window.location.href = "/"),
      (e) => setError(e.message || "Google sign-in failed.")
    );
  }, []);

  const emailIsValid = useMemo(() => emailRegex.test(form.email), [form.email]);

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };

  const handleContinueEmail = (e) => {
    e.preventDefault();
    if (!emailIsValid) return;
    setError("");
    setStep("details");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.agree) {
      setError("terms");
      return;
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
      if (form.name) await updateProfile(cred.user, { displayName: form.name });
      await sendEmailVerification(cred.user);
      setShowNote(true);
      setTimeout(() => navigate("/login"), 2200);
    } catch (err) {
      setError(err.message);
    }
  };

  const onGoogle = () =>
    signInWithGoogle(
      () => (window.location.href = "/"),
      (e) => setError(e.message || "Google sign-in failed.")
    );

  return (
    <OmbreBackground>
      <div className="w-full max-w-md mx-auto text-center">
        <h1 className="text-3xl font-extrabold text-black">Welcome to PUG.ai</h1>
        <p className="text-sm text-black/60 mb-2">Please sign in or sign up below.</p>

        {/* Glass card */}
        <div
          className="mt-3 p-6 rounded-2xl text-left"
          style={{
            background: "linear-gradient(180deg, rgba(255,255,255,0.65), rgba(255,255,255,0.52))",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            border: "1px solid rgba(255,255,255,0.75)",
            boxShadow:
              "0 26px 80px rgba(120, 85, 50, 0.18), inset 0 -1px 0 rgba(255,255,255,0.6)",
          }}
        >
          {/* Top row: label + pill button */}
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-black/80">Email</label>

            {/* <-- pill button as requested */}
            <button
  type="button"
  onClick={() => navigate("/signup/phone")}
  className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full border border-white bg-white/70 hover:bg-white/85 shadow-[inset_0_-1px_0_rgba(0,0,0,0.05)] transition-all"
>
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path
      d="M17.5 13.5c-1.1 0-2 .9-2 2v1a1 1 0 01-1.16.99c-4.33-.68-7.75-4.1-8.43-8.43A1 1 0 017 8.9h1c1.1 0 2-.9 2-2V4.5c0-1.1-.9-2-2-2H6.5C5.12 2.5 4 3.62 4 5c0 8.28 6.72 15 15 15 1.38 0 2.5-1.12 2.5-2.5V17.5c0-1.1-.9-2-2-2h-2z"
      fill="currentColor"
      opacity=".75"
    />
  </svg>
  Use Phone Number
</button>
          </div>

          {/* EMAIL FIRST STEP */}
          {step === "email" && (
            <form onSubmit={handleContinueEmail}>
              <input
                type="email"
                name="email"
                placeholder="you@email.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                className="w-full bg-white/55 text-black border border-white px-4 py-3 rounded-lg placeholder-black/40"
              />

              <button
                type="submit"
                disabled={!emailIsValid}
                className={`w-full mt-4 rounded-full py-3 font-semibold border border-white transition-colors ${
                  emailIsValid
                    ? "bg-white/60 text-black hover:bg-white/80"
                    : "bg-white/40 text-black/40 cursor-not-allowed"
                }`}
              >
                Continue with Email
              </button>

              <div className="flex items-center gap-2 my-4">
                <div className="flex-1 h-px bg-black/10" />
                <span className="text-xs text-black/50">or</span>
                <div className="flex-1 h-px bg-black/10" />
              </div>

              <button
                type="button"
                onClick={onGoogle}
                className="w-full bg-white/60 text-black font-semibold py-3 rounded-full text-center border border-white transition-colors hover:bg-white/80 flex items-center justify-center gap-3"
              >
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  alt="Google"
                  className="w-5 h-5"
                />
                Sign up with Google
              </button>

              {error && <p className="text-red-500 text-sm mt-3">{error}</p>}

              <p className="text-xs text-black/60 mt-4 text-center">
                Already have an account?{" "}
                <Link to="/login" className="underline hover:opacity-80">
                  Log in
                </Link>
              </p>
            </form>
          )}

          {/* DETAILS STEP (expands below) */}
          {step === "details" && (
            <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-4">
              <input
                type="text"
                name="name"
                placeholder="Full name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                className="w-full bg-white/55 text-black border border-white px-4 py-3 rounded-lg placeholder-black/40"
              />
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  className="w-full bg-white/55 text-black border border-white px-4 py-3 rounded-lg placeholder-black/40 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-black/70"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>

              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  name="agree"
                  checked={form.agree}
                  onChange={handleChange}
                  className="mt-1 w-4 h-4 accent-black"
                />
                <span className="text-sm text-black/80">
                  I agree to the{" "}
                  <button type="button" className="underline" onClick={() => setShowTerms(true)}>
                    Terms and Conditions
                  </button>
                </span>
              </label>

              {error === "terms" ? (
                <p className="text-red-500 text-sm">Please agree to the Terms and Conditions.</p>
              ) : (
                error && <p className="text-red-500 text-sm">{error}</p>
              )}

              <button
                type="submit"
                className="w-full bg-white/60 text-black font-semibold py-3 rounded-full text-center border border-white transition-colors hover:bg-white/80"
              >
                Join the Vibe
              </button>
            </form>
          )}
        </div>

        {showNote && (
          <div className="mt-3 p-3 rounded bg-green-100 text-green-800 font-semibold">
            Verification email sent. Please verify, then log in.
          </div>
        )}
      </div>

      {/* Terms modal (unchanged) */}
      {showTerms && (
        <div className="fixed inset-0 bg-black/70 grid place-items-center z-50">
          <div
            className="max-w-md w-full rounded-xl shadow-xl p-6 relative"
            style={{
              background: "rgba(255, 255, 255, 0.9)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255,255,255,0.7)",
            }}
          >
            <button
              className="absolute top-3 right-4 text-gray-700 text-xl font-bold"
              onClick={() => setShowTerms(false)}
            >
              ✕
            </button>
            <h2 className="text-xl font-bold mb-4 text-gray-800">Terms and Conditions</h2>
            <div className="h-[250px] overflow-y-auto pr-1 text-sm text-gray-700 space-y-3">
              <p>1. You must be at least 18 years old to use this service.</p>
              <p>2. Be respectful; harassment or abuse will not be tolerated.</p>
              <p>3. Don’t share sensitive personal information.</p>
              <p>4. We may suspend accounts that violate these terms.</p>
              <p>5. Provided as-is without warranties.</p>
              <p>6. By signing up, you agree to receive account emails.</p>
              <p>7. Terms may be updated occasionally.</p>
            </div>
          </div>
        </div>
      )}
    </OmbreBackground>
  );
}