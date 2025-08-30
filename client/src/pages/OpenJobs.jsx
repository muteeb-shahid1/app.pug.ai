// import React, { useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import {
//   Search, Briefcase, Users, Heart, Trophy, LogOut,
//   MapPin, Filter, Star, StarOff, ExternalLink, Building2, Clock, DollarSign
// } from "lucide-react";
// import { signOut } from "firebase/auth";
// import { auth } from "../firebase";

// /* ---------- small shared bits (inline for drop-in) ---------- */
// function Logo() {
//   return (
//     <div className="flex items-center gap-2 select-none">
//       <span className="h-7 w-7 rounded-full shadow-inner bg-[radial-gradient(circle_at_30%_30%,#6f63c7_0%,#43318e_48%,#b97a45_100%)]" />
//       <span className="text-2xl font-extrabold tracking-tight">
//         <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#3f3a7e] to-[#b7783e]">PUG</span>
//         <span className="text-[#b7783e]">.ai</span>
//       </span>
//     </div>
//   );
// }
// function OmbreBackground({ children }) {
//   return (
//     <div className="ombre-root">
//       <div className="min-h-screen w-full relative">
//         <div className="relative z-10 w-full">{children}</div>
//       </div>
//     </div>
//   );
// }

// /* ---------- mock jobs ---------- */
// const JOBS = [
//   {
//     id: "acme-fe-1",
//     title: "Senior Frontend Engineer",
//     company: "Acme Health",
//     location: "San Francisco, CA",
//     work: "Hybrid",
//     type: "Full-time",
//     salary: "$160k–$190k",
//     postedDays: 2,
//     skills: ["React", "TypeScript", "GraphQL", "Design Systems"],
//     url: "https://example.com/jobs/acme-fe-1",
//   },
//   {
//     id: "nova-ds-1",
//     title: "Data Scientist",
//     company: "Nova Labs",
//     location: "Remote (US)",
//     work: "Remote",
//     type: "Full-time",
//     salary: "$140k–$170k",
//     postedDays: 5,
//     skills: ["Python", "SQL", "LLMs", "Airflow"],
//     url: "https://example.com/jobs/nova-ds-1",
//   },
//   {
//     id: "horizon-pd-1",
//     title: "Product Designer",
//     company: "Horizon",
//     location: "Austin, TX",
//     work: "On-site",
//     type: "Contract",
//     salary: "$70–$95/hr",
//     postedDays: 1,
//     skills: ["Figma", "UX", "Prototyping"],
//     url: "https://example.com/jobs/horizon-pd-1",
//   },
//   {
//     id: "cloudly-devops-1",
//     title: "DevOps Engineer",
//     company: "Cloudly",
//     location: "Remote",
//     work: "Remote",
//     type: "Full-time",
//     salary: "$150k–$180k",
//     postedDays: 7,
//     skills: ["AWS", "Kubernetes", "Terraform", "CI/CD"],
//     url: "https://example.com/jobs/cloudly-devops-1",
//   },
//   {
//     id: "skyline-ios-1",
//     title: "iOS Developer",
//     company: "Skyline",
//     location: "New York, NY",
//     work: "Hybrid",
//     type: "Full-time",
//     salary: "$150k–$175k",
//     postedDays: 3,
//     skills: ["Swift", "UIKit", "Combine"],
//     url: "https://example.com/jobs/skyline-ios-1",
//   },
// ];

// /* ---------- helpers ---------- */
// const typeOptions = ["All Types", "Full-time", "Contract"];
// const workOptions = ["All Work", "Remote", "Hybrid", "On-site"];

// function useSavedJobs() {
//   const key = "pug_saved_jobs";
//   const [saved, setSaved] = useState(() => {
//     try {
//       return new Set(JSON.parse(localStorage.getItem(key) || "[]"));
//     } catch { return new Set(); }
//   });
//   useEffect(() => {
//     try { localStorage.setItem(key, JSON.stringify([...saved])); } catch {}
//   }, [saved]);
//   const toggle = (id) => setSaved((prev) => {
//     const next = new Set(prev);
//     if (next.has(id)) next.delete(id); else next.add(id);
//     return next;
//   });
//   return { saved, toggle };
// }

// export default function OpenJobs() {
//   const navigate = useNavigate();

