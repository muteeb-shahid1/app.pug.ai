// // src/pages/CareerPortfolio.jsx
// import React, { useEffect, useMemo, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import {
//   Search, Briefcase, Users, Heart, Trophy, LogOut,
//   Upload, FileText, Video, Link as LinkIcon, Pencil, Save, X, Image as ImageIcon, Sparkles, Wand2
// } from "lucide-react";
// import { Link, useLocation } from "react-router-dom";


// import { signOut, onAuthStateChanged } from "firebase/auth";
// import { auth, storage, db } from "../firebase";
// import { doc, getDoc } from "firebase/firestore";
// import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
// import PortfolioV2 from "../components/PortfolioV2";


// /* ---- AI helper ---- */
// async function callAI(prompt, fallback) {
//   try {
//     if (window?.aiSuggest) {
//       const res = await window.aiSuggest(prompt);
//       if (res) return String(res).trim();
//     }
//     const rsp = await fetch("/api/ai", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ prompt })
//     });
//     if (rsp.ok) {
//       const j = await rsp.json();
//       return (j?.text || j?.result || "").trim();
//     }
//   } catch {}
//   return typeof fallback === "function" ? fallback() : (fallback || "");
// }

// /* ---- local profile deep scan ---- */
// function readLocalProfilePhoto() {
//   const isUrl = (v) =>
//     typeof v === "string" &&
//     /^https?:\/\//i.test(v) &&
//     (/\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(v) ||
//      /googleusercontent\.com|firebasestorage\.googleapis\.com|imgur\.com|cloudfront\.net|gravatar\.com/i.test(v));
//   try {
//     const raw = localStorage.getItem("pug_profile");
//     if (!raw) return "";
//     const obj = JSON.parse(raw);
//     const keys = ["photoUrl","photoURL","profilePhotoUrl","profilePhoto","profileImageUrl","profileImage","avatarUrl","avatar","image","picture","photo"];
//     for (const k of keys) if (isUrl(obj?.[k])) return obj[k];
//     let found = "";
//     (function walk(x){
//       if (!x || found) return;
//       if (typeof x === "string" && isUrl(x)) { found = x; return; }
//       if (Array.isArray(x)) x.forEach(walk);
//       else if (typeof x === "object") Object.values(x).forEach(walk);
//     })(obj);
//     return found || "";
//   } catch { return ""; }
// }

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

// export default function CareerPortfolio() {
//   const { slug: routeSlug } = useParams();
//   const navigate = useNavigate();

//   const [search, setSearch] = useState("");
//   const [editing, setEditing] = useState(false);
//   const [portfolio, setPortfolio] = useState(null);
//   const [form, setForm] = useState(null);
//   const [uploads, setUploads] = useState([]);

//   const [photoFromFirestore, setPhotoFromFirestore] = useState("");
//   const [photoFromAuth, setPhotoFromAuth] = useState("");
//   const [photoFromPortfolio, setPhotoFromPortfolio] = useState("");

//   const uid = auth?.currentUser?.uid || null;

//   const { pathname } = useLocation();
// const isActive = (label) => {
//   if (label === "Dashboard") return pathname === "/career";
//   if (label === "Open Jobs") return pathname.startsWith("/career/jobs");
//   if (label === "Portfolio Agent") return pathname.startsWith("/portfolio-agent");
//   return false;
// };

//   /* ---------- strict routing: only show if THIS user has a portfolio ---------- */
//   useEffect(() => {
//     const arrAll = JSON.parse(localStorage.getItem("pug_portfolios") || "[]") || [];
//     const mine = uid ? arrAll.filter(r => r?.data?.owner === uid) : [];
//     if (mine.length === 0) {
//       // No portfolio for this user → go to wizard
//       navigate("/portfolio-agent", { replace: true });
//       return;
//     }

//     // pick which slug to show
//     const prefer = routeSlug
//       || localStorage.getItem(`pug_last_portfolio_slug_${uid}`)
//       || localStorage.getItem("pug_last_portfolio_slug");

//     const chosen = mine.find(r => r?.data?.slug === prefer) || mine[0];

//     // ensure URL has the slug
//     if (!routeSlug || routeSlug !== chosen?.data?.slug) {
//       navigate(`/career/portfolio/${chosen.data.slug}`, { replace: true });
//       return;
//     }

//     setPortfolio(chosen);
//     setForm(chosen.data);
//     setPhotoFromPortfolio(chosen?.data?.photoUrl || "");

//     // uploads
//     try {
//       const list = JSON.parse(localStorage.getItem(`pug_portfolio_uploads_${chosen.data.slug}`) || "[]");
//       setUploads(Array.isArray(list) ? list : []);
//     } catch {}
//   }, [routeSlug, navigate, uid]);

