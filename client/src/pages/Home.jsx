import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  ChevronRight,
  Search,
  Users,
  Briefcase,
  Heart,
  Trophy,
  Sun,
  Moon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
// If you use Firebase for auth:
import { signOut } from "firebase/auth";
import { auth } from "../firebase";


/** Brand logo (gradient dot + wordmark) */
function Logo() {
  return (
    <div className="flex items-center gap-2 select-none">
      <span className="h-7 w-7 rounded-full shadow-inner bg-[radial-gradient(circle_at_30%_30%,#6f63c7_0%,#43318e_48%,#b97a45_100%)]" />
      <span className="text-2xl font-extrabold tracking-tight">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#3f3a7e] to-[#b7783e]">PUG</span>
        <span className="text-[#b7783e]">.ai</span>
      </span>
    </div>
  );
}

/** Ombre background driven by CSS variables (light/dark via data-theme) */
function OmbreBackground({ children, center = true }) {
  return (
    <div className="ombre-root">
      <div className={`relative min-h-screen w-full ${center ? "flex items-center justify-center" : ""}`}>
        <div className="relative z-10 w-full">{children}</div>
      </div>
    </div>
  );
}

/** Tiny avatar circle with initials */
function Avatar({ name }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="h-10 w-10 rounded-full bg-surface bd grid place-items-center text-ink font-semibold">
      {initials}
    </div>
  );
}

/** Small placeholder charts for the dashboard cards */
function ScatterPlot() {
  return (
    <div className="relative h-56 w-full rounded-2xl bg-surface bd shadow-sm">
      <svg viewBox="0 0 300 140" className="absolute inset-0 w-full h-full rounded-2xl">
        <rect width="300" height="140" fill="#000" opacity="0.03" />
        {[
          { x: 40, y: 90 },
          { x: 80, y: 80 },
          { x: 120, y: 70 },
          { x: 160, y: 62 },
          { x: 200, y: 50 },
          { x: 240, y: 42 },
        ].map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="6" style={{ fill: "var(--accent)" }} fillOpacity="0.85" />
        ))}
      </svg>
    </div>
  );
}

function LineChartSmall() {
  return (
    <svg viewBox="0 0 300 120" className="w-full h-28">
      <polyline
        fill="none"
        strokeWidth="3"
        points="0,90 40,80 80,85 120,65 160,70 200,55 240,50 300,40"
        style={{ stroke: "var(--chart)" }}
      />
      <polyline
        opacity="0.15"
        points="0,120 0,90 40,80 80,85 120,65 160,70 200,55 240,50 300,40 300,120"
        style={{ fill: "var(--chart)" }}
      />
    </svg>
  );
}

function Bar({ label, value }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm w-32 truncate text-ink">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-black/10 overflow-hidden">
        <div className="h-2 rounded-full" style={{ background: "var(--chart)", opacity: 0.35, width: `${value}%` }} />
      </div>
      <span className="text-sm tabular-nums text-ink">{value}%</span>
    </div>
  );
}