//   // header/search/nav
//   const [search, setSearch] = useState("");
//   const [activeTab, setActiveTab] = useState("Career");
//   const handleSearch = (e) => {
//     e.preventDefault();
//     // no-op route, we filter inline below
//   };
//   const handleLogout = async () => {
//     try { await signOut(auth); navigate("/"); } catch (e) { console.error(e); }
//   };

//   // filters
//   const [type, setType] = useState("All Types");
//   const [work, setWork] = useState("All Work");
//   const [showFilters, setShowFilters] = useState(false);

//   const { saved, toggle } = useSavedJobs();

//   const filtered = useMemo(() => {
//     const q = search.toLowerCase().trim();
//     return JOBS.filter(j => {
//       const matchesQuery =
//         !q ||
//         j.title.toLowerCase().includes(q) ||
//         j.company.toLowerCase().includes(q) ||
//         j.location.toLowerCase().includes(q) ||
//         j.skills.some(s => s.toLowerCase().includes(q));

//       const matchesType = type === "All Types" || j.type === type;
//       const matchesWork = work === "All Work" || j.work === work;
//       return matchesQuery && matchesType && matchesWork;
//     }).sort((a, b) => a.postedDays - b.postedDays); // newest first
//   }, [search, type, work]);

//   return (
//     <OmbreBackground>
//       {/* ==== MAIN HEADER ==== */}
//       <header className="sticky top-0 z-40 backdrop-blur-xl bg-transparent border-b bd">
//         <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-4">
//           <Logo />
//           <form onSubmit={handleSearch} className="flex-1">
//             <div className="search-shell">
//               <Search className="h-5 w-5 mx-3 text-ink-muted shrink-0" />
//               <input
//                 type="search"
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 placeholder="Search roles, companies, skills, locations…"
//                 aria-label="Search"
//                 className="search-input"
//               />
//             </div>
//           </form>
//           <nav className="hidden md:flex items-center gap-2 p-1 rounded-full bg-surface bd">
//             {[
//               { label: "Home", icon: Search, to: "/" },
//               { label: "Career", icon: Briefcase, to: "/career" },
//               { label: "Social", icon: Users, to: "/social" },
//               { label: "Lifestyle", icon: Heart, to: "/lifestyle" },
//               { label: "Points", icon: Trophy, to: "/points" },
//             ].map(({ label, icon: Icon, to }) => (
//               <button
//                 key={label}
//                 onClick={() => { setActiveTab(label); navigate(to); }}
//                 className={
//                   "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm hover:bg-[var(--pill-hover)] " +
//                   (label === "Career" ? "bg-pill bd shadow-sm" : "text-ink")
//                 }
//               >
//                 <Icon className="h-4 w-4" />
//                 <span>{label}</span>
//               </button>
//             ))}
//           </nav>
//           <button
//             onClick={handleLogout}
//             className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface bd text-ink hover:bg-surface-2"
//             title="Log out"
//           >
//             <LogOut className="h-4 w-4" />
//             <span className="text-sm">Logout</span>
//           </button>
//         </div>
//       </header>

//       {/* ==== SUB-ROW (Career options) ==== */}
//       <div className="mx-auto max-w-6xl px-4 py-3">
//         <div className="flex flex-wrap items-center gap-2">
//           {["All", "Portfolio Agent", "Dashboard", "Open Jobs", "AI Agent"].map((it) => (
//             <button
//               key={it}
//               onClick={() => {
//                 if (it === "Portfolio Agent") navigate("/portfolio-agent");
//                 if (it === "Dashboard") navigate("/career");
//                 if (it === "Open Jobs") return; // already here
//               }}
//               className={
//                 "px-3 py-1.5 rounded-full text-sm bd " +
//                 (it === "Open Jobs" ? "bg-pill text-ink" : "bg-chip text-ink hover:bg-[var(--pill-hover)]")
//               }
//             >
//               {it}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* ==== CONTENT ==== */}
//       <main className="mx-auto max-w-6xl px-4 pb-12">
//         <div className="flex items-center justify-between mt-2">
//           <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-ink">Open Jobs</h1>
//           <button
//             className="px-3 py-1.5 rounded-xl bg-surface bd text-ink flex items-center gap-2"
//             onClick={() => setShowFilters((v) => !v)}
//           >
//             <Filter className="h-4 w-4" /> Filters
//           </button>
//         </div>