//   /* ---------- profile photo sources (Welcome-style) ---------- */
//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       try {
//         const u = auth.currentUser;
//         if (!u) return;
//         const snap = await getDoc(doc(db, "profiles", u.uid));
//         const data = snap.exists() ? snap.data() : {};
//         if (!cancelled) {
//           const p = data.photoURL || "";
//           if (p) setPhotoFromFirestore(p);
//         }
//       } catch {}
//     })();
//     return () => { cancelled = true; };
//   }, []);

//   useEffect(() => {
//     const off = onAuthStateChanged(auth, (u) => {
//       if (!u) return;
//       const p = u.photoURL || (u.providerData || []).find(pd => pd?.photoURL)?.photoURL || "";
//       if (p) setPhotoFromAuth(p);
//     });
//     return () => off();
//   }, []);

//   const avatarUrl = useMemo(() => {
//     let p =
//       photoFromPortfolio ||
//       photoFromFirestore ||
//       readLocalProfilePhoto() ||
//       photoFromAuth || "";

//     if (!p) {
//       const nm = portfolio?.data?.name || auth?.currentUser?.displayName || "User";
//       p = `https://ui-avatars.com/api/?name=${encodeURIComponent(nm)}&background=6f63c7&color=fff&bold=true&size=256`;
//     }
//     return p;
//   }, [photoFromPortfolio, photoFromFirestore, photoFromAuth, portfolio]);

//   /* ---------- save edits ---------- */
//   const saveEdits = () => {
//     if (!form) return;
//     try {
//       const arr = JSON.parse(localStorage.getItem("pug_portfolios") || "[]");
//       const idx = arr.findIndex(r => r?.data?.slug === portfolio?.data?.slug && r?.data?.owner === uid);
//       if (idx >= 0) {
//         arr[idx] = { ...arr[idx], data: { ...form, owner: uid, photoUrl: avatarUrl || form.photoUrl || "" } };
//         localStorage.setItem("pug_portfolios", JSON.stringify(arr));
//         setPortfolio(arr[idx]);
//         setPhotoFromPortfolio(arr[idx].data.photoUrl || "");
//         localStorage.setItem(`pug_last_portfolio_slug_${uid}`, arr[idx].data.slug);
//         setEditing(false);
//       }
//     } catch {}
//   };

//   /* ---------- uploads ---------- */
//   const onFilesSelected = (e) => {
//     const files = Array.from(e.target.files || []);
//     if (!files.length || !portfolio) return;

//     files.forEach(file => {
//       const path = `portfolios/${portfolio.data.slug}/${Date.now()}_${file.name}`;
//       const storageRef = ref(storage, path);
//       const task = uploadBytesResumable(storageRef, file);
//       task.on(
//         "state_changed",
//         () => {},
//         (err) => { console.error("upload", err); alert(`Failed to upload ${file.name}`); },
//         async () => {
//           const url = await getDownloadURL(task.snapshot.ref);
//           const meta = { name:file.name, url, type:file.type, size:file.size, uploadedAt:Date.now(), path };
//           setUploads(prev => {
//             const next = [meta, ...prev];
//             localStorage.setItem(`pug_portfolio_uploads_${portfolio.data.slug}`, JSON.stringify(next));
//             return next;
//           });
//         }
//       );
//     });
//     e.target.value = "";
//   };
//   const removeUpload = async (item) => {
//     try { await deleteObject(ref(storage, item.path)); } catch {}
//     setUploads(prev => {
//       const next = prev.filter(x => x.path !== item.path);
//       localStorage.setItem(`pug_portfolio_uploads_${portfolio.data.slug}`, JSON.stringify(next));
//       return next;
//     });
//   };

//   /* ---------- change photo ---------- */
//   const onChangePhoto = (file) => {
//     if (!file || !portfolio) return;
//     const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
//     const path = `portfolios/${portfolio.data.slug}/profile_${Date.now()}.${ext}`;
//     const storageRef = ref(storage, path);
//     const task = uploadBytesResumable(storageRef, file);
//     task.on(
//       "state_changed",
//       () => {},
//       (err) => { console.error("photo upload", err); alert("Failed to upload photo"); },
//       async () => {
//         const url = await getDownloadURL(task.snapshot.ref);
//         setPhotoFromPortfolio(url);
//         try {
//           const arr = JSON.parse(localStorage.getItem("pug_portfolios") || "[]");
//           const idx = arr.findIndex(r => r?.data?.slug === portfolio.data.slug && r?.data?.owner === uid);
//           if (idx >= 0) {
//             arr[idx] = { ...arr[idx], data: { ...arr[idx].data, photoUrl: url } };
//             localStorage.setItem("pug_portfolios", JSON.stringify(arr));
//           }
//         } catch {}
//       }
//     );
//   };

