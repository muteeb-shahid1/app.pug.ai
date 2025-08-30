
// components/OmbreBackground.jsx
import { useEffect, useState } from "react";

export default function OmbreBackground({
  children,
  center = true,
  showCornerToggle = true,
}) {
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute("data-theme") || "light"
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      const initial = saved || theme || "light";
      setTheme(initial);
      document.documentElement.setAttribute("data-theme", initial);
    } catch {}
  }, []); // run once

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch {}
  };

  return (
    <div className="ombre-root">
      {showCornerToggle && (
        <button
          onClick={toggle}
          className="fixed right-4 top-4 pill-toggle"
          aria-label="Toggle theme"
        >
          <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
        </button>
      )}
      <div className={`relative min-h-screen w-full ${center ? "flex items-center justify-center" : ""}`}>
        {children}
      </div>
    </div>
  );
}