//         {/* Filters panel */}
//         {showFilters && (
//           <motion.div
//             initial={{ opacity: 0, y: -4 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="mt-4 rounded-2xl bg-chip bd p-4"
//           >
//             <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//               <div>
//                 <div className="text-xs text-ink-muted mb-1">Employment Type</div>
//                 <div className="flex flex-wrap gap-2">
//                   {typeOptions.map((opt) => (
//                     <button
//                       key={opt}
//                       onClick={() => setType(opt)}
//                       className={
//                         "px-3 py-1.5 rounded-full text-sm bd " +
//                         (type === opt ? "bg-pill text-ink" : "bg-surface text-ink")
//                       }
//                     >
//                       {opt}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//               <div>
//                 <div className="text-xs text-ink-muted mb-1">Work Mode</div>
//                 <div className="flex flex-wrap gap-2">
//                   {workOptions.map((opt) => (
//                     <button
//                       key={opt}
//                       onClick={() => setWork(opt)}
//                       className={
//                         "px-3 py-1.5 rounded-full text-sm bd " +
//                         (work === opt ? "bg-pill text-ink" : "bg-surface text-ink")
//                       }
//                     >
//                       {opt}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//               <div>
//                 <div className="text-xs text-ink-muted mb-1">Quick</div>
//                 <div className="flex flex-wrap gap-2">
//                   <button
//                     className="px-3 py-1.5 rounded-full text-sm bd bg-surface text-ink"
//                     onClick={() => { setType("All Types"); setWork("All Work"); setSearch(""); }}
//                   >
//                     Clear
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </motion.div>
//         )}

//         {/* Jobs list */}
//         <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
//           {filtered.map((job, i) => (
//             <motion.article
//               key={job.id}
//               initial={{ opacity: 0, y: 8 }}
//               whileInView={{ opacity: 1, y: 0 }}
//               viewport={{ once: true }}
//               transition={{ duration: 0.25, delay: i * 0.03 }}
//               className="rounded-2xl bg-surface bd text-ink shadow-sm hover:shadow-md p-4"
//             >
//               {/* Header row */}
//               <div className="flex items-start justify-between gap-3">
//                 <div className="flex items-start gap-3 min-w-0">
//                   <div className="h-10 w-10 rounded-lg bg-chip bd grid place-items-center shrink-0">
//                     <Briefcase className="h-5 w-5" />
//                   </div>
//                   <div className="min-w-0">
//                     <div className="font-medium truncate">{job.title}</div>
//                     <div className="text-sm text-ink-muted flex items-center gap-2 truncate">
//                       <Building2 className="h-4 w-4" />
//                       <span className="truncate">{job.company}</span>
//                     </div>
//                   </div>
//                 </div>
//                 <button
//                   onClick={() => toggle(job.id)}
//                   className="px-2.5 py-1 rounded-full text-xs bg-chip bd text-ink shrink-0"
//                   title={saved.has(job.id) ? "Unsave" : "Save"}
//                 >
//                   {saved.has(job.id) ? <Star className="h-4 w-4 fill-current" /> : <StarOff className="h-4 w-4" />}
//                 </button>
//               </div>

//               {/* Meta */}
//               <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
//                 <span className="inline-flex items-center gap-1.5">
//                   <MapPin className="h-4 w-4" /> {job.location}
//                 </span>
//                 <span className="inline-flex items-center gap-1.5">
//                   <Clock className="h-4 w-4" /> {job.work} · {job.type}
//                 </span>
//                 <span className="inline-flex items-center gap-1.5">
//                   <DollarSign className="h-4 w-4" /> {job.salary}
//                 </span>
//                 <span className="text-ink-muted ml-auto text-xs">{job.postedDays}d ago</span>
//               </div>

//               {/* Skills */}
//               <div className="mt-3 flex flex-wrap gap-1.5">
//                 {job.skills.map((s) => (
//                   <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-chip bd text-ink">{s}</span>
//                 ))}
//               </div>

