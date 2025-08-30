import React, { useState } from "react";
import { Wand2, FileText, Target, Briefcase, CheckCircle2, Clock, Plus, MessageSquare } from "lucide-react";
import OmbreBackground from "../components/OmbreBackground";

export default function PortfolioAgentPreview() {
  const [activeTab, setActiveTab] = useState("Overview");

  const matches = [
    { role: "Senior Frontend Engineer", company: "Acme Health", score: 92, why: ["React 18", "Design systems", "A/B testing"] },
    { role: "Product Engineer", company: "Horizon", score: 88, why: ["Full-stack JS", "UX sense", "Rapid prototyping"] },
    { role: "UI Engineer", company: "Nova Labs", score: 83, why: ["Accessibility", "State management", "Storybook"] },
  ];

  const actions = [
    { label: "Generate 2 case studies from GitHub repo ‘portfolio-app’", eta: "15 min", type: "compose" },
    { label: "Rewrite résumé bullets for ‘Horizon – Product Engineer’", eta: "8 min", type: "rewrite" },
    { label: "Draft tailored cover letter for Acme Health", eta: "6 min", type: "cover" },
  ];

  const gaps = [
    { skill: "System Design (frontend)", plan: "2 mini-design docs + 1 mock review", progress: 35 },
    { skill: "Performance profiling", plan: "Lighthouse + React Profiler on existing project", progress: 20 },
    { skill: "Accessibility (ARIA)", plan: "Fix 5 issues on current site", progress: 60 },
  ];

  return (
    <OmbreBackground center={false} showCornerToggle={false}>
      <main className="mx-auto max-w-6xl px-4 py-8 text-ink">
        {/* Sub-nav */}
        <div className="flex items-center gap-2 mb-6">
          {["Overview", "Composer", "Open Jobs", "Dashboard"].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={
                "px-3 py-1.5 rounded-full text-sm bd " +
                (activeTab === t ? "bg-pill" : "bg-chip hover:bg-[var(--pill-hover)]")
              }
            >
              {t}
            </button>
          ))}
        </div>

        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Portfolio Agent</h1>
          <p className="text-ink-muted text-sm mt-1">
            Your AI partner that turns experience into outcomes—match roles, close gaps, and ship portfolio pieces.
          </p>
        </div>

        {activeTab === "Overview" && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {/* Profile strength */}
            <div className="glass p-5 rounded-2xl md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <Target className="h-5 w-5" />
                <h2 className="font-semibold">Profile snapshot</h2>
              </div>
              <div className="rounded-xl bd p-4 bg-surface">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-ink-muted">Strength</div>
                    <div className="text-2xl font-extrabold">82</div>
                  </div>
                  <div className="text-xs px-2 py-1 rounded-full bg-chip bd">Improving</div>
                </div>
                <ul className="mt-4 space-y-2 text-sm">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Strong: UI Eng, React 18</li>
                  <li className="flex items-center gap-2"><Clock className="h-4 w-4" /> In progress: A11y, Perf, Design Docs</li>
                </ul>
              </div>

              <div className="mt-4 rounded-xl bd p-4 bg-surface">
                <div className="text-sm font-medium mb-2">Gaps & plan</div>
                <ul className="space-y-3">
                  {gaps.map((g) => (
                    <li key={g.skill}>
                      <div className="text-sm">{g.skill}</div>
                      <div className="h-2 bg-black/10 rounded-full overflow-hidden mt-1">
                        <div className="h-2 rounded-full" style={{ width: `${g.progress}%`, background: "var(--chart)", opacity: .35 }} />
                      </div>
                      <div className="text-xs text-ink-muted mt-1">{g.plan}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Matches */}
            <div className="glass p-5 rounded-2xl md:col-span-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  <h2 className="font-semibold">Suggested roles</h2>
                </div>
                <button className="pill-toggle"><Plus className="h-4 w-4" /> Add source</button>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matches.map((m) => (
                  <div key={m.role + m.company} className="rounded-xl bd p-4 bg-surface">
                    <div className="flex items-center justify-between">
                      <div className="font-medium truncate">{m.role}</div>
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--match-bg)", color: "var(--match-text)" }}>
                        {m.score}% match
                      </span>
                    </div>
                    <div className="text-sm text-ink-muted truncate">{m.company}</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.why.map((t) => (
                        <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-chip bd">{t}</span>
                      ))}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button className="px-2.5 py-1 rounded-full text-xs bg-pill bd hover:bg-[var(--pill-hover)]">Tailor résumé</button>
                      <button className="px-2.5 py-1 rounded-full text-xs bg-surface bd">Cover letter</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="glass p-5 rounded-2xl md:col-span-2 order-3 md:order-2">
              <div className="flex items-center gap-2 mb-3">
                <Wand2 className="h-5 w-5" />
                <h2 className="font-semibold">Action queue</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {actions.map((a, idx) => (
                  <div key={idx} className="rounded-xl bd p-4 bg-surface">
                    <div className="text-sm">{a.label}</div>
                    <div className="text-xs text-ink-muted mt-1">ETA {a.eta}</div>
                    <button className="mt-3 btn-soft w-full">Run</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Composer teaser */}
            <div className="glass p-5 rounded-2xl md:col-span-1 order-2 md:order-3">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="h-5 w-5" />
                <h2 className="font-semibold">Composer</h2>
              </div>
              <div className="rounded-xl bd p-4 bg-surface">
                <div className="text-sm">Create a <span className="font-medium">case study</span> from a repo or PR.</div>
                <ul className="mt-2 text-xs text-ink-muted list-disc pl-4 space-y-1">
                  <li>Pull commits & issues → storyline</li>
                  <li>Turn diffs into before/after visuals</li>
                </ul>
                <button className="mt-3 w-full px-3 py-2 rounded-2xl bg-pill bd hover:bg-[var(--pill-hover)] text-sm">Open Composer</button>
              </div>
            </div>

            {/* Chat */}
            <div className="glass p-5 rounded-2xl md:col-span-3">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="h-5 w-5" />
                <h2 className="font-semibold">Ask your agent</h2>
              </div>
              <div className="flex gap-3">
                <input className="flex-1 h-11 px-4 rounded-xl bg-surface bd placeholder:text-ink-muted outline-none"
                       placeholder="e.g., Why is Acme Health a 92% match and how do I raise it to 95%?" />
                <button className="btn-soft h-11 px-4">Ask</button>
              </div>
              <p className="text-xs text-ink-muted mt-2">Tip: try “summarize my biggest gaps for Frontend System Design into a 7-day plan”.</p>
            </div>
          </section>
        )}

        {activeTab !== "Overview" && (
          <div className="glass p-8 rounded-2xl mt-4">
            <p className="text-ink-muted">This is a preview slot for <span className="font-medium">{activeTab}</span>.</p>
          </div>
        )}
      </main>
    </OmbreBackground>
  );
}
