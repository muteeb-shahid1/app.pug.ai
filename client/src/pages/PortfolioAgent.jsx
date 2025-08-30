// src/pages/PortfolioAgent.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight, Wand2, Sparkles, Gauge, Lightbulb } from "lucide-react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

/* ---------- shell ---------- */
function OmbreBackground({ children, center = true }) {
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

/* ---------- helpers ---------- */
/* US states */
const US_STATE_ABBR = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"
];
const US_STATE_ABBR_SET = new Set(US_STATE_ABBR);
const US_STATE_NAME_TO_ABBR = {
  "alabama":"AL","alaska":"AK","arizona":"AZ","arkansas":"AR","california":"CA","colorado":"CO",
  "connecticut":"CT","delaware":"DE","florida":"FL","georgia":"GA","hawaii":"HI","idaho":"ID",
  "illinois":"IL","indiana":"IN","iowa":"IA","kansas":"KS","kentucky":"KY","louisiana":"LA",
  "maine":"ME","maryland":"MD","massachusetts":"MA","michigan":"MI","minnesota":"MN","mississippi":"MS",
  "missouri":"MO","montana":"MT","nebraska":"NE","nevada":"NV","new hampshire":"NH","new jersey":"NJ",
  "new mexico":"NM","new york":"NY","north carolina":"NC","north dakota":"ND","ohio":"OH","oklahoma":"OK",
  "oregon":"OR","pennsylvania":"PA","rhode island":"RI","south carolina":"SC","south dakota":"SD",
  "tennessee":"TN","texas":"TX","utah":"UT","vermont":"VT","virginia":"VA","washington":"WA",
  "west virginia":"WV","wisconsin":"WI","wyoming":"WY","district of columbia":"DC","washington dc":"DC","dc":"DC"
};
const US_STATE_NAME_RE = new RegExp(
  "\\b(" + Object.keys(US_STATE_NAME_TO_ABBR).map(s=>s.replace(/\s+/g,"\\s+")).join("|") + ")\\b",
  "i"
);

/* tiny helpers */
const titleCase = (s="") => s.replace(/\w\S*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase());
const collapseWS = (s="") => s.replace(/\s+/g," ").trim();

function titleCaseWords(s="") { return s.replace(/\w\S*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase()); }
function formatCity(s="") { return titleCaseWords(s.trim().replace(/\s+/g," ")); }
function normalizeStateToken(tok="") {
  const t = tok.trim();
  if (US_STATE_ABBR_SET.has(t.toUpperCase())) return t.toUpperCase();
  const m = US_STATE_NAME_TO_ABBR[t.toLowerCase()];
  return m || "";
}