export default function HomePage() {
  console.log("[HomePage] Component rendering");
  const profiles = [
    { name: "Aarav Patel", role: "Full-Stack Engineer", area: "City West · 0.4 mi" },
    { name: "Sophia Nguyen", role: "Data Scientist", area: "South Park · 0.3 mi" },
    { name: "Diego Alvarez", role: "Product Designer", area: "Financial District · 1.2 mi" },
    { name: "Maya Shah", role: "DevOps Engineer", area: "Arts District · 0.9 mi" },
    { name: "Ethan Lee", role: "iOS Developer", area: "Civic Center · 1.0 mi" },
    { name: "Lila Brown", role: "Security Analyst", area: "Bunker Hill · 0.7 mi" },
  ];

  const jobs = [
    { title: "Senior Frontend Engineer", company: "Acme Health", location: "Los Angeles, CA", type: "Hybrid · Full-time" },
    { title: "Data Scientist", company: "Nova Labs", location: "San Francisco, CA", type: "Remote · Full-time" },
    { title: "Product Designer", company: "Horizon", location: "Austin, TX", type: "On-site · Contract" },
    { title: "DevOps Engineer", company: "Cloudly", location: "Remote", type: "Remote · Full-time" },
    { title: "iOS Developer", company: "Skyline", location: "New York, NY", type: "Hybrid · Full-time" },
    { title: "Security Analyst", company: "ShieldCo", location: "Seattle, WA", type: "On-site · Full-time" },
  ];

  const [activeTab, setActiveTab] = useState("Home");
  const navigate = useNavigate();

  // Add lifecycle logging
  useEffect(() => {
    console.log("[HomePage] Component mounted at path:", window.location.pathname);
    return () => {
      console.log("[HomePage] Component unmounting");
    };
  }, []);

  // ...inside HomePage component (near other useState hooks)
const [showPortfolioPrompt, setShowPortfolioPrompt] = useState(false);
const [careerGoal, setCareerGoal] = useState("");

// open the modal
const openPortfolioPrompt = () => setShowPortfolioPrompt(true);
 const goPortfolio = () => {
  const uid = auth?.currentUser?.uid || null;
  try {
    const all = JSON.parse(localStorage.getItem("pug_portfolios") || "[]") || [];
    const mine = uid ? all.filter(r => r?.data?.owner === uid) : [];
    const slug =
      localStorage.getItem(`pug_last_portfolio_slug_${uid}`) ||
      localStorage.getItem("pug_last_portfolio_slug") ||
      (mine[0]?.data?.slug ?? "");
    if (slug) {
      navigate(`/career/portfolio/${slug}`);
      return;
    }
  } catch {}
  // none yet → open creation prompt
  openPortfolioPrompt();
};

const closePortfolioPrompt = () => setShowPortfolioPrompt(false);

// go to wizard with the typed goal
const startPortfolioWizard = () => {
  const goal = careerGoal.trim();
  if (!goal) return;
  closePortfolioPrompt();
  navigate(`/portfolio-agent?goal=${encodeURIComponent(goal)}`);
};

const [search, setSearch] = useState("");

const handleSearch = (e) => {
  e.preventDefault();
  // route wherever your search page lives, or no-op if you only need the UI
  navigate(`/search?q=${encodeURIComponent(search)}`);
};

const handleLogout = async () => {
  try {
    await signOut(auth); // replace with your own logout if not using Firebase
    navigate("/");       // or to your login page
  } catch (err) {
    console.error("Logout failed:", err);
  }
};



  const subOptions = {
    Career: ["All", "Portfolio Agent", "Dashboard", "Open Jobs", "AI Agent"],
    Social: ["All", "Approach", "Maps", "Activities", "Recommendations"],
    Lifestyle: ["All", "Wellness", "AI Health Coach", "Recommendations", "AI Agent"],
    Points: ["All", "Points", "Profile Activity", "Recommendations", "AI Agent"],
  };

  // Simple on-page theme toggle that works with your token CSS
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute("data-theme") || "light"
  );
  useEffect(() => {
    // If ThemeProvider set something in localStorage, respect it on first render
    try {
      const saved = localStorage.getItem("theme");
      if (saved && saved !== theme) {
        setTheme(saved);
        document.documentElement.setAttribute("data-theme", saved);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch {}
  };

  return (
    <OmbreBackground center={false}>
      <div className="min-h-screen relative text-ink">
       
        {/* <header className="sticky top-0 z-40 backdrop-blur-xl bg-transparent border-b bd">
          <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-4">
            <Logo />

            
            <nav className="mx-auto hidden md:flex items-center gap-1 p-1 rounded-full bg-surface bd">
              {[
                { label: "Home", icon: Search },
                { label: "Career", icon: Briefcase },
                { label: "Social", icon: Users },
                { label: "Lifestyle", icon: Heart },
                { label: "Points", icon: Trophy },
              ].map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  onClick={() => setActiveTab(label)}
                  className={
                    "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm hover:bg-[var(--pill-hover)] " +
                    (label === activeTab ? "bg-pill bd shadow-sm" : "text-ink")
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-3">
              <div className="text-xs sm:text-sm text-right leading-4 text-ink">
                <div className="font-medium">Points</div>
                <div className="text-ink-muted">Membership · Status</div>
              </div>
            </div>
          </div>
        </header> */}
        
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-transparent border-b bd">
  <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-4">
    {/* Logo on the left */}
    <Logo />

    {/* Big centered/expanding search */}
    {/* <form onSubmit={handleSearch} className="relative flex-1">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-ink-muted" />
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search"
        placeholder="Search"
        className="w-full h-11 rounded-full bg-surface bd pl-10 pr-4 text-ink placeholder:text-ink-muted
                   outline-none focus:ring-2 ring-[color:var(--accent)]/40"
        type="search"
      />
    </form> */}
    <form onSubmit={handleSearch} className="flex-1">
  <div className="search-shell">
    <Search className="h-5 w-5 mx-3 text-ink-muted shrink-0" />
    <input
      type="search"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      placeholder="Search"
      aria-label="Search"
      className="search-input"
    />
  </div>
</form>




    {/* Nav moved to the right */}
    <nav className="hidden md:flex items-center gap-2 p-1 rounded-full bg-surface bd">
      {[
        { label: "Home", icon: Search },
        { label: "Career", icon: Briefcase },
        { label: "Social", icon: Users },
        { label: "Lifestyle", icon: Heart },
        { label: "Points", icon: Trophy },
      ].map(({ label, icon: Icon }) => (
        <button
          key={label}
          onClick={() => setActiveTab(label)}
          className={
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm hover:bg-[var(--pill-hover)] " +
            (label === activeTab ? "bg-pill bd shadow-sm" : "text-ink")
          }
        >
          <Icon className="h-4 w-4" />
          <span>{label}</span>
        </button>
      ))}
    </nav>

    {/* Logout on far right */}
    <button
      onClick={handleLogout}
      className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface bd text-ink hover:bg-surface-2"
      title="Log out"
    >
      <LogOut className="h-4 w-4" />
      <span className="text-sm">Logout</span>
    </button>
  </div>
</header>


        <main className="mx-auto max-w-6xl px-4 py-6 md:py-10">
          {/* Quick actions below header (Home only) */}
          {activeTab === "Home" && (
            <section className="mb-6">
              <div className="flex flex-wrap gap-2">
                {["Summary", "Recommendations", "Nearby Pros"].map((x) => (
                  <button
                    key={x}
                    className="px-3 py-1.5 rounded-full bg-pill bd hover:bg-[var(--pill-hover)] text-ink text-sm"
                  >
                    {x}
                  </button>
                ))}
              </div>
            </section>
          )}

          {activeTab !== "Home" && (
  <section className="mb-6">
    <div className="flex items-center gap-2 flex-wrap">
      {(subOptions[activeTab] ?? []).map((it) => {
        const isApproach       = activeTab === "Social" && it === "Approach";
        const isPortfolioAgent = activeTab === "Career" && it === "Portfolio Agent";
        const isOpenJobs       = activeTab === "Career" && it === "Open Jobs";
        const isDashboard      = activeTab === "Career" && it === "Dashboard";

        const handleClick =
          isApproach       ? () => navigate("/approach")
        : isPortfolioAgent ? goPortfolio
        : isOpenJobs       ? () => navigate("/career/jobs") // ⬅️ make Open Jobs work
        : isDashboard      ? () => navigate("/career")
        : undefined;

        const clickable = Boolean(handleClick);

        return (
          <button
            key={it}
            type="button"
            onClick={handleClick}
            className={
              "px-3 py-1.5 rounded-full bg-chip bd text-ink text-sm " +
              (clickable ? "hover:bg-[var(--pill-hover)] cursor-pointer"
                         : "cursor-default hover:border-[var(--border)]")
            }
            aria-label={clickable ? `Open ${it}` : undefined}
          >
            {it}
          </button>
        );
      })}
    </div>
  </section>
)}




          {/* Sub-options for active tab (not Home)
          {activeTab !== "Home" && (
  <section className="mb-6">
    <div className="flex items-center gap-2 flex-wrap">
      {subOptions[activeTab].map((it) => {
        const isApproach = activeTab === "Social" && it === "Approach";
        return (
          <button
            key={it}
            type="button"
            onClick={isApproach ? () => navigate("/approach") : undefined}
            className={
              "px-3 py-1.5 rounded-full bg-chip bd text-ink text-sm " +
              (isApproach
                ? "hover:bg-[var(--pill-hover)] cursor-pointer"
                : "cursor-default hover:border-[var(--border)]")
            }
            aria-label={isApproach ? "Open Approach" : undefined}
          >
            {it}
          </button>
        );
      })}
    </div>
  </section>
)} */}

          {/* Hero */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8"
          >
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-sm px-3 py-1 rounded-full bg-pill bd text-ink w-fit">
                <MapPin className="h-4 w-4" style={{ color: "var(--accent)" }} /> City West
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Explore your career and lifestyle dashboard</h1>
              <p className="text-sm md:text-base text-ink max-w-prose">
                Discover nearby professionals, events, and opportunities. Build your network and track progress in your unified dashboard.
              </p>
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 rounded-xl bg-pill text-ink bd shadow-[0_1px_0_rgba(0,0,0,0.04)] hover:bg-[var(--pill-hover)] flex items-center gap-2 text-sm">
                  Open map <ChevronRight className="h-4 w-4" />
                </button>
                <button className="px-4 py-2 rounded-xl bg-surface bd text-ink hover:bg-surface-2 text-sm">
                  View dashboard
                </button>
              </div>
            </div>

            <ScatterPlot />
          </motion.section>

          {/* Dashboard graphs */}
          <section className="mt-10 md:mt-14">
            <h2 className="text-sm font-semibold mb-3 text-ink-muted">Dashboard graphs</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Interview funnel */}
              <div className="rounded-2xl bg-surface bd shadow-sm p-4">
                <div className="font-medium mb-3 text-ink">Interview funnel</div>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {["Viewed", "Applied", "Interview", "Offer"].map((s) => (
                    <div key={s} className="rounded-lg bg-chip bd py-2 text-ink">
                      {s}
                    </div>
                  ))}
                </div>
              </div>
              {/* Top skills gap */}
              <div className="rounded-2xl bg-surface bd shadow-sm p-4">
                <div className="font-medium mb-3 text-ink">Top skills gap (you vs. market)</div>
                <div className="space-y-3">
                  <Bar label="LLMs" value={28} />
                  <Bar label="React 18" value={18} />
                  <Bar label="SQL" value={12} />
                  <Bar label="System Design" value={9} />
                  <Bar label="Kubernetes" value={7} />
                </div>
              </div>
              {/* Response rate */}
              <div className="rounded-2xl bg-surface bd shadow-sm p-4">
                <div className="font-medium mb-3 text-ink">Response rate over time</div>
                <LineChartSmall />
              </div>
            </div>
          </section>

          {/* Recommendations */}
          <section className="mt-10 md:mt-14">
            <h2 className="text-sm font-semibold mb-3 text-ink-muted">Recommendations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Success stories like you */}
              <div className="rounded-2xl bg-surface bd shadow-sm p-4">
                <div className="font-medium mb-3 text-ink">Success stories like you</div>
                <div className="space-y-3">
                  {[
                    { name: "Aarav Mehta", title: "Data Analyst - SF", match: "91% like you", tags: ["LLMs", "Python", "Finance"] },
                    { name: "Camila R.", title: "Product Intern - LA", match: "87% like you", tags: ["A/B testing", "UX", "Wellness"] },
                    { name: "Jayden Park", title: "CS Student - Remote", match: "83% like you", tags: ["Kubernetes", "Go", "DevOps"] },
                  ].map((p) => (
                    <div key={p.name} className="flex items-start gap-3">
                      <div className="h-9 w-9 rounded-full bg-surface bd grid place-items-center text-xs text-ink">Hired</div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <div className="font-medium truncate text-ink">{p.name}</div>
                          <span
                            className="ml-auto text-xs px-2 py-0.5 rounded-full"
                            style={{ background: "var(--match-bg)", color: "var(--match-text)" }}
                          >
                            {p.match}
                          </span>
                        </div>
                        <div className="text-sm text-ink-muted truncate">{p.title}</div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {p.tags.map((t) => (
                            <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-chip bd text-ink">
                              {t}
                            </span>
                          ))}
                        </div>
                        <div className="mt-2 flex gap-2">
                          <button className="px-2.5 py-1 rounded-full text-xs bg-surface bd text-ink">View portfolio</button>
                          <button className="px-2.5 py-1 rounded-full text-xs bg-pill bd text-ink hover:bg-[var(--pill-hover)]">Connect</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top job matches for you */}
              <div className="rounded-2xl bg-surface bd shadow-sm p-4">
                <div className="font-medium mb-3 text-ink">Top job matches for you</div>
                <div className="space-y-3">
                  {jobs.slice(0, 3).map((j, i) => (
                    <div key={j.title + i} className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium truncate text-ink">
                          {j.title} – {j.company}
                        </div>
                        <div className="text-sm text-ink-muted truncate">{j.location}</div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {["Python", "LLMs", "Finance"].map((t) => (
                            <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-chip bd text-ink">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: "var(--match-bg)", color: "var(--match-text)" }}
                        >
                          9{i + 1}% match
                        </span>
                        <button className="px-2.5 py-1 rounded-full text-xs bg-pill bd text-ink hover:bg-[var(--pill-hover)]">Apply</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Recommended jobs (grid) */}
          <section className="mt-12">
            <div className="flex items-end justify-between mb-4">
              <h2 className="text-xl md:text-2xl font-semibold text-ink">Recommended jobs</h2>
              <button className="text-sm text-ink-muted hover:underline">View more</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {jobs.map((j, i) => (
                <motion.article
                  key={j.title + i}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: i * 0.04 }}
                  className="group rounded-2xl bg-surface bd text-ink hover:border-[var(--border)] shadow-sm hover:shadow-md p-4 flex gap-4 items-start"
                >
                  <div className="h-10 w-10 rounded-full bg-surface bd grid place-items-center">
                    <Briefcase className="h-5 w-5" style={{ color: "var(--accent)" }} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium truncate">{j.title}</div>
                    <div className="text-sm text-ink-muted truncate">{j.company}</div>
                    <div className="text-xs text-ink-muted mt-1 truncate">
                      {j.location} · {j.type}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>

          {/* Category quick links */}
          <section className="mt-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { title: "Portfolio Agent", sub: "Dashboard" },
                { title: "Open Jobs", sub: "AI Agent" },
                { title: "Approach", sub: "Maps · Activities · Recs" },
                { title: "Wellness", sub: "AI Health Coach" },
              ].map((c) => (
                <div
                  key={c.title}
                  className="rounded-2xl p-4 bg-chip bd hover:border-[var(--border)] text-ink"
                >
                  <div className="font-medium">{c.title}</div>
                  <div className="text-sm text-ink-muted">{c.sub}</div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
      {showPortfolioPrompt && (
  <div className="fixed inset-0 z-50 grid place-items-center bg-black/40">
    {/* <div className="w-full max-w-lg rounded-2xl bg-surface bd shadow-xl p-5"> */}
    <div className="w-full max-w-lg card p-5">

      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-semibold text-ink">Describe the career you want to pursue</h3>
        <button onClick={closePortfolioPrompt} className="text-ink-muted hover:underline text-sm">Close</button>
      </div>

      <p className="text-sm text-ink-muted mt-1">
        Example: “Front-end engineer in healthcare”, “Full-time painter”, “Tech creator for DevRel”.
      </p>

      <textarea
  rows={4}
  value={careerGoal}
  onChange={(e) => setCareerGoal(e.target.value)}
  className="mt-3 w-full field"
  placeholder="Tell PUG what you want…"
/>



      <div className="mt-4 flex items-center justify-end gap-2">
        <button onClick={closePortfolioPrompt} className="px-3 py-1.5 rounded-xl bg-surface bd text-ink">
          Cancel
        </button>
        <button
          onClick={startPortfolioWizard}
          className="px-4 py-1.5 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)]"
        >
          Continue
        </button>
      </div>
    </div>
  </div>
)}

    </OmbreBackground>
  );
}