//   /* ---------- AI quick actions ---------- */
//   const aiRewriteSummary = async () => {
//     const base = form?.summary || "";
//     const rewritten = await callAI(
//       `Rewrite this professional summary to be concise, confident, and ATS-friendly (2–3 sentences, no emojis):\n\n${base}`,
//       () => base.split(/\.\s+/).slice(0,2).join(". ") + "."
//     );
//     setForm(f => ({ ...f, summary: String(rewritten).slice(0, 600) }));
//   };
//   const aiGenerateHeadline = async () => {
//     const headline = await callAI(
//       `Create a snappy professional headline from role="${form?.role||""}", skills="${form?.skills||""}". Max 70 chars.`,
//       () => `${form?.role || "Professional"} · ${(form?.skills||"").split(",")[0]||"Impact"}`
//     );
//     setForm(f => ({ ...f, role: String(headline).slice(0, 70) }));
//   };
//   const aiExtractKeywords = async () => {
//     const keywords = await callAI(
//       `From this summary, extract 6–10 keywords (comma separated): ${form?.summary || ""}`,
//       () => (form?.skills || "").split(",").slice(0,8).join(", ")
//     );
//     setForm(f => ({ ...f, skills: keywords }));
//   };

//   /* ---------- guard render ---------- */
//   if (!portfolio) return null;

//   return (
//     <OmbreBackground>
//       {/* header */}
//       <header className="sticky top-0 z-40 backdrop-blur-xl bg-transparent border-b bd">
//         <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-4">
//           <Logo />
//           <form onSubmit={(e)=>{e.preventDefault(); navigate(`/search?q=${encodeURIComponent(search)}`);}} className="flex-1">
//             <div className="search-shell">
//               <Search className="h-5 w-5 mx-3 text-ink-muted shrink-0" />
//               <input type="search" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search" aria-label="Search" className="search-input" />
//             </div>
//           </form>
//           <nav className="hidden md:flex items-center gap-2 p-1 rounded-full bg-surface bd">
//             {[
//               { label: "Home", to: "/" },
//               { label: "Career", to: "/career" },
//               { label: "Social", to: "/social" },
//               { label: "Lifestyle", to: "/lifestyle" },
//               { label: "Points", to: "/points" },
//             ].map(({ label, to }) => (
//               <button key={label} onClick={()=>navigate(to)} className={"flex items-center gap-2 px-3 py-1.5 rounded-full text-sm hover:bg-[var(--pill-hover)] " + (label==="Career" ? "bg-pill bd shadow-sm" : "text-ink")}>
//                 <span>{label}</span>
//               </button>
//             ))}
//           </nav>
//           <button onClick={async()=>{await signOut(auth); navigate("/");}} className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface bd text-ink hover:bg-surface-2" title="Log out">
//             <LogOut className="h-4 w-4" />
//             <span className="text-sm">Logout</span>
//           </button>
//         </div>
//       </header>

//       {/* pills row */}

//       <div className="mx-auto max-w-6xl px-4 py-3">
//   <div className="flex flex-wrap items-center gap-2">
//     {["All","Portfolio Agent","Dashboard","Open Jobs","AI Agent"].map((it) => (
//       <button
//         key={it}
//         type="button"
//         onClick={() => {
//           if (it === "Dashboard") navigate("/career");
//           else if (it === "Open Jobs") navigate("/career/jobs");
//           else if (it === "Portfolio Agent") navigate("/portfolio-agent");
//         }}
//         className={
//           "px-3 py-1.5 rounded-full text-sm bd " +
//           (isActive(it) ? "bg-pill text-ink" : "bg-chip text-ink hover:bg-[var(--pill-hover)]")
//         }
//       >
//         {it}
//       </button>
//     ))}
//   </div>
// </div>

      
//       {/* <div className="mx-auto max-w-6xl px-4 py-3">
//         <div className="flex flex-wrap items-center gap-2">
//           {["All","Portfolio Agent","Dashboard","Open Jobs","AI Agent"].map((it) => (
//   <button
//     key={it}
//     type="button"
//     onClick={() => {
//       if (it === "Dashboard") {
//         navigate("/career");
//       } else if (it === "Open Jobs") {
//         navigate("/career/jobs");
//       } else if (it === "Portfolio Agent") {
//         navigate("/portfolio-agent");
//       }
//     }}
//     className={
//       "px-3 py-1.5 rounded-full text-sm bd " +
//       (it === "Open Jobs" ? "bg-pill text-ink" : "bg-chip text-ink hover:bg-[var(--pill-hover)]")
//     }
//   >
//     {it}
//   </button>
// ))}

//         </div>
//       </div> */}

//       {/* content */}
//       <main className="mx-auto max-w-6xl px-4 pb-12">
//         <div className="flex items-center justify-between mt-2">
//           <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-ink">Your Portfolio</h1>
//           <div className="flex items-center gap-2">
//             {editing ? (
//               <>
//                 <button onClick={()=>setEditing(false)} className="px-3 py-1.5 rounded-xl bg-surface bd text-ink flex items-center gap-1"><X className="h-4 w-4" /> Cancel</button>
//                 <button onClick={saveEdits} className="px-3 py-1.5 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)] flex items-center gap-1"><Save className="h-4 w-4" /> Save</button>
//               </>
//             ) : (
//               <button onClick={()=>setEditing(true)} className="px-3 py-1.5 rounded-xl bg-surface bd text-ink flex items-center gap-1"><Pencil className="h-4 w-4" /> Edit</button>
//             )}
//           </div>
//         </div>
// {/* edited here */}
//         <div className="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-10">
//         {/* <div
//   className={
//     editing
//       ? "mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-10"
//       : "mt-6"
//   }
// > */}

