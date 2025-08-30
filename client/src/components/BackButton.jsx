// src/components/BackButton.jsx
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

export default function BackButton({ fallback = "/" }) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => {
        if (window.history.length > 1) {
          navigate(-1);
        } else {
          navigate(fallback);
        }
      }}
      className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-2
                 bg-white/10 backdrop-blur-2xl border border-white/20 text-black hover:bg-white/20"
      aria-label="Back"
    >
      <ChevronLeft className="h-4 w-4" />
      <span className="text-sm">Back</span>
    </button>
  );
}
