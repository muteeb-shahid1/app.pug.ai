// src/components/PortfolioV2.jsx
import React, { useMemo } from "react";

/** Small helpers */
const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "U";

const parseSkills = (csv = "") =>
  csv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 20);

const safePhoto = (photoUrl, name) => {
  if (typeof photoUrl === "string" && /^https?:\/\//i.test(photoUrl)) return photoUrl;
  // Generate a nice fallback avatar so img src is never empty
  const initials = encodeURIComponent(getInitials(name));
  return `https://ui-avatars.com/api/?name=${initials}&background=6f63c7&color=fff&bold=true&size=256`;
};

/**
 * Hero + summary + skills + small profile card.
 * Uses your design tokens (bg-surface, bg-chip, bd, etc).
 */
export default function PortfolioV2({ data = {}, avatarUrl = "", email = "" }) {
  const name = data.name || "Unnamed";
  const role = data.role || "";
  const company = data.company || "";
  const location = (data.location || "").trim(); // ← exactly as user entered
  const summary = data.summary || "";
  const skills = useMemo(() => parseSkills(data.skills || ""), [data.skills]);

  // Ensure we always pass a non-empty src to <img>
  const photo = safePhoto(avatarUrl || data.photoUrl || "", name);

  return (
    <section className="rounded-2xl bg-surface bd overflow-hidden">
      {/* HERO */}
      <div className="relative h-[260px] md:h-[320px]">
        {/* background: subtle dotted grid on a dark gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.06)_0,rgba(255,255,255,0.03)_1px,transparent_2px)] [background-size:22px_22px] bg-[linear-gradient(180deg,#17162a_0%,#252347_100%)]" />
        <div className="absolute inset-0 bg-black/25" />

        {/* center content */}
        <div className="relative z-10 h-full w-full grid place-items-center px-4">
          <div className="flex flex-col items-center gap-3">
            <div className="h-28 w-28 md:h-32 md:w-32 rounded-full ring-2 ring-white/40 overflow-hidden shadow-lg bg-black/10">
              <img src={photo} alt={`${name} avatar`} className="h-full w-full object-cover" loading="lazy" />
            </div>
            <h1 className="text-2xl md:text-[28px] font-extrabold tracking-tight text-white drop-shadow">
              {name}
            </h1>
            {role && <div className="text-white/90 text-[13px] -mt-1">{role}</div>}
            <div className="mt-2 h-6 w-6 rounded-full border border-white/40 text-white/80 grid place-items-center text-xs">
              ⌵
            </div>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div className="p-4 md:p-5">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-4 md:gap-6">
          {/* LEFT: headline, summary, skills */}
          <div className="space-y-3">
            {(role || company || location) && (
              <div className="text-ink">
                {role && <div className="font-semibold">{role}</div>}
                {(company || location) && (
                  <div className="text-ink-muted text-sm">
                    {company && <span>{company}</span>}
                    {company && location && <span> · </span>}
                    {location && <span>{location}</span>}
                  </div>
                )}
              </div>
            )}

            {summary && <p className="text-ink text-[15px] leading-6">{summary}</p>}

            {!!skills.length && (
              <div>
                <div className="text-xs font-medium text-ink-muted mb-2">Skills</div>
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span key={s} className="text-xs px-2.5 py-1 rounded-full bg-chip bd text-ink">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: small profile card */}
          <aside className="rounded-2xl bg-chip bd p-4">
            <div className="text-sm font-semibold text-ink">Profile</div>
            <dl className="mt-3 grid grid-cols-3 gap-y-2 text-xs">
              <dt className="text-ink-muted">Name</dt>
              <dd className="col-span-2 text-ink truncate">{name}</dd>

              {company && (
                <>
                  <dt className="text-ink-muted">Company</dt>
                  <dd className="col-span-2 text-ink truncate">{company}</dd>
                </>
              )}

              {location && (
                <>
                  <dt className="text-ink-muted">Location</dt>
                  <dd className="col-span-2 text-ink truncate">{location}</dd>
                </>
              )}

              {email && (
                <>
                  <dt className="text-ink-muted">Email</dt>
                  <dd className="col-span-2 text-ink truncate">{email}</dd>
                </>
              )}
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