//     {/* edited here */}

//           {/* LEFT */}
//           <div>
//             {!editing ? (
//               <section className="space-y-3">
//   <div className="text-ink text-xl font-semibold">{portfolio.data.name || "Unnamed"}</div>

  
//   {(portfolio.data.role || portfolio.data.company || portfolio.data.location) && (
//     <div className="text-ink">
//       {portfolio.data.role && <span>{portfolio.data.role}</span>}
//       {(portfolio.data.company || portfolio.data.location) && (
//         <span className="text-ink-muted">
//           {" "}
//           {portfolio.data.company ? `· ${portfolio.data.company}` : ""}{" "}
//           {portfolio.data.location ? `· ${portfolio.data.location}` : ""}
//         </span>
//       )}
//     </div>
//   )}

//   {portfolio.data.summary && <p className="text-ink mt-2">{portfolio.data.summary}</p>}

//   {(portfolio.data.skills || "").trim() && (
//     <div className="mt-2 flex flex-wrap gap-2">
//       {portfolio.data.skills.split(",").map(s => s.trim()).filter(Boolean).map((s) => (
//         <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-chip bd text-ink">{s}</span>
//       ))}
//     </div>
//   )}
//   {(portfolio.data.links || "").trim() && (
//     <div className="mt-2 flex items-center gap-2 text-ink">
//       <LinkIcon className="h-4 w-4" />
//       <span className="break-words">{portfolio.data.links}</span>
//     </div>
//   )}
// </section>
//             ) : (
//               <section className="grid grid-cols-1 gap-3">
//                 <input className="field h-12" placeholder="Your name" value={form?.name || ""} onChange={(e)=>setForm({...form, name:e.target.value})}/>
//                 <input className="field h-12" placeholder="Role / Headline" value={form?.role || ""} onChange={(e)=>setForm({...form, role:e.target.value})}/>
//                 <textarea rows={4} className="field" placeholder="Summary" value={form?.summary || ""} onChange={(e)=>setForm({...form, summary:e.target.value})}/>
//                 <input className="field h-12" placeholder="Skills (comma separated)" value={form?.skills || ""} onChange={(e)=>setForm({...form, skills:e.target.value})}/>
//                 <input className="field h-12" placeholder="Links" value={form?.links || ""} onChange={(e)=>setForm({...form, links:e.target.value})}/>
//               </section>
//             )}
//             {/* <div>
//   {!editing ? (
//     // ——— Hero-style view ———
//     <PortfolioV2
//       data={portfolio.data}
//       avatarUrl={avatarUrl}
//       email={auth?.currentUser?.email || ""}
//     />
//   ) : (
//     // ——— Your existing edit form ———
//     <section className="grid grid-cols-1 gap-3">
//       <input
//         className="field h-12"
//         placeholder="Your name"
//         value={form?.name || ""}
//         onChange={(e) => setForm({ ...form, name: e.target.value })}
//       />
//       <input
//         className="field h-12"
//         placeholder="Role / Headline"
//         value={form?.role || ""}
//         onChange={(e) => setForm({ ...form, role: e.target.value })}
//       />
//       <textarea
//         rows={4}
//         className="field"
//         placeholder="Summary"
//         value={form?.summary || ""}
//         onChange={(e) => setForm({ ...form, summary: e.target.value })}
//       />
//       <input
//         className="field h-12"
//         placeholder="Skills (comma separated)"
//         value={form?.skills || ""}
//         onChange={(e) => setForm({ ...form, skills: e.target.value })}
//       />
//       <input
//         className="field h-12"
//         placeholder="Links"
//         value={form?.links || ""}
//         onChange={(e) => setForm({ ...form, links: e.target.value })}
//       />
//     </section>
//   )} */}


//             {/* AI quick actions */}
//             <div className="mt-6 rounded-2xl bg-chip bd p-4">
//               <div className="flex items-center gap-2 font-semibold text-ink"><Wand2 className="h-4 w-4" /> AI Quick Actions</div>
//               <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
//                 <button onClick={aiRewriteSummary} className="px-3 py-2 rounded-xl bg-surface bd text-ink hover:bg-surface-2 flex items-center justify-center gap-2"><Sparkles className="h-4 w-4" /> Rewrite summary</button>
//                 <button onClick={aiGenerateHeadline} className="px-3 py-2 rounded-xl bg-surface bd text-ink hover:bg-surface-2 flex items-center justify-center gap-2"><Sparkles className="h-4 w-4" /> Generate headline</button>
//                 <button onClick={aiExtractKeywords} className="px-3 py-2 rounded-xl bg-surface bd text-ink hover:bg-surface-2 flex items-center justify-center gap-2"><Sparkles className="h-4 w-4" /> Extract keywords</button>
//               </div>
//             </div>