/* location finders */
function findCityStateAnywhere(text) {
  const reComma = new RegExp(String.raw`([A-Z][A-Za-z .'\-]{1,60}),\s*(${US_STATE_ABBR.join("|")})\b`);
  const m1 = reComma.exec(text);
  if (m1) return `${titleCase(m1[1])}, ${m1[2].toUpperCase()}`;

  const reNoComma = new RegExp(String.raw`([A-Z][A-Za-z .'\-]{1,60})\s+(${US_STATE_ABBR.join("|")})\b`);
  const m2 = reNoComma.exec(text);
  if (m2) return `${titleCase(m2[1])}, ${m2[2].toUpperCase()}`;

  const nameHit = US_STATE_NAME_RE.exec(text);
  if (nameHit) {
    const abbr = US_STATE_NAME_TO_ABBR[nameHit[1].toLowerCase()];
    const start = Math.max(0, nameHit.index - 40);
    const back = text.slice(start, nameHit.index);
    const cityHit = back.match(/([A-Z][A-Za-z .'\-]{2,60})\s*$/);
    if (cityHit) return `${titleCase(cityHit[1])}, ${abbr}`;
    return abbr;
  }

  const reBare = new RegExp(String.raw`\b(${US_STATE_ABBR.join("|")})\b`);
  const m3 = reBare.exec(text);
  if (m3) return m3[1].toUpperCase();

  return "";
}
function extractLocation(prompt, company) {
  const clean = collapseWS(prompt);
  const inRe = /\bin\s+([^.;!]+)/i;
  const inHit = inRe.exec(clean);
  if (inHit) {
    let frag = inHit[1].trim().replace(new RegExp("^" + (company||"").replace(/[.*+?^${}()|[\]\\]/g,"\\$&") + "\\s*(?:,|\\bin\\b)?\\s*", "i"), "");
    const loc = findCityStateAnywhere(frag);
    if (loc) return loc;
    return titleCase(frag);
  }
  const loc2 = findCityStateAnywhere(clean);
  if (loc2) return loc2;
  return "";
}
function resolveCityState(fragment, wholeText) {
  const searchSpace = `${fragment}  ${wholeText}`.trim();
  const reComma = new RegExp(String.raw`([A-Z][A-Za-z .'\-]{1,60}),\s*(${US_STATE_ABBR.join("|")})\b`, "g");
  const m1 = reComma.exec(searchSpace);
  if (m1) return `${formatCity(m1[1])}, ${m1[2].toUpperCase()}`;

  const reNoComma = new RegExp(String.raw`([A-Z][A-Za-z .'\-]{1,60})\s+(${US_STATE_ABBR.join("|")})\b`, "g");
  const m2 = reNoComma.exec(searchSpace);
  if (m2) return `${formatCity(m2[1])}, ${m2[2].toUpperCase()}`;

  const nameHit = US_STATE_NAME_RE.exec(searchSpace);
  if (nameHit) {
    const st = normalizeStateToken(nameHit[1]);
    const start = Math.max(0, nameHit.index - 40);
    const back = searchSpace.slice(start, nameHit.index);
    const cityHit = back.match(/([A-Z][A-Za-z .'\-]{2,60})\s*$/);
    if (cityHit) return `${formatCity(cityHit[1])}, ${st}`;
    return st;
  }
  const reBareST = new RegExp(String.raw`\b(${US_STATE_ABBR.join("|")})\b`);
  const m3 = reBareST.exec(searchSpace);
  if (m3) return m3[1].toUpperCase();
  return fragment ? formatCity(fragment) : "";
}

/* role/company */
function extractCompany(prompt) {
  const m = prompt.match(/\b(?:at|for|with)\s+([A-Z][\w&.\-]*(?:\s+[A-Z][\w&.\-]*){0,3})\b/);
  if (!m) return "";
  return m[1].replace(/\b(inc|llc|ltd|corp|co)\.?$/i, "").trim();
}
function extractRole(prompt) {
  const m =
    prompt.match(/\b(?:be(?:come)?|as)\s+(?:an?|the)?\s*([^@,.;]+?)(?=\s+\b(?:at|for|with|in)\b|[.,;]|$)/i) ||
    prompt.match(/\b([A-Za-z][A-Za-z .\-]{2,60})\b(?=\s+\bat\b)/i);
  return m ? collapseWS(m[1]) : "";
}

/* skills – robust extractor */
const CANON = [
  "react","typescript","javascript","js","ts","node","node.js","nodejs","express",
  "next","next.js","nextjs","vue","angular","svelte","html","css","tailwind","sass","less",
  "webpack","vite","babel","python","django","flask","fastapi","pandas","numpy","scikit","pytorch","tensorflow",
  "java","spring","kotlin","swift","objective-c","go","golang","rust","c","c++","c#",".net","dotnet","asp.net",
  "php","laravel","ruby","rails","sql","mysql","postgres","postgresql","mongodb","mongo","redis","kafka","rabbitmq",
  "graphql","rest","grpc","aws","gcp","azure","docker","kubernetes","terraform","ansible","linux","git",
  "figma","sketch","xd","photoshop","illustrator","jira","confluence","salesforce","tableau","powerbi",
  "spark","hadoop","hive","presto","airflow","celery","elasticsearch"
];
function normalizeSkill(tok) {
  const t = tok.toLowerCase();
  if (["js","javascript"].includes(t)) return "JavaScript";
  if (["ts","typescript"].includes(t)) return "TypeScript";
  if (["node","nodejs","node.js"].includes(t)) return "Node.js";
  if (["next","nextjs","next.js"].includes(t)) return "Next.js";
  if (t === ".net" || t === "dotnet" || t === "asp.net") return ".NET";
  if (t === "postgres" || t === "postgresql") return "PostgreSQL";
  if (t === "mongo" || t === "mongodb") return "MongoDB";
  if (t === "mysql") return "MySQL";
  if (t === "graphql") return "GraphQL";
  if (t === "rest") return "REST";
  if (t === "grpc") return "gRPC";
  if (t === "c#") return "C#";
  if (t === "c++") return "C++";
  if (t === "c") return "C";
  if (t === "golang" || t === "go") return "Go";
  if (t === "kubernetes") return "Kubernetes";
  if (t === "docker") return "Docker";
  if (t === "terraform") return "Terraform";
  if (t === "aws") return "AWS";
  if (t === "gcp") return "GCP";
  if (t === "azure") return "Azure";
  if (t === "figma") return "Figma";
  if (t === "xd") return "Adobe XD";
  if (t === "photoshop") return "Photoshop";
  if (t === "illustrator") return "Illustrator";
  if (t === "tableau") return "Tableau";
  if (t === "powerbi") return "Power BI";
  if (t === "elasticsearch") return "Elasticsearch";
  return tok.replace(/(^|\s)([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\.js\b/i, ".js");
}
const STOP = new Set(["and","or","the","a","an","to","with","using","use","of","on","in","for","at","as","my","our","their"]);
function sliceAfterTriggers(text) {
  const triggers = [
    "skills include","skills are","skills","experienced in","experience in","proficient in","expertise in",
    "knowledge of","tech stack","stack","using","use","worked with","work with","tools","technologies"
  ];
  const lower = text.toLowerCase();
  let idx = -1, trig = "";
  for (const t of triggers) {
    const i = lower.indexOf(t);
    if (i !== -1 && (idx === -1 || i < idx)) { idx = i; trig = t; }
  }
  if (idx === -1) return "";
  const start = idx + trig.length;
  const tail = text.slice(start).trim();
  const cut = tail.match(/^[\s:,-]*([\s\S]*?)(?=(?:[.!?]\s|$))/);
  return cut ? cut[1].trim() : tail;
}
function toSkillList(str) {
  if (!str) return [];
  return str
    .replace(/ and /gi, ", ")
    .replace(/ & /g, ", ")
    .split(/[,\u2022\/|]+/)
    .map(s => s.trim().replace(/^[-–—]\s*/, ""))
    .filter(Boolean);
}
function lexiconScan(text) {
  const lower = text.toLowerCase();
  const picks = [];
  for (const key of CANON) {
    if (lower.includes(key)) picks.push(normalizeSkill(key));
  }
  return picks;
}
function extractSkills(text) {
  const parts = [];
  parts.push(...toSkillList(sliceAfterTriggers(text)));
  const paren = [...text.matchAll(/\(([^)]+)\)/g)].map(m => m[1]).join(", ");
  parts.push(...toSkillList(paren));
  parts.push(...lexiconScan(text));
  const cleaned = parts.map(s => s.replace(/\.+$/,"").trim()).filter(s => s && !STOP.has(s.toLowerCase()));
  const seen = new Set(); const out = [];
  for (const token of cleaned) {
    const canon = normalizeSkill(token); const k = canon.toLowerCase();
    if (!seen.has(k)) { seen.add(k); out.push(canon); }
  }
  return out.slice(0, 12);
}

/* main parse */
function parsePrompt(prompt) {
  const raw = collapseWS(prompt);
  const company = extractCompany(raw);
  const role = extractRole(raw);
  const location = extractLocation(raw, company);
  const skills = extractSkills(raw);
  return { role, company, location, skills };
}
function buildSummary({ role, company, location }) {
  const bits = [];
  if (role) bits.push(titleCase(role));
  if (company) bits.push(`at ${company}`);
  if (location) bits.push(`in ${location}`);
  return bits.length ? bits.join(" ") + "." : "";
}
function classifyType(txt) {
  const t = (txt || "").toLowerCase();
  if (/(painter|illustrat|sculpt|fine art|gallery|artist|art)/.test(t)) return "Artist";
  if (/(creator|influenc|youtube|tiktok|brand|content|stream|followers?)/.test(t)) return "Creator";
  if (/(engineer|developer|marketing|finance|doctor|nurse|pm|analyst|designer|law|labor|construction|data|product)/.test(t)) return "Professional";
  return "Professional";
}
function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

/* optional AI call */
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
const tryParseJSON = (s) => {
  try { return JSON.parse(s); } catch {}
  try { const match = s.match(/\{[\s\S]*\}/); if (match) return JSON.parse(match[0]); } catch {}
  return null;
};

/* stronger fallback extractor */
function heuristicExtract(prompt) {
  const t = (prompt || "").replace(/\s+/g, " ").trim();
  let role = "";
  const roleMatch =
    t.match(/be(?:come)? (?:an?|the)\s+([^@,().]+?)(?=\s+(?:at|in|with|for|,|\.|$))/i) ||
    t.match(/as (?:an?|the)\s+([^@,().]+?)(?=\s+(?:at|in|with|for|,|\.|$))/i);
  if (roleMatch) role = roleMatch[1].trim();

  let company = "";
  const companyMatch = t.match(/\b(?:at|with|for)\s+([A-Z][\w&.\- ]{1,80})(?=\s+(?:in|,|\.|$))/);
  if (companyMatch) company = companyMatch[1].trim();

  let locFrag = "";
  const loc1 = t.match(/\b(?:based\s+)?in\s+([^.,;]+?)(?=\s+(?:with|using|having|skills?|experience|who|that|and|,|\.|$))/i);
  if (loc1) locFrag = loc1[1].trim();
  const location = resolveCityState(locFrag, t);

  const skills = extractSkills(t);
  return { role, company, location, skills };
}
async function extractFromPrompt(prompt) {
  const ai = await callAI(
    `Extract compact JSON from this career prompt with keys:
    { "role": string, "company": string, "location": string, "skills": string[], "type": "Professional"|"Creator"|"Artist" }.
    If unknown, use empty strings/[]. Only output JSON.
    Prompt: """${prompt}"""`,
    null
  );
  let data = tryParseJSON(ai || "");
  if (!data || typeof data !== "object") data = heuristicExtract(prompt);
  if (!data.type) data.type = classifyType(`${prompt} ${data.role || ""}`);
  if (!Array.isArray(data.skills) || data.skills.length === 0) data.skills = extractSkills(prompt);
  return data;
}
function guessSummary({ role, company, location }) {
  const bits = [];
  if (role) bits.push(titleCase(role));
  if (company) bits.push(`at ${company}`);
  const lead = bits.join(" ");
  const loc = location ? ` in ${location}` : "";
  return `${lead || "Aspiring professional"}${loc}.`;
}

/* ---------- component ---------- */
export default function PortfolioAgent() {
  const navigate = useNavigate();
  const q = useQuery();
  const initialGoal = q.get("goal") || "";

  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState(initialGoal);
  const [ptype, setPtype] = useState(classifyType(initialGoal));
  const [extracting, setExtracting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    role: "",
    company: "",
    location: "",
    summary: "",
    skills: "",
    niche: "",
    platforms: "",
    followers: "",
    medium: "",
    gallery: "",
    links: "",
    slug: "",
  });

  const canCreate = useMemo(() => {
    try {
      const arr = JSON.parse(localStorage.getItem("pug_portfolios") || "[]");
      return Array.isArray(arr) ? arr.length < 3 : true;
    } catch { return true; }
  }, []);

  useEffect(() => setPtype(classifyType(goal)), [goal]);

  // Auto-fill when entering Step 2 (only fill empty fields)
  useEffect(() => {
    if (step !== 2 || !goal.trim()) return;
    const parsed = parsePrompt(goal);
    setForm(prev => ({
      ...prev,
      role: prev.role || parsed.role,
      company: prev.company || parsed.company,
      location: prev.location || parsed.location,
      summary: prev.summary || buildSummary(parsed),
      skills: prev.skills || (parsed.skills.length ? parsed.skills.join(", ") : "")
    }));
  }, [step, goal]);

  // Prefill name
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem("pug_profile") || "null");
      if (p?.name) setForm(f => (f.name ? f : { ...f, name: p.name }));
    } catch {}
    const off = onAuthStateChanged?.(auth, u => {
      if (u?.displayName) setForm(f => (f.name ? f : { ...f, name: u.displayName }));
    });
    return () => off?.();
  }, []);

  const makeSlug = () =>
    ((form.slug || form.name || "my-portfolio")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "")) || "my-portfolio";

  // Describe → Template
  const continueFromDescribe = async () => {
    if (!goal.trim()) { setStep(2); return; }
    setExtracting(true);
    try {
      const pulled = await extractFromPrompt(goal.trim());
      const skillCSV = (pulled.skills || []).join(", ");
      setPtype(pulled.type || classifyType(goal));
      setForm(f => ({
        ...f,
        role: f.role || pulled.role || "",
        company: f.company || pulled.company || "",
        location: f.location || pulled.location || "",
        summary: f.summary || guessSummary(pulled),
        skills: f.skills || skillCSV,
        slug: f.slug || makeSlug(),
      }));
    } finally {
      setExtracting(false);
      setStep(2);
    }
  };

  const next = () => setStep(s => Math.min(3, s + 1));
  const back = () => setStep(s => Math.max(1, s - 1));

  const aiSuggestAll = async () => {
    if (!form.role) {
      const text = await callAI(
        `Given this career prompt "${goal}", propose a concise professional role/title.`,
        () => titleCase(goal.split(/[,\-|–]/)[0] || "Professional")
      );
      setForm(f => ({ ...f, role: String(text).slice(0,80) }));
    }
    if (!form.summary) {
      const text = await callAI(
        `Write a crisp 2–3 sentence summary for this goal "${goal}". No emojis.`,
        () => guessSummary({ role: form.role, company: form.company, location: form.location })
      );
      setForm(f => ({ ...f, summary: String(text).slice(0,500) }));
    }
    if (!form.skills) {
      const kw = extractSkills(goal).join(", ");
      setForm(f => ({ ...f, skills: kw }));
    }
    if (!form.slug) setForm(f => ({ ...f, slug: makeSlug() }));
  };

  const completion = useMemo(() => {
    const req = ["name", ...(ptype==="Professional" ? ["role","summary"] : ptype==="Creator" ? ["niche","platforms"] : ["medium","gallery"])];
    const filled = req.filter(k => (form[k] || "").trim()).length;
    return Math.round((filled / req.length) * 100);
  }, [form, ptype]);

  const savePortfolio = () => {
    const slug = makeSlug();
    const uid = auth?.currentUser?.uid || "anon";
    const record = {
      id: Date.now(),
      goal,
      type: ptype,
      data: {
        ...form,
        slug,
        owner: uid,
        photoUrl: auth?.currentUser?.photoURL || ""
      }
    };
    try {
      const arr = JSON.parse(localStorage.getItem("pug_portfolios") || "[]");
      const nextArr = Array.isArray(arr) ? [...arr, record] : [record];
      localStorage.setItem("pug_portfolios", JSON.stringify(nextArr));
      localStorage.setItem(`pug_last_portfolio_slug_${uid}`, slug);
      localStorage.setItem("pug_last_portfolio_slug", slug);
    } catch {
      localStorage.setItem("pug_portfolios", JSON.stringify([record]));
      localStorage.setItem(`pug_last_portfolio_slug_${uid}`, slug);
      localStorage.setItem("pug_last_portfolio_slug", slug);
    }
    navigate(`/career/portfolio/${slug}`, { replace: true });
  };

  return (
    <OmbreBackground center={false}>
      <div className="mx-auto max-w-3xl px-4 py-6 md:py-10">
        <div className="flex items-center justify-between">
          <Logo />
          <button onClick={() => navigate(-1)} className="text-sm text-ink-muted hover:underline">Back</button>
        </div>

        <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="mt-6 rounded-2xl bg-surface bd shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-xs">
              {["Describe", "Template", "Publish"].map((t, i) => (
                <div key={t} className={"px-2 py-1 rounded-full " + (step === i + 1 ? "bg-pill bd text-ink" : "bg-chip bd text-ink-muted")}>
                  {i + 1}. {t}
                </div>
              ))}
            </div>
            {step === 2 && (
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <Gauge className="h-4 w-4" />
                <span>{completion}% complete</span>
              </div>
            )}
          </div>

          {step === 1 && (
            <>
              <h1 className="text-xl font-semibold text-ink">Tell PUG what you want</h1>
              <p className="text-sm text-ink-muted mt-1">
                Write like a prompt. We’ll parse <b>role</b>, <b>company</b>, <b>location</b>, and <b>skills</b> automatically.
              </p>
              <div className="mt-3 text-xs text-ink-muted">
                Examples:
                <div className="mt-1 rounded-xl bg-chip bd p-3">
                  <div>“I want to become a <b>frontend engineer</b> at <b>Duolingo</b> in <b>Pittsburgh, PA</b>. I’m experienced in <b>React, TypeScript, Figma</b>.”</div>
                  <div className="mt-1">“Aspiring <b>data scientist</b> in <b>Berlin</b> with <b>Python, SQL, LLMs</b>.”</div>
                </div>
              </div>
              <textarea
                rows={5}
                value={goal}
                onChange={(e)=>setGoal(e.target.value)}
                className="field mt-3 w-full"
                placeholder="I want to become a backend engineer at Stripe in Dublin. Experienced in Go, Docker, Kubernetes…"
              />
              <div className="mt-4 flex justify-end">
                <button
                  onClick={continueFromDescribe}
                  disabled={extracting}
                  className="px-4 py-2 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)] flex items-center gap-2 disabled:opacity-60"
                >
                  {extracting ? "Analyzing…" : <>Continue <ChevronRight className="h-4 w-4" /></>}
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_260px] gap-5">
              <div>
                <h2 className="text-lg font-semibold text-ink">Your {ptype} template</h2>
                <p className="text-sm text-ink-muted mt-1">We auto-filled from your prompt. Tweak as needed.</p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {["Professional","Creator","Artist"].map(t => (
                    <button key={t} onClick={()=>setPtype(t)} className={"px-3 py-1.5 rounded-full text-sm bd " + (t===ptype ? "bg-pill text-ink" : "bg-chip text-ink")}>{t}</button>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3">
                  <input className="field h-12" placeholder="Your name" value={form.name} onChange={(e)=>setForm({...form, name:e.target.value})} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input className="field h-12" placeholder="Role / Headline" value={form.role} onChange={(e)=>setForm({...form, role:e.target.value})}/>
                    <input className="field h-12" placeholder="Company (optional)" value={form.company} onChange={(e)=>setForm({...form, company:e.target.value})}/>
                  </div>
                  <input className="field h-12" placeholder="Location (optional)" value={form.location} onChange={(e)=>setForm({...form, location:e.target.value})}/>
                  <textarea rows={3} className="field" placeholder="Summary" value={form.summary} onChange={(e)=>setForm({...form, summary:e.target.value})}/>
                  <input className="field h-12" placeholder="Skills (comma separated)" value={form.skills} onChange={(e)=>setForm({...form, skills:e.target.value})}/>
                  <input className="field h-12" placeholder="Custom URL slug (optional, e.g., name-portfolio)" value={form.slug} onChange={(e)=>setForm({...form, slug:e.target.value})}/>
                </div>

                <div className="mt-4 flex justify-between">
                  <button onClick={back} className="px-3 py-2 rounded-xl bg-surface bd text-ink">Back</button>
                  <button onClick={next} className="px-4 py-2 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)]">Continue</button>
                </div>
              </div>

              <aside className="rounded-2xl bg-chip bd p-4">
                <div className="flex items-center gap-2 font-semibold text-ink"><Wand2 className="h-4 w-4" /> AI Assistant</div>
                <p className="text-xs text-ink-muted mt-1">Need ideas? Auto-fill or refine fields from your prompt.</p>
                <button onClick={aiSuggestAll} className="mt-3 w-full px-3 py-2 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)] inline-flex items-center justify-center gap-2">
                  <Sparkles className="h-4 w-4" /> Suggest everything
                </button>
                <div className="mt-4 text-xs text-ink-muted flex gap-2">
                  <Lightbulb className="h-4 w-4 mt-0.5" />
                  <span>We parse keywords anywhere in your text to seed your skills.</span>
                </div>
              </aside>
            </div>
          )}

          {step === 3 && (
            <>
              <h2 className="text-lg font-semibold text-ink">Publish your page</h2>
              {!canCreate && (
                <div className="mt-2 text-sm text-amber-700">
                  You already have 3 portfolios. Delete one to create a new one.
                </div>
              )}
              <p className="text-sm text-ink-muted mt-1">
                Your page will look consistent with your theme. You can edit later.
              </p>

              <div className="mt-4 rounded-2xl bg-chip bd p-4">
                <div className="text-sm text-ink-muted">Preview URL</div>
                <div className="text-ink font-medium mt-1">
                  pug.ai/in/{(form.slug || form.name || "my-portfolio").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)+/g,"")}
                </div>
              </div>

              <div className="mt-4 flex justify-between">
                <button onClick={()=>setStep(2)} className="px-3 py-2 rounded-xl bg-surface bd text-ink">Back</button>
                <button
                  disabled={!canCreate}
                  onClick={savePortfolio}
                  className="px-4 py-2 rounded-xl bg-pill bd text-ink hover:bg-[var(--pill-hover)] disabled:opacity-60"
                >
                  Generate & Publish
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </OmbreBackground>
  );
}
