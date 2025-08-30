// src/pages/PortfolioPublic.jsx
import React, { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";

function OmbreBackground({ children }) {
  return (
    <div className="ombre-root">
      <div className="min-h-screen w-full">
        <div className="relative z-10 w-full">{children}</div>
      </div>
    </div>
  );
}

export default function PortfolioPublic() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const data = useMemo(() => {
    try {
      const arr = JSON.parse(localStorage.getItem("pug_portfolios") || "[]");
      return (arr || []).find((x) => x?.data?.slug === slug);
    } catch { return null; }
  }, [slug]);

  if (!data) {
    return (
      <OmbreBackground>
        <div className="mx-auto max-w-3xl px-4 py-10">
          <div className="rounded-2xl bg-surface bd p-6">
            <div className="text-ink font-semibold">Portfolio not found</div>
            <button onClick={() => navigate("/")} className="mt-3 text-sm text-ink-muted hover:underline">Go home</button>
          </div>
        </div>
      </OmbreBackground>
    );
  }

  const { type, data: f, goal } = data;
  const chips = (f.skills || f.platforms || f.medium || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <OmbreBackground>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="rounded-2xl bg-surface bd shadow-sm p-6">
          <div className="text-xs px-2 py-1 rounded-full bg-pill bd w-fit text-ink">{type} Portfolio</div>
          <h1 className="mt-3 text-2xl font-bold text-ink">{f.name || "Unnamed"}</h1>
          <p className="text-ink-muted mt-1">{goal}</p>

          {!!f.role && <div className="mt-3 text-ink font-medium">{f.role}</div>}
          {!!f.summary && <p className="mt-2 text-ink">{f.summary}</p>}

          {chips.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {chips.map((c) => (
                <span key={c} className="text-xs px-2 py-0.5 rounded-full bg-chip bd text-ink">{c}</span>
              ))}
            </div>
          )}

          {!!f.links && (
            <div className="mt-4">
              <div className="text-sm text-ink-muted mb-1">Links</div>
              <div className="text-ink break-words">{f.links}</div>
            </div>
          )}

          {type === "Creator" && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {!!f.followers && (
                <div className="rounded-xl bg-chip bd p-3">
                  <div className="text-sm text-ink-muted">Followers</div>
                  <div className="text-ink font-medium">{f.followers}</div>
                </div>
              )}
              {!!f.platforms && (
                <div className="rounded-xl bg-chip bd p-3">
                  <div className="text-sm text-ink-muted">Platforms</div>
                  <div className="text-ink font-medium">{f.platforms}</div>
                </div>
              )}
            </div>
          )}

          {type === "Artist" && !!f.gallery && (
            <div className="mt-4 rounded-xl bg-chip bd p-3">
              <div className="text-sm text-ink-muted">Gallery</div>
              <div className="text-ink break-words">{f.gallery}</div>
            </div>
          )}
        </div>
      </div>
    </OmbreBackground>
  );
}