//               {/* Actions */}
//               <div className="mt-4 flex items-center justify-end gap-2">
//                 <a
//                   href={job.url}
//                   target="_blank"
//                   rel="noreferrer"
//                   className="px-3 py-1.5 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)] inline-flex items-center gap-2"
//                 >
//                   Apply <ExternalLink className="h-4 w-4" />
//                 </a>
//               </div>
//             </motion.article>
//           ))}
//         </div>

//         {/* Empty state */}
//         {filtered.length === 0 && (
//           <div className="mt-10 text-center text-ink-muted">No jobs match your filters yet.</div>
//         )}
//       </main>
//     </OmbreBackground>
//   );
// }


// src/pages/OpenJobs.jsx
import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, MapPin, Briefcase, Building2, DollarSign,
  Heart, Bookmark, Share2, SlidersHorizontal, Sparkles,
  ChevronDown, X, Link as LinkIcon, LogOut
} from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

/* ---------- Shared shell to match the rest of the app ---------- */
function OmbreBackground({ children, center = false }) {
  return (
    <div className="ombre-root">
      <div className={`relative min-h-screen w-full ${center ? "flex items-center justify-center" : ""}`}>
        <div className="relative z-10 w-full">{children}</div>
      </div>
    </div>
  );
}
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

/* ---------- Demo data (ASCII only) ---------- */
const JOBS = [
  { id: "1", title: "Product Manager, GenAI Experiences", company: "PUG.ai", logo: "PG", location: "Los Angeles, CA (Hybrid)", salary: "$135k - $165k", salaryMin: 135, salaryMax: 165, exp: "3-5", type: "Full-time", equity: true, visa: true, onsiteDays: 2, postedDays: 2, industry: "AI", tags: ["GenAI", "PM", "LLMs", "React 18"], posted: "2d", hot: true, description: "Own GenAI features end-to-end. Partner with design and eng to ship delightful experiences. You care about metrics and craft." },
  { id: "2", title: "Data Scientist, LLM Evaluation", company: "CloudCraft", logo: "CC", location: "Remote (US)", salary: "$150k - $185k", salaryMin: 150, salaryMax: 185, exp: "5-7", type: "Full-time", equity: false, visa: false, onsiteDays: 0, postedDays: 7, industry: "Cloud", tags: ["Python", "RAG", "Eval", "Prompting"], posted: "1w", hot: false, description: "Design robust evals for LLM features and partner with product to define success criteria." },
  { id: "3", title: "Frontend Engineer, Design Systems", company: "Approach.vc", logo: "AV", location: "Irvine, CA (On-site)", salary: "$120k - $155k", salaryMin: 120, salaryMax: 155, exp: "3-5", type: "Full-time", equity: true, visa: false, onsiteDays: 5, postedDays: 4, industry: "Consumer", tags: ["TypeScript", "React", "Tailwind", "DX"], posted: "4d", hot: true, description: "Build and maintain a modern design system. You ship pixel-perfect, accessible components." },
  { id: "4", title: "Growth and Community PM", company: "Series Labs", logo: "SL", location: "Remote (Global)", salary: "$90k - $125k + equity", salaryMin: 90, salaryMax: 125, exp: "2-4", type: "Contract", equity: true, visa: false, onsiteDays: 0, postedDays: 3, industry: "Growth", tags: ["Growth", "Community", "Content", "Analytics"], posted: "3d", hot: false, description: "Grow and engage the creator community with programs, content, and analytics." },
  { id: "5", title: "ML Engineer, Personalization", company: "Cluely", logo: "CL", location: "SF Bay Area (Hybrid)", salary: "$170k - $210k", salaryMin: 170, salaryMax: 210, exp: "5-8", type: "Full-time", equity: true, visa: true, onsiteDays: 3, postedDays: 5, industry: "AI", tags: ["RecSys", "Embeddings", "Kubernetes", "Rust"], posted: "5d", hot: false, description: "Own ranking and recommendations for a consumer product at scale." },
];
const QUICK_TAGS = ["Remote", "Hybrid", "Internship", "Entry-level", "GenAI", "Product", "Design", "Data"];

const cn = (...xs) => xs.filter(Boolean).join(" ");
function useDebounced(value, delay = 250) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), delay); return () => clearTimeout(t); }, [value, delay]);
  return v;
}