//             {/* Uploads */}
//             <section className="mt-10">
//               <div className="flex items-center justify-between">
//                 <h2 className="text-lg font-semibold text-ink">Resumes & Documents</h2>
//                 <label className="px-3 py-1.5 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)] cursor-pointer inline-flex items-center gap-2">
//                   <Upload className="h-4 w-4" />
//                   <span>Upload</span>
//                   <input
//                     type="file"
//                     accept=".pdf,.doc,.docx,.txt,.rtf,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,video/*"
//                     className="hidden"
//                     multiple
//                     onChange={onFilesSelected}
//                   />
//                 </label>
//               </div>

//               {uploads.length === 0 ? (
//                 <p className="text-sm text-ink-muted mt-3">
//                   No files yet. Upload a resume, supporting docs, or a short video intro.
//                 </p>
//               ) : (
//                 <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
//                   {uploads.map((f) => {
//                     const isVideo = (f.type || "").startsWith("video/");
//                     return (
//                       <div key={f.path} className="rounded-xl bg-chip bd p-3 flex items-start gap-3">
//                         <div className="h-10 w-10 rounded-lg bg-surface bd grid place-items-center shrink-0">
//                           {isVideo ? <Video className="h-5 w-5"/> : <FileText className="h-5 w-5"/>}
//                         </div>
//                         <div className="min-w-0 flex-1">
//                           <div className="font-medium text-ink truncate">{f.name}</div>
//                           <div className="text-xs text-ink-muted">
//                             {(f.size/1024/1024).toFixed(2)} MB · {new Date(f.uploadedAt).toLocaleString()}
//                           </div>
//                           <div className="mt-2 flex gap-2">
//                             <a href={f.url} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-full text-xs bg-surface bd text-ink">Open</a>
//                             <button onClick={() => removeUpload(f)} className="px-2.5 py-1 rounded-full text-xs bg-surface bd text-ink">Remove</button>
//                           </div>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </section>
//           </div>

//           {/* RIGHT: photo */}
//           <aside className="lg:sticky lg:top-24">
//             <div className="rounded-2xl bg-surface bd p-4 flex flex-col items-center">
//               <div className="w-[220px] h-[220px] rounded-2xl overflow-hidden bd bg-chip">
//                 {avatarUrl ? (
//                   <img src={avatarUrl} alt={`${portfolio?.data?.name || "Profile"} photo`} className="w-full h-full object-cover" />
//                 ) : (
//                   <div className="w-full h-full grid place-items-center text-ink-muted">
//                     <ImageIcon className="h-8 w-8" />
//                   </div>
//                 )}
//               </div>
//               <div className="mt-3 text-sm text-ink font-medium">{portfolio?.data?.name || "Unnamed"}</div>
//               {editing && (
//                 <label className="mt-3 px-3 py-1.5 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)] cursor-pointer inline-flex items-center gap-2">
//                   <ImageIcon className="h-4 w-4" />
//                   <span>Change photo</span>
//                   <input type="file" accept="image/*" className="hidden" onChange={(e)=>onChangePhoto(e.target.files?.[0])}/>
//                 </label>
//               )}
//             </div>
//           </aside>
//         </div>
//       </main>
//     </OmbreBackground>
//   );
// }


// src/pages/CareerPortfolio.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search, LogOut, Upload, FileText, Video,
  Pencil, Save, X, Sparkles, Wand2
} from "lucide-react";
import { useLocation } from "react-router-dom";

import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth, storage, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
import PortfolioV2 from "../components/PortfolioV2";

/* ---- AI helper ---- */
async function callAI(prompt, fallback) {
  try {
    if (window?.aiSuggest) {
      const res = await window.aiSuggest(prompt);
      if (res) return String(res).trim();
    }
    const rsp = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    if (rsp.ok) {
      const j = await rsp.json();
      return (j?.text || j?.result || "").trim();
    }
  } catch {}
  return typeof fallback === "function" ? fallback() : (fallback || "");
}

