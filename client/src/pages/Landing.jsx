// // src/pages/Landing.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import OmbreBackground from "../components/OmbreBackground";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <OmbreBackground showCornerToggle={false}>
      <div className="w-full max-w-xl mx-auto flex flex-col items-center text-center gap-6 px-4">
        {/* Brand dot with soft, theme-aware glow */}
        <div className="relative mt-10">
          <div
            className="w-24 h-24 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 30% 30%, #8EE0C2 0%, #58B89B 65%, #3AA987 100%)",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 rounded-full blur-2xl"
            style={{
              // uses current theme's --text color for a subtle glow in both modes
              background: "color-mix(in oklab, var(--text) 18%, transparent)",
            }}
          />
        </div>

        {/* Heading & subheading */}
        <div className="space-y-1">
          <h1 className="text-3xl md:text-[32px] font-extrabold text-ink">
            Welcome to PUG.ai
          </h1>
          <p className="text-sm md:text-base text-ink-muted">
            Your AI-powered career & lifestyle copilot
          </p>
        </div>

        {/* Primary CTA */}
        <button
          onClick={() => navigate("/signup")}
          className="btn-soft w-full max-w-md"
        >
          Get Started
        </button>
      </div>
    </OmbreBackground>
  );
}