/* ---------- Small ring UI using theme accent ---------- */
function MatchRing({ value = 78 }) {
  const pct = Math.max(0, Math.min(100, value));
  const style = { background: `conic-gradient(var(--accent) ${pct * 3.6}deg, rgba(0,0,0,.08) ${pct * 3.6}deg)` };
  return (
    <div className="relative h-28 w-28 p-1 rounded-full bg-chip bd">
      <div className="absolute inset-0 rounded-full" style={style} />
      <div className="relative grid place-items-center h-full w-full rounded-full bg-surface bd">
        <div className="text-2xl font-semibold text-ink">{pct}%</div>
        <div className="text-xs -mt-1 text-ink-muted">match</div>
      </div>
    </div>
  );
}

/* ---------- Modal ---------- */
function JobDetailModal({ job, onClose }) {
  useEffect(() => {
    const onEsc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onClose]);
  if (!job) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-x-0 top-10 mx-auto w-full max-w-2xl rounded-2xl bg-surface bd shadow-xl">
        <div className="flex items-start justify-between p-5 border-b bd">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl grid place-items-center bg-chip bd text-sm font-semibold">{job.logo}</div>
            <div>
              <h3 className="text-xl font-semibold text-ink leading-tight">{job.title}</h3>
              <p className="text-sm text-ink-muted">{job.company} · {job.location}</p>
            </div>
          </div>
          <button onClick={onClose} className="px-2 py-2 rounded-xl bg-chip bd text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 grid gap-4">
          <div className="text-sm text-ink leading-relaxed">{job.description}</div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-chip bd px-3 py-2">Salary: <b>{job.salary}</b></div>
            <div className="rounded-xl bg-chip bd px-3 py-2">Experience: <b>{job.exp} yrs</b></div>
            <div className="rounded-xl bg-chip bd px-3 py-2">Type: <b>{job.type}</b></div>
            <div className="rounded-xl bg-chip bd px-3 py-2">Industry: <b>{job.industry}</b></div>
          </div>
          <div className="flex flex-wrap gap-2">
            {job.tags.map((t) => (
              <span key={t} className="rounded-full bg-chip bd px-3 py-1 text-xs text-ink">{t}</span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t bd p-5">
          <div className="text-xs text-ink-muted">Posted {job.posted} ago</div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-2 rounded-xl bg-surface bd text-ink inline-flex items-center gap-2">
              <Bookmark className="h-4 w-4" /> Save
            </button>
            <button className="px-4 py-2 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)]">Apply now</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Card / Skeleton ---------- */
function JobCard({ job, onSave, onApply }) {
  return (
    <div className="group relative rounded-2xl bg-surface bd p-5 shadow-sm hover:shadow-md transition-all">
      {job.hot && (
        <div className="absolute -top-2 -right-2 inline-flex items-center gap-1 rounded-full bg-pill bd px-3 py-1 text-xs font-semibold text-ink">
          <Sparkles className="h-3 w-3" /> Hot
        </div>
      )}
      <div className="flex items-start gap-4">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-chip bd text-base font-semibold">{job.logo}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-semibold leading-tight text-ink">{job.title}</h3>
            <span className="text-ink-muted">·</span>
            <p className="text-ink-muted">{job.company}</p>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-ink-muted">
            <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {job.location}</span>
            <span className="inline-flex items-center gap-1"><DollarSign className="h-4 w-4" /> {job.salary}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {job.tags.map((t) => (
              <span key={t} className="rounded-full bg-chip bd px-3 py-1 text-xs text-ink">{t}</span>
            ))}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button onClick={() => onApply?.(job)} className="px-4 py-2 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)]">Apply</button>
          <div className="flex items-center gap-2 text-ink-muted">
            <button onClick={() => onSave?.(job)} className="rounded-full p-2 hover:bg-chip bd"><Heart className="h-5 w-5" /></button>
            <button className="rounded-full p-2 hover:bg-chip bd"><Bookmark className="h-5 w-5" /></button>
            <button className="rounded-full p-2 hover:bg-chip bd"><Share2 className="h-5 w-5" /></button>
          </div>
        </div>
      </div>
      <div className="mt-4 text-xs text-ink-muted">Posted {job.posted} ago</div>
    </div>
  );
}
function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-surface bd p-5 shadow-sm animate-pulse">
      <div className="flex items-start gap-4">
        <div className="h-14 w-14 rounded-2xl bg-chip bd" />
        <div className="flex-1 space-y-3">
          <div className="h-4 w-2/3 rounded bg-chip" />
          <div className="h-3 w-1/3 rounded bg-chip" />
          <div className="mt-2 flex gap-2">
            <div className="h-6 w-16 rounded-full bg-chip" />
            <div className="h-6 w-20 rounded-full bg-chip" />
            <div className="h-6 w-14 rounded-full bg-chip" />
          </div>
        </div>
        <div className="h-8 w-20 rounded-xl bg-chip" />
      </div>
    </div>
  );
}

/* ---------- Filters ---------- */
function Filters({
  query, setQuery,
  location, setLocation,
  role, setRole,
  work, setWork,
  tag, setTag,
  onOpenAdvanced,
}) {
  return (
    <div className="rounded-2xl bg-surface bd p-4 md:p-5 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center gap-2 search-shell px-3 py-2">
          <Search className="h-5 w-5 mx-1 text-ink-muted shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, company, or tag"
            className="search-input"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-chip bd">
            <Building2 className="h-4 w-4 text-ink-muted" />
            <select value={role} onChange={(e) => setRole(e.target.value)} className="bg-transparent text-sm outline-none">
              <option>All roles</option>
              <option>Product</option>
              <option>Engineering</option>
              <option>Design</option>
              <option>Data</option>
            </select>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-chip bd">
            <MapPin className="h-4 w-4 text-ink-muted" />
            <select value={location} onChange={(e) => setLocation(e.target.value)} className="bg-transparent text-sm outline-none">
              <option>Anywhere</option>
              <option>Los Angeles, CA</option>
              <option>Irvine, CA</option>
              <option>SF Bay Area</option>
              <option>Remote</option>
            </select>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-chip bd">
            <Briefcase className="h-4 w-4 text-ink-muted" />
            <select value={work} onChange={(e) => setWork(e.target.value)} className="bg-transparent text-sm outline-none">
              <option>Any work type</option>
              <option>Remote</option>
              <option>Hybrid</option>
              <option>On-site</option>
            </select>
          </div>
          <button onClick={onOpenAdvanced} className="px-3 py-2 rounded-xl bg-chip bd text-sm inline-flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" /> Advanced filters
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-muted">Quick tags:</span>
        {QUICK_TAGS.map((q) => (
          <button
            key={q}
            onClick={() => setTag(tag === q ? "" : q)}
            className={cn(
              "rounded-full px-3 py-1 text-xs bd",
              tag === q ? "bg-pill text-ink" : "bg-chip text-ink"
            )}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Advanced filters ---------- */
function AdvancedFilters({ open, setOpen, af, setAf }) {
  const set = (k, v) => setAf((s) => ({ ...s, [k]: v }));
  return (
    <div className={cn("overflow-hidden transition-all", open ? "max-h-[1000px] mt-3" : "max-h-0")}>
      <div className="rounded-2xl bg-surface bd p-4 md:p-5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-ink">Salary min ($k)</label>
            <input type="range" min="60" max="250" value={af.salaryMin} onChange={(e) => set("salaryMin", Number(e.target.value))} className="w-full" />
            <div className="text-xs text-ink-muted">{af.salaryMin}k+</div>
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Experience</label>
            <select className="field h-10" value={af.exp || ""} onChange={(e) => set("exp", e.target.value)}>
              <option value="">Any</option><option>0-2</option><option>2-4</option><option>3-5</option><option>5-7</option><option>7+</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Employment type</label>
            <select className="field h-10" value={af.type || ""} onChange={(e) => set("type", e.target.value)}>
              <option value="">Any</option><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Date posted</label>
            <select className="field h-10" value={af.posted || ""} onChange={(e) => set("posted", e.target.value)}>
              <option value="">Anytime</option><option value="1">Last 24 hours</option><option value="3">Last 3 days</option><option value="7">Last week</option><option value="14">Last 2 weeks</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Visa sponsorship</label>
            <select className="field h-10" value={af.visa || ""} onChange={(e) => set("visa", e.target.value)}>
              <option value="">Either</option><option value="true">Required</option><option value="false">Not required</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Equity offered</label>
            <select className="field h-10" value={af.equity || ""} onChange={(e) => set("equity", e.target.value)}>
              <option value="">Either</option><option value="true">Yes</option><option value="false">No</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-ink">On-site days / week</label>
            <select className="field h-10" value={af.onsiteDays || ""} onChange={(e) => set("onsiteDays", e.target.value)}>
              <option value="">Any</option><option value="0">0 (Remote)</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5 (On-site)</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Industry</label>
            <select className="field h-10" value={af.industry || ""} onChange={(e) => set("industry", e.target.value)}>
              <option value="">Any</option><option>AI</option><option>Cloud</option><option>Consumer</option><option>Fintech</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Sort by</label>
            <select className="field h-10" value={af.sort || "relevance"} onChange={(e) => set("sort", e.target.value)}>
              <option value="relevance">Relevance</option><option value="newest">Newest</option><option value="salary">Highest salary</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button onClick={() => setOpen(false)} className="px-3 py-2 rounded-xl bg-chip bd text-sm inline-flex items-center gap-2">
            <ChevronDown className="h-4 w-4 rotate-180" /> Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Sidebar ---------- */
function SmartMatch({ query }) {
  return (
    <aside className="rounded-2xl bg-surface bd p-5 sticky top-24 shadow-sm">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-ink">Your profile fit</h4>
        <span className="text-xs text-ink-muted">Live</span>
      </div>
      <div className="mt-4 grid place-items-center">
        <MatchRing value={78} />
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        <li className="flex items-center justify-between"><span>LLMs</span><span className="text-ink-muted">Strong</span></li>
        <li className="flex items-center justify-between"><span>React 18</span><span className="text-ink-muted">Medium</span></li>
        <li className="flex items-center justify-between"><span>System Design</span><span className="text-ink-muted">Growing</span></li>
      </ul>
      <button className="mt-4 w-full px-4 py-2 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)]">Boost match</button>
      <p className="mt-3 text-xs text-ink-muted">
        Tip: filters update recommendations in real time. Try a tag like <span className="font-semibold">{query || "GenAI"}</span>.
      </p>
    </aside>
  );
}

/* ---------- Page ---------- */
export default function OpenJobs() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("All roles");
  const [location, setLocation] = useState("Anywhere");
  const [work, setWork] = useState("Any work type");
  const [tag, setTag] = useState("");
  const [advOpen, setAdvOpen] = useState(false);
  const [af, setAf] = useState({ salaryMin: 60, exp: "", type: "", posted: "", visa: "", equity: "", onsiteDays: "", industry: "", sort: "relevance" });
  const [selectedJob, setSelectedJob] = useState(null);

  const debounced = useDebounced(query, 200);
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);

  const filtered = useMemo(() => {
    let list = JOBS.filter((j) => {
      const q = debounced.trim().toLowerCase();
      const matchQ = !q || [j.title, j.company, j.location, j.tags.join(" ")].join(" ").toLowerCase().includes(q);
      const matchRole = role === "All roles" || j.tags.some((t) => t.toLowerCase().includes(role.toLowerCase())) || j.title.toLowerCase().includes(role.toLowerCase());
      const matchLoc = location === "Anywhere" || j.location.toLowerCase().includes(location.toLowerCase()) || (location === "Remote" && j.location.toLowerCase().includes("remote"));
      const matchWork = work === "Any work type" || j.location.toLowerCase().includes(work.toLowerCase());
      const matchTag = !tag || j.tags.map((t) => t.toLowerCase()).includes(tag.toLowerCase()) || j.location.toLowerCase().includes(tag.toLowerCase());
      const matchSalary = !af.salaryMin || j.salaryMax >= af.salaryMin;
      const matchExp = !af.exp || j.exp === af.exp;
      const matchType = !af.type || j.type === af.type;
      const matchPosted = !af.posted || j.postedDays <= Number(af.posted);
      const matchVisa = af.visa === "" || String(j.visa) === af.visa;
      const matchEquity = af.equity === "" || String(j.equity) === af.equity;
      const matchOnsite = af.onsiteDays === "" || String(j.onsiteDays) === String(af.onsiteDays);
      const matchIndustry = !af.industry || j.industry === af.industry;
      return matchQ && matchRole && matchLoc && matchWork && matchTag && matchSalary && matchExp && matchType && matchPosted && matchVisa && matchEquity && matchOnsite && matchIndustry;
    });
    if (af.sort === "newest") list.sort((a, b) => a.postedDays - b.postedDays);
    if (af.sort === "salary") list.sort((a, b) => b.salaryMax - a.salaryMax);
    return list;
  }, [debounced, role, location, work, tag, af]);

  return (
    <OmbreBackground center={false}>
      {/* Header (same structure as Portfolio page) */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-transparent border-b bd">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-4">
          <Logo />
          <form
            onSubmit={(e)=>{e.preventDefault(); setQuery(search);}}
            className="flex-1"
          >
            <div className="search-shell">
              <Search className="h-5 w-5 mx-3 text-ink-muted" />
              <input
                type="search"
                value={search}
                onChange={(e)=>setSearch(e.target.value)}
                placeholder="Search"
                aria-label="Search"
                className="search-input"
              />
            </div>
          </form>
          <nav className="hidden md:flex items-center gap-2 p-1 rounded-full bg-surface bd">
            {[
              { label: "Home", to: "/" },
              { label: "Career", to: "/career" },
              { label: "Social", to: "/social" },
              { label: "Lifestyle", to: "/lifestyle" },
              { label: "Points", to: "/points" },
            ].map(({ label, to }) => (
              <button
                key={label}
                onClick={()=>navigate(to)}
                className={"flex items-center gap-2 px-3 py-1.5 rounded-full text-sm hover:bg-[var(--pill-hover)] " + (label==="Career" ? "bg-pill bd shadow-sm" : "text-ink")}
              >
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <button
            onClick={async()=>{await signOut(auth); navigate("/");}}
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface bd text-ink hover:bg-surface-2"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </header>

      {/* Pills row (Career sub-nav) */}
      <div className="mx-auto max-w-6xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {["All","Portfolio Agent","Dashboard","Open Jobs","AI Agent"].map((it) => (
            <button
              key={it}
              type="button"
              onClick={() => {
                if (it === "Dashboard") navigate("/career");
                else if (it === "Open Jobs") navigate("/career/jobs");
                else if (it === "Portfolio Agent") navigate("/portfolio-agent");
              }}
              className={
                "px-3 py-1.5 rounded-full text-sm bd " +
                (it === "Open Jobs" ? "bg-pill text-ink" : "bg-chip text-ink hover:bg-[var(--pill-hover)]")
              }
              aria-label={`Open ${it}`}
            >
              {it}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-6xl px-4 pb-12">
        <section className="space-y-3">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-ink">Open jobs</h1>
          <p className="text-sm text-ink-muted">Browse roles and apply. Filters update results in real time.</p>
        </section>

        <section className="mt-4">
          <Filters
            query={query}
            setQuery={setQuery}
            location={location}
            setLocation={setLocation}
            role={role}
            setRole={setRole}
            work={work}
            setWork={setWork}
            tag={tag}
            setTag={setTag}
            onOpenAdvanced={() => setAdvOpen(true)}
          />
          <AdvancedFilters open={advOpen} setOpen={setAdvOpen} af={af} setAf={setAf} />
        </section>

        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
              : filtered.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onSave={() => {}}
                    onApply={(j) => setSelectedJob(j)}
                  />
                ))}
            {!loading && filtered.length === 0 && (
              <div className="rounded-2xl bg-chip bd p-10 text-center text-ink-muted">
                No matches. Adjust filters to see more roles.
              </div>
            )}
          </div>
          <div className="lg:col-span-1">
            <SmartMatch query={query} />
            <div className="mt-4 rounded-2xl bg-surface bd p-4">
              <div className="font-medium text-ink mb-1">Helpful links</div>
              <div className="flex flex-col gap-2 text-sm">
                <a className="inline-flex items-center gap-2 text-ink hover:underline" href="#"><LinkIcon className="h-4 w-4" /> Resume tips</a>
                <a className="inline-flex items-center gap-2 text-ink hover:underline" href="#"><LinkIcon className="h-4 w-4" /> Interview prep</a>
                <a className="inline-flex items-center gap-2 text-ink hover:underline" href="#"><LinkIcon className="h-4 w-4" /> Salary guide</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <JobDetailModal job={selectedJob} onClose={() => setSelectedJob(null)} />
    </OmbreBackground>
  );
}