/* ---- local profile deep scan ---- */
function readLocalProfilePhoto() {
  const isUrl = (v) =>
    typeof v === "string" &&
    /^https?:\/\//i.test(v) &&
    (/\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(v) ||
      /googleusercontent\.com|firebasestorage\.googleapis\.com|imgur\.com|cloudfront\.net|gravatar\.com/i.test(v));
  try {
    const raw = localStorage.getItem("pug_profile");
    if (!raw) return "";
    const obj = JSON.parse(raw);
    const keys = [
      "photoUrl",
      "photoURL",
      "profilePhotoUrl",
      "profilePhoto",
      "profileImageUrl",
      "profileImage",
      "avatarUrl",
      "avatar",
      "image",
      "picture",
      "photo",
    ];
    for (const k of keys) if (isUrl(obj?.[k])) return obj[k];
    let found = "";
    (function walk(x) {
      if (!x || found) return;
      if (typeof x === "string" && isUrl(x)) {
        found = x;
        return;
      }
      if (Array.isArray(x)) x.forEach(walk);
      else if (typeof x === "object") Object.values(x).forEach(walk);
    })(obj);
    return found || "";
  } catch {
    return "";
  }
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
function OmbreBackground({ children }) {
  return (
    <div className="ombre-root">
      <div className="min-h-screen w-full relative">
        <div className="relative z-10 w-full">{children}</div>
      </div>
    </div>
  );
}

export default function CareerPortfolio() {
  const { slug: routeSlug } = useParams();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(false);
  const [portfolio, setPortfolio] = useState(null);
  const [form, setForm] = useState(null);
  const [uploads, setUploads] = useState([]);

  const [photoFromFirestore, setPhotoFromFirestore] = useState("");
  const [photoFromAuth, setPhotoFromAuth] = useState("");
  const [photoFromPortfolio, setPhotoFromPortfolio] = useState("");

  const uid = auth?.currentUser?.uid || null;

  const { pathname } = useLocation();
  const isActive = (label) => {
    if (label === "Dashboard") return pathname === "/career";
    if (label === "Open Jobs") return pathname.startsWith("/career/jobs");
    if (label === "Portfolio Agent") return pathname.startsWith("/portfolio-agent");
    return false;
  };

  /* ---------- strict routing: only show if THIS user has a portfolio ---------- */
  useEffect(() => {
    const arrAll = JSON.parse(localStorage.getItem("pug_portfolios") || "[]") || [];
    const mine = uid ? arrAll.filter((r) => r?.data?.owner === uid) : [];
    if (mine.length === 0) {
      navigate("/portfolio-agent", { replace: true });
      return;
    }

    // pick which slug to show
    const prefer =
      routeSlug ||
      localStorage.getItem(`pug_last_portfolio_slug_${uid}`) ||
      localStorage.getItem("pug_last_portfolio_slug");

    const chosen = mine.find((r) => r?.data?.slug === prefer) || mine[0];

    // ensure URL has the slug
    if (!routeSlug || routeSlug !== chosen?.data?.slug) {
      navigate(`/career/portfolio/${chosen.data.slug}`, { replace: true });
      return;
    }

    setPortfolio(chosen);
    setForm(chosen.data);
    setPhotoFromPortfolio(chosen?.data?.photoUrl || "");

    // uploads
    try {
      const list = JSON.parse(localStorage.getItem(`pug_portfolio_uploads_${chosen.data.slug}`) || "[]");
      setUploads(Array.isArray(list) ? list : []);
    } catch {}
  }, [routeSlug, navigate, uid]);

  /* ---------- profile photo sources (Welcome-style) ---------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const u = auth.currentUser;
        if (!u) return;
        const snap = await getDoc(doc(db, "profiles", u.uid));
        const data = snap.exists() ? snap.data() : {};
        if (!cancelled) {
          const p = data.photoURL || "";
          if (p) setPhotoFromFirestore(p);
        }
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const off = onAuthStateChanged(auth, (u) => {
      if (!u) return;
      const p = u.photoURL || (u.providerData || []).find((pd) => pd?.photoURL)?.photoURL || "";
      if (p) setPhotoFromAuth(p);
    });
    return () => off();
  }, []);

  const avatarUrl = useMemo(() => {
    let p = photoFromPortfolio || photoFromFirestore || readLocalProfilePhoto() || photoFromAuth || "";
    if (!p) {
      const nm = portfolio?.data?.name || auth?.currentUser?.displayName || "User";
      p = `https://ui-avatars.com/api/?name=${encodeURIComponent(nm)}&background=6f63c7&color=fff&bold=true&size=256`;
    }
    return p;
  }, [photoFromPortfolio, photoFromFirestore, photoFromAuth, portfolio]);

  /* ---------- helpers for view ---------- */
  // strictly the user-typed location only
  const profileLocation = (form?.location ?? portfolio?.data?.location ?? "").trim();
  const profileEmail = auth?.currentUser?.email || "";
  // hide images from uploads (no headshots in the list)
  const visibleUploads = uploads.filter((f) => !(f?.type || "").startsWith("image/"));

  /* ---------- save edits ---------- */
  const saveEdits = () => {
    if (!form) return;
    try {
      const arr = JSON.parse(localStorage.getItem("pug_portfolios") || "[]");
      const idx = arr.findIndex((r) => r?.data?.slug === portfolio?.data?.slug && r?.data?.owner === uid);
      if (idx >= 0) {
        arr[idx] = {
          ...arr[idx],
          data: { ...form, owner: uid, photoUrl: avatarUrl || form.photoUrl || "" },
        };
        localStorage.setItem("pug_portfolios", JSON.stringify(arr));
        setPortfolio(arr[idx]);
        setPhotoFromPortfolio(arr[idx].data.photoUrl || "");
        localStorage.setItem(`pug_last_portfolio_slug_${uid}`, arr[idx].data.slug);
        setEditing(false);
      }
    } catch {}
  };

  /* ---------- uploads ---------- */
  const onFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !portfolio) return;

    files.forEach((file) => {
      const path = `portfolios/${portfolio.data.slug}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, path);
      const task = uploadBytesResumable(storageRef, file);
      task.on(
        "state_changed",
        () => {},
        (err) => {
          console.error("upload", err);
          alert(`Failed to upload ${file.name}`);
        },
        async () => {
          const url = await getDownloadURL(task.snapshot.ref);
          const meta = { name: file.name, url, type: file.type, size: file.size, uploadedAt: Date.now(), path };
          setUploads((prev) => {
            const next = [meta, ...prev];
            localStorage.setItem(`pug_portfolio_uploads_${portfolio.data.slug}`, JSON.stringify(next));
            return next;
          });
        }
      );
    });
    e.target.value = "";
  };
  const removeUpload = async (item) => {
    try {
      await deleteObject(ref(storage, item.path));
    } catch {}
    setUploads((prev) => {
      const next = prev.filter((x) => x.path !== item.path);
      localStorage.setItem(`pug_portfolio_uploads_${portfolio.data.slug}`, JSON.stringify(next));
      return next;
    });
  };

  /* ---------- change photo ---------- */
  const onChangePhoto = (file) => {
    if (!file || !portfolio) return;
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `portfolios/${portfolio.data.slug}/profile_${Date.now()}.${ext}`;
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, file);
    task.on(
      "state_changed",
      () => {},
      (err) => {
        console.error("photo upload", err);
        alert("Failed to upload photo");
      },
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        setPhotoFromPortfolio(url);
        try {
          const arr = JSON.parse(localStorage.getItem("pug_portfolios") || "[]");
          const idx = arr.findIndex((r) => r?.data?.slug === portfolio.data.slug && r?.data?.owner === uid);
          if (idx >= 0) {
            arr[idx] = { ...arr[idx], data: { ...arr[idx].data, photoUrl: url } };
            localStorage.setItem("pug_portfolios", JSON.stringify(arr));
          }
        } catch {}
      }
    );
  };

  /* ---------- AI quick actions ---------- */
  const aiRewriteSummary = async () => {
    const base = form?.summary || "";
    const rewritten = await callAI(
      `Rewrite this professional summary to be concise, confident, and ATS-friendly (2–3 sentences, no emojis):\n\n${base}`,
      () => base.split(/\.\s+/).slice(0, 2).join(". ") + "."
    );
    setForm((f) => ({ ...f, summary: String(rewritten).slice(0, 600) }));
  };
  const aiGenerateHeadline = async () => {
    const headline = await callAI(
      `Create a snappy professional headline from role="${form?.role || ""}", skills="${form?.skills || ""}". Max 70 chars.`,
      () => `${form?.role || "Professional"} · ${(form?.skills || "").split(",")[0] || "Impact"}`
    );
    setForm((f) => ({ ...f, role: String(headline).slice(0, 70) }));
  };
  const aiExtractKeywords = async () => {
    const keywords = await callAI(
      `From this summary, extract 6–10 keywords (comma separated): ${form?.summary || ""}`,
      () => (form?.skills || "").split(",").slice(0, 8).join(", ")
    );
    setForm((f) => ({ ...f, skills: keywords }));
  };

  /* ---------- guard render ---------- */
  if (!portfolio) return null;

  return (
    <OmbreBackground>
      {/* header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-transparent border-b bd">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-4">
          <Logo />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigate(`/search?q=${encodeURIComponent(search)}`);
            }}
            className="flex-1"
          >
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
                onClick={() => navigate(to)}
                className={
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm hover:bg-[var(--pill-hover)] " +
                  (label === "Career" ? "bg-pill bd shadow-sm" : "text-ink")
                }
              >
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <button
            onClick={async () => {
              await signOut(auth);
              navigate("/");
            }}
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface bd text-ink hover:bg-surface-2"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </header>

      {/* pills row */}
      <div className="mx-auto max-w-6xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {["All", "Portfolio Agent", "Dashboard", "Open Jobs", "AI Agent"].map((it) => (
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
                (isActive(it) ? "bg-pill text-ink" : "bg-chip text-ink hover:bg-[var(--pill-hover)]")
              }
            >
              {it}
            </button>
          ))}
        </div>
      </div>

      {/* hero header (new) */}
      {/* <PortfolioV2
        data={{ ...portfolio?.data, location: profileLocation }}
        avatarUrl={avatarUrl}
        email={profileEmail}
      /> */}
      
{/* hero header (contained like the rest of the page) */}
<div className="mx-auto max-w-6xl px-4">
  <PortfolioV2
    data={{ ...portfolio?.data, location: profileLocation }}
    avatarUrl={avatarUrl}
    email={profileEmail}
  />
</div>



      {/* content */}
      <main className="mx-auto max-w-6xl px-4 pb-12">
        <div className="flex items-center justify-between mt-2">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-ink">Your Portfolio</h1>
          <div className="flex items-center gap-2">
            {editing ? (
              <>
                <button
                  onClick={() => setEditing(false)}
                  className="px-3 py-1.5 rounded-xl bg-surface bd text-ink flex items-center gap-1"
                >
                  <X className="h-4 w-4" /> Cancel
                </button>
                <button
                  onClick={saveEdits}
                  className="px-3 py-1.5 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)] flex items-center gap-1"
                >
                  <Save className="h-4 w-4" /> Save
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="px-3 py-1.5 rounded-xl bg-surface bd text-ink flex items-center gap-1"
              >
                <Pencil className="h-4 w-4" /> Edit
              </button>
            )}
          </div>
        </div>

        {/* main column only (the small profile card now lives inside PortfolioV2) */}
        <div className="mt-6 grid grid-cols-1 gap-10">
          {/* EDIT form (when editing) */}
          {editing && (
            <section className="grid grid-cols-1 gap-3">
              <input
                className="field h-12"
                placeholder="Your name"
                value={form?.name || ""}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                className="field h-12"
                placeholder="Role / Headline"
                value={form?.role || ""}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              />
              <input
                className="field h-12"
                placeholder="Location"
                value={form?.location || ""}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
              <textarea
                rows={4}
                className="field"
                placeholder="Summary"
                value={form?.summary || ""}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
              />
              <input
                className="field h-12"
                placeholder="Skills (comma separated)"
                value={form?.skills || ""}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
              />

              {/* optional: change photo while editing */}
              <label className="mt-1 px-3 py-1.5 w-max rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)] cursor-pointer inline-flex items-center gap-2">
                <span>Change photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onChangePhoto(e.target.files?.[0])}
                />
              </label>

              <input
                className="field h-12"
                placeholder="Links"
                value={form?.links || ""}
                onChange={(e) => setForm({ ...form, links: e.target.value })}
              />
            </section>
          )}

          {/* AI quick actions */}
          <div className="rounded-2xl bg-chip bd p-4">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <Wand2 className="h-4 w-4" /> AI Quick Actions
            </div>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={aiRewriteSummary}
                className="px-3 py-2 rounded-xl bg-surface bd text-ink hover:bg-surface-2 flex items-center justify-center gap-2"
              >
                <Sparkles className="h-4 w-4" /> Rewrite summary
              </button>
              <button
                onClick={aiGenerateHeadline}
                className="px-3 py-2 rounded-xl bg-surface bd text-ink hover:bg-surface-2 flex items-center justify-center gap-2"
              >
                <Sparkles className="h-4 w-4" /> Generate headline
              </button>
              <button
                onClick={aiExtractKeywords}
                className="px-3 py-2 rounded-xl bg-surface bd text-ink hover:bg-surface-2 flex items-center justify-center gap-2"
              >
                <Sparkles className="h-4 w-4" /> Extract keywords
              </button>
            </div>
          </div>

          {/* Uploads */}
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">Resumes & Documents</h2>
              <label className="px-3 py-1.5 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)] cursor-pointer inline-flex items-center gap-2">
                <Upload className="h-4 w-4" />
                <span>Upload</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.rtf,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,video/*"
                  className="hidden"
                  multiple
                  onChange={onFilesSelected}
                />
              </label>
            </div>

            {visibleUploads.length === 0 ? (
              <p className="text-sm text-ink-muted mt-3">
                No files yet. Upload a resume, supporting docs, or a short video intro.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleUploads.map((f) => {
                  const isVideo = (f.type || "").startsWith("video/");
                  return (
                    <div key={f.path} className="rounded-xl bg-chip bd p-3 flex items-start gap-3">
                      <div className="h-10 w-10 rounded-lg bg-surface bd grid place-items-center shrink-0">
                        {isVideo ? <Video className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-ink truncate">{f.name}</div>
                        <div className="text-xs text-ink-muted">
                          {(f.size / 1024 / 1024).toFixed(2)} MB · {new Date(f.uploadedAt).toLocaleString()}
                        </div>
                        <div className="mt-2 flex gap-2">
                          <a
                            href={f.url}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded-full text-xs bg-surface bd text-ink"
                          >
                            Open
                          </a>
                          <button
                            onClick={() => removeUpload(f)}
                            className="px-2.5 py-1 rounded-full text-xs bg-surface bd text-ink"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </OmbreBackground>
  );
}
