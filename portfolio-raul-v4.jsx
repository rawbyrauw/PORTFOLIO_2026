import { useState, useEffect, useRef } from "react";

const C = {
  bg: "#04040d",
  surface: "rgba(255,255,255,0.03)",
  border: "rgba(255,255,255,0.07)",
  indigo: "#6366f1",
  violet: "#8b5cf6",
  lavender: "#a78bfa",
  emerald: "#34d399",
  amber: "#fbbf24",
  text: "#fff",
  muted: "rgba(255,255,255,0.38)",
  dim: "rgba(255,255,255,0.12)",
};

/* ─── TYPING HOOK ─── */
function useTyping(words, speed = 80, pause = 2000) {
  const [display, setDisplay] = useState("");
  const [wi, setWi] = useState(0);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const word = words[wi];
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(word.slice(0, display.length + 1));
        if (display.length + 1 === word.length) setTimeout(() => setDeleting(true), pause);
      } else {
        setDisplay(word.slice(0, display.length - 1));
        if (display.length === 1) { setDeleting(false); setWi((wi + 1) % words.length); }
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [display, deleting, wi, words, speed, pause]);
  return display;
}

/* ─── COUNTER HOOK ─── */
function useCounter(target, duration = 1800, started = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(p * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, target, duration]);
  return val;
}

/* ─── INVIEW HOOK ─── */
function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

/* ─── STAT CARD ─── */
function StatCard({ val, suffix, label, started }) {
  const count = useCounter(val, 1600, started);
  return (
    <div style={{ textAlign: "center", padding: "28px 16px" }}>
      <div style={{ fontSize: 38, fontWeight: 900, color: C.text, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
        {count}{suffix}
      </div>
      <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.22em", color: C.muted, marginTop: 6 }}>{label}</div>
    </div>
  );
}

/* ─── PIPELINE NODE ─── */
function PipelineNode({ icon, label, sub, active, onClick, color }) {
  return (
    <div onClick={onClick} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, cursor: "pointer" }}>
      <div style={{
        width: 64, height: 64, borderRadius: 18,
        background: active ? color : "rgba(255,255,255,0.04)",
        border: `2px solid ${active ? color : C.border}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 26, transition: "all 0.4s",
        boxShadow: active ? `0 0 32px ${color}55` : "none",
        transform: active ? "scale(1.12)" : "scale(1)",
      }}>{icon}</div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: active ? C.text : C.muted, textTransform: "uppercase", letterSpacing: "0.12em", transition: "color 0.3s" }}>{label}</div>
        <div style={{ fontSize: 10, color: active ? C.muted : C.dim, marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  );
}

function Arrow({ active }) {
  return (
    <div style={{ flex: 1, maxWidth: 80, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, background: `linear-gradient(90deg,${C.indigo},${C.violet})`, borderRadius: 2, width: active ? "100%" : "0%", transition: "width 0.8s ease", boxShadow: active ? `0 0 12px ${C.indigo}` : "none" }} />
    </div>
  );
}

/* ─── SKILL RADAR ─── */
function SkillRadar({ skills, hovered, onHover }) {
  const size = 260, cx = 130, cy = 130, r = 95;
  const n = skills.length;
  const pts = skills.map((_, i) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), lx: cx + (r + 34) * Math.cos(a), ly: cy + (r + 34) * Math.sin(a) };
  });
  const rings = [0.25, 0.5, 0.75, 1];
  const dataPoints = skills.map((s, i) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    const rv = s.val / 100;
    return { x: cx + r * rv * Math.cos(a), y: cy + r * rv * Math.sin(a) };
  });
  return (
    <svg width={size} height={size} style={{ overflow: "visible" }}>
      {rings.map((ring, ri) => (
        <polygon key={ri} points={pts.map(p => `${cx + (p.x - cx) * ring},${cy + (p.y - cy) * ring}`).join(" ")} fill="none" stroke={C.border} strokeWidth={1} />
      ))}
      {pts.map((p, i) => <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={C.border} strokeWidth={1} />)}
      <polygon points={dataPoints.map(p => `${p.x},${p.y}`).join(" ")} fill={`${C.indigo}22`} stroke={C.indigo} strokeWidth={2} style={{ filter: "drop-shadow(0 0 8px rgba(99,102,241,0.4))" }} />
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={hovered === i ? 7 : 5} fill={hovered === i ? C.lavender : C.indigo}
          style={{ cursor: "pointer", transition: "all 0.2s", filter: hovered === i ? `drop-shadow(0 0 6px ${C.lavender})` : "none" }}
          onMouseEnter={() => onHover(i)} onMouseLeave={() => onHover(null)} />
      ))}
      {pts.map((p, i) => (
        <text key={i} x={p.lx} y={p.ly} textAnchor="middle" dominantBaseline="middle"
          fill={hovered === i ? C.lavender : C.muted} fontSize={hovered === i ? 11 : 9} fontWeight={700}
          style={{ textTransform: "uppercase", letterSpacing: "0.1em", transition: "all 0.2s", cursor: "pointer" }}
          onMouseEnter={() => onHover(i)} onMouseLeave={() => onHover(null)}>
          {skills[i].label}
        </text>
      ))}
    </svg>
  );
}

/* ─── TIMELINE ITEM ─── */
function TimelineItem({ job, active, onClick }) {
  return (
    <div onClick={onClick} style={{ display: "flex", gap: 20, cursor: "pointer" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ width: 14, height: 14, borderRadius: "50%", flexShrink: 0, background: active ? C.indigo : "rgba(255,255,255,0.1)", border: `2px solid ${active ? C.violet : C.border}`, boxShadow: active ? `0 0 16px ${C.indigo}` : "none", transition: "all 0.3s", marginTop: 4 }} />
        <div style={{ width: 2, flex: 1, background: active ? `linear-gradient(${C.indigo},transparent)` : C.border, minHeight: 60, transition: "background 0.3s" }} />
      </div>
      <div style={{ flex: 1, padding: "0 0 32px", opacity: active ? 1 : 0.45, transition: "opacity 0.3s" }}>
        <div style={{ fontSize: 9, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.25em", color: C.indigo, marginBottom: 4 }}>{job.period} · {job.tag}</div>
        <h3 style={{ fontSize: 20, fontWeight: 900, color: C.text, textTransform: "uppercase", letterSpacing: "-0.01em", marginBottom: 2 }}>{job.company}</h3>
        <p style={{ fontSize: 12, color: C.muted, marginBottom: active ? 14 : 0, transition: "all 0.3s" }}>{job.role}</p>
        <div style={{ maxHeight: active ? 300 : 0, overflow: "hidden", transition: "max-height 0.5s ease" }}>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {job.highlights.map((h, i) => (
              <li key={i} style={{ display: "flex", gap: 10, fontSize: 13, color: "rgba(255,255,255,0.55)", lineHeight: 1.7, marginBottom: 8 }}>
                <span style={{ color: C.indigo, marginTop: 6, fontSize: 6 }}>◆</span> {h}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════ MAIN ══════════════════════════════════════ */
export default function Portfolio() {

  const typed = useTyping([
    "Pattern Finder.",
    "Dot Connector.",
    "Data Architect.",
    "Systems Thinker.",
    "Insight Builder.",
  ], 75, 2100);

  const [pipeStep, setPipeStep] = useState(0);
  const [pipeInfo, setPipeInfo] = useState(null);
  const [activeJob, setActiveJob] = useState(0);
  const [sqlTab, setSqlTab] = useState("Procurement");
  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [mouse, setMouse] = useState({ x: -999, y: -999 });
  const [statsRef, statsInView] = useInView(0.3);
  const [radarRef, radarInView] = useInView(0.3);

  useEffect(() => {
    const s = () => setScrolled(window.scrollY > 30);
    const m = (e) => setMouse({ x: e.clientX, y: e.clientY });
    window.addEventListener("scroll", s);
    window.addEventListener("mousemove", m);
    return () => { window.removeEventListener("scroll", s); window.removeEventListener("mousemove", m); };
  }, []);

  useEffect(() => {
    const t = setInterval(() => setPipeStep(s => (s + 1) % 6), 1300);
    return () => clearInterval(t);
  }, []);

  /* ── DATA ── */
  const PIPELINE = [
    { icon: "🏭", label: "Raw Source", sub: "SAP / ERP", color: C.amber,
      info: { title: "Raw Source — SAP ECC / ERP", body: "Everything starts with messy, unstructured operational data living inside SAP. Purchase orders, supplier records, inventory movements — valuable but invisible without the right architecture to surface it." } },
    { icon: "🔍", label: "Pattern Scan", sub: "Find the signal", color: C.indigo,
      info: { title: "Pattern Scan — Finding What Others Miss", body: "This is where my real skill lives. Before writing a single query, I map the relationships between datasets that nobody thought to connect — supplier behavior, lead time patterns, spend anomalies. The insight comes before the code." } },
    { icon: "⚙️", label: "SQL Pipeline", sub: "Cleanse & structure", color: C.violet,
      info: { title: "SQL Pipeline — Cleanse & Structure", body: "T-SQL scripts encode business logic, clean duplicates, and enforce governance rules. The goal: turn raw ERP noise into a structured dataset that reflects operational reality — not just what the system recorded." } },
    { icon: "🏗️", label: "Semantic Model", sub: "KPI architecture", color: "#38bdf8",
      info: { title: "Semantic KPI Model — The Architecture Layer", body: "This is where data becomes language. I map raw fields to business-meaningful KPIs: supplier risk scores, USMCA compliance rates, spend concentration ratios. A well-designed semantic layer means any decision-maker can ask questions without needing a data team." } },
    { icon: "📊", label: "Insight Layer", sub: "Decisions surface", color: C.emerald,
      info: { title: "Insight Layer — Where Decisions Happen", body: "Dashboards that surface the patterns I found in step 2 — now visible to everyone. Lead-time violations, supplier risk flags, spend opportunities. The architecture does the heavy lifting so the human can focus on deciding." } },
    { icon: "💡", label: "Real Impact", sub: "Behavior changes", color: "#f472b6",
      info: { title: "Real Impact — Behavior Changes", body: "The end goal was never a dashboard. It was always a changed decision. A buyer who now sees which supplier is quietly becoming a risk. A manager who spots the pattern before it becomes a crisis. Data architecture in service of human judgment." } },
  ];

  const EXPERIENCE = [
    {
      company: "GE Vernova",
      role: "Sourcing Analyst (Project-Based)",
      period: "Recent",
      tag: "Energy Sector",
      highlights: [
        "Mapped procurement data flows between SAP ECC and reporting layers — identified relationships between supplier patterns and lead-time failures that weren't visible in standard reports.",
        "Built SQL pipelines to extract, cleanse and structure spend data, enabling cost optimization analysis across €185K–€275K portfolios.",
        "Supported KPI model design aligned to EBITDA targets; contributed to 15–25% cost optimization opportunities.",
        "Applied Lean Six Sigma DMAIC methodology to reduce procurement lead times by 20%.",
      ],
    },
    {
      company: "ECN Staffing",
      role: "Data Collection Analyst",
      period: "Previous",
      tag: "Workforce Analytics",
      highlights: [
        "Designed and executed SQL-driven data cleansing workflows — turning inconsistent workforce data into a reliable, decision-ready dataset.",
        "Built reporting layers that translated raw collection data into structured intelligence for operational decisions.",
        "Developed a pattern for identifying data quality issues before they reached downstream reports.",
      ],
    },
  ];

  const SQL_TABS = {
    Procurement: {
      desc: "Identifying supplier lead-time violations by comparing current vs. historical averages — finding the pattern before it becomes a crisis.",
      code: `/* Who is quietly becoming a problem? */
SELECT 
    s.supplier_name, 
    s.country,
    p.lead_time_days,
    ROUND(p.amount / SUM(p.amount) 
        OVER(PARTITION BY s.supplier_id), 2
    ) AS spend_concentration,
    CASE 
        WHEN s.risk_score >= 0.7 AND p.amount > 50000 
        THEN 'WATCH THIS ONE' 
        ELSE 'Normal' 
    END AS risk_flag
FROM suppliers s
JOIN purchases_2025 p ON s.supplier_id = p.supplier_id
WHERE p.lead_time_days > 2 * (
    SELECT AVG(p2.lead_time_days) 
    FROM purchases_2024 p2 
    WHERE p2.part_number = p.part_number
);`,
    },
    Inventory: {
      desc: "Tracking net stock flow to spot imbalances — because negative stock usually means a broken process upstream, not just a warehouse problem.",
      code: `/* Where is stock disappearing? */
SELECT 
    product_id,
    warehouse_zone,
    SUM(CASE 
        WHEN movement_type LIKE '%inbound%' 
          OR movement_type LIKE '%return%' 
          THEN quantity 
        WHEN movement_type LIKE '%outbound%' 
          THEN -quantity 
        ELSE 0 
    END) AS net_stock,
    COUNT(*) AS movement_count
FROM inventory_movements
GROUP BY product_id, warehouse_zone
HAVING SUM(quantity) < 0
ORDER BY net_stock ASC;`,
    },
    Workforce: {
      desc: "Salary decile ranking to surface compensation outliers — because pay inequity is a retention pattern waiting to become a talent crisis.",
      code: `/* Who is underpaid relative to their peers? */
SELECT 
    w.name, 
    w.department, 
    w.salary,
    NTILE(10) OVER (
        PARTITION BY department 
        ORDER BY salary DESC
    ) AS decile_rank,
    AVG(w.salary) OVER (
        PARTITION BY department
    ) AS dept_avg,
    w.salary - AVG(w.salary) OVER (
        PARTITION BY department
    ) AS vs_avg
FROM workforce w
ORDER BY vs_avg ASC;`,
    },
  };

  /* Honest skills — real self-assessment */
  const SKILLS = [
    { label: "SQL", val: 78 },      // 4/5 — proficient, advancing
    { label: "SAP ECC", val: 80 },  // 4/5 — proficient
    { label: "Excel/VBA", val: 80 },// 4/5 — proficient
    { label: "Six Sigma", val: 78 },// 4/5 — proficient
    { label: "Power BI", val: 22 }, // 1/5 — learning
    { label: "Python", val: 20 },   // 1/5 — learning
    { label: "Systems", val: 90 },  // pattern/systems thinking — strongest
  ];

  const SKILL_LABELS = ["","Heard of it","Tried it","Use regularly","Proficient","Could teach it"];

  const highlight = (line) => {
    const kws = ["SELECT","FROM","WHERE","JOIN","ON","GROUP BY","HAVING","ORDER BY","CASE","WHEN","THEN","ELSE","END","AND","OR","AS","IN","OVER","PARTITION BY","ROUND","SUM","AVG","NTILE","LIKE","NOT","COUNT"];
    let out = line.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
    kws.forEach(k => { out = out.replace(new RegExp(`\\b${k}\\b`,"g"), `<span style="color:#a78bfa;font-weight:800">${k}</span>`); });
    out = out.replace(/\/\*[\s\S]*?\*\//g, m => `<span style="color:#4b5563;font-style:italic">${m}</span>`);
    out = out.replace(/'[^']*'/g, m => `<span style="color:#86efac">${m}</span>`);
    out = out.replace(/\b(\d+(\.\d+)?)\b/g, m => `<span style="color:#fbbf24">${m}</span>`);
    return out;
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Segoe UI', system-ui, sans-serif", overflowX: "hidden" }}>

      {/* Cursor glow */}
      <div style={{ position: "fixed", pointerEvents: "none", zIndex: 9999, left: mouse.x - 200, top: mouse.y - 200, width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle,rgba(99,102,241,0.1) 0%,transparent 70%)", transition: "left 0.25s,top 0.25s" }} />

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes blink { 0%,49%{opacity:1} 50%,100%{opacity:0} }
        @keyframes gradShift { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        @keyframes flowDot { 0%{left:-8px} 100%{left:100%} }
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:5px} ::-webkit-scrollbar-track{background:${C.bg}} ::-webkit-scrollbar-thumb{background:rgba(99,102,241,0.35);border-radius:3px}
      `}</style>

      {/* ── NAV ── */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: scrolled ? "12px 40px" : "22px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", background: scrolled ? "rgba(4,4,13,0.92)" : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? `1px solid ${C.border}` : "none", transition: "all 0.4s" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: `linear-gradient(135deg,${C.indigo},${C.violet})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>🔍</div>
          <span style={{ fontWeight: 900, fontSize: 12, letterSpacing: "0.18em", textTransform: "uppercase" }}>Raúl Ocaña</span>
        </div>
        <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
          {["Pipeline","Experience","SQL Lab","Skills","Contact"].map(l => (
            <a key={l} href={`#${l.toLowerCase().replace(" ","-")}`}
              style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.2em", color: C.muted, textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={e => e.target.style.color = C.text}
              onMouseLeave={e => e.target.style.color = C.muted}>{l}</a>
          ))}
          <a href="#contact" style={{ padding: "9px 18px", background: C.indigo, color: C.text, borderRadius: 8, fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.15em", textDecoration: "none", transition: "background 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.background = "#4f46e5"}
            onMouseLeave={e => e.currentTarget.style.background = C.indigo}>
            Let's Talk
          </a>
        </div>
      </nav>

      {/* ══════ HERO ══════ */}
      <section style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", padding: "120px 48px 80px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(255,255,255,0.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.018) 1px,transparent 1px)`, backgroundSize: "56px 56px", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "20%", left: "30%", width: 700, height: 700, borderRadius: "50%", background: `radial-gradient(circle,rgba(99,102,241,0.13),transparent 65%)`, filter: "blur(70px)", pointerEvents: "none" }} />

        <div style={{ maxWidth: 1100, margin: "0 auto", width: "100%", position: "relative", zIndex: 1, animation: "fadeUp 1s ease" }}>

          {/* Status badge */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 44, padding: "6px 14px", borderRadius: 20, background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)" }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: C.emerald, display: "inline-block", animation: "pulse 2s infinite" }} />
            <span style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.3em", color: C.emerald }}>Open to Roles · Mexico · Remote</span>
          </div>

          {/* Name */}
          <div style={{ fontSize: "clamp(14px,2vw,22px)", fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.25em", marginBottom: 14 }}>Raúl Alejandro Ocaña Estrada</div>

          {/* Typed headline */}
          <div style={{ fontSize: "clamp(46px,7.5vw,108px)", fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.025em", lineHeight: 0.88, marginBottom: 28 }}>
            <span style={{ background: `linear-gradient(135deg,${C.indigo},${C.violet},${C.lavender})`, backgroundSize: "200% 200%", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: "gradShift 4s ease infinite" }}>
              {typed}
            </span>
            <span style={{ color: C.indigo, animation: "blink 1s step-end infinite" }}>|</span>
          </div>

          {/* Core philosophy — his actual words */}
          <div style={{ maxWidth: 560, marginBottom: 36 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 20 }}>
              <div style={{ width: 40, height: 2, background: `linear-gradient(90deg,${C.indigo},transparent)`, marginTop: 12, flexShrink: 0 }} />
              <p style={{ fontSize: 20, fontWeight: 300, color: "rgba(255,255,255,0.75)", lineHeight: 1.6, fontStyle: "italic" }}>
                "I connect dots nobody would notice have a relationship — I understand the world through the psychology behind the patterns."
              </p>
            </div>
            <p style={{ fontSize: 15, color: C.muted, lineHeight: 1.85, paddingLeft: 54, fontWeight: 300 }}>
              Data Architect with a background in Supply Chain. I see relationships between data that others overlook — in supplier behavior, in processes, in people. Currently building a full data department architecture from scratch for a company in New Zealand.
            </p>
          </div>

          {/* Tags */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 40, paddingLeft: 54 }}>
            {["SQL · Proficient","SAP ECC · Proficient","Excel/VBA · Proficient","Six Sigma · Proficient","Power BI · Learning","Python · Learning"].map(t => {
              const isLearning = t.includes("Learning");
              return (
                <span key={t} style={{ padding: "5px 12px", borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", background: isLearning ? "rgba(251,191,36,0.08)" : `rgba(99,102,241,0.1)`, border: `1px solid ${isLearning ? "rgba(251,191,36,0.2)" : "rgba(99,102,241,0.25)"}`, color: isLearning ? C.amber : C.lavender }}>
                  {t}
                </span>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <a href="#pipeline" style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 28px", background: `linear-gradient(135deg,${C.indigo},${C.violet})`, color: C.text, borderRadius: 12, fontWeight: 800, fontSize: 13, textDecoration: "none", boxShadow: `0 16px 40px rgba(99,102,241,0.3)`, transition: "all 0.3s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.04)"; e.currentTarget.style.boxShadow = `0 20px 50px rgba(99,102,241,0.45)`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = `0 16px 40px rgba(99,102,241,0.3)`; }}>
              🔍 See How I Think
            </a>
            <a href={`https://wa.me/4915774010314`} target="_blank" rel="noreferrer"
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 28px", background: C.surface, border: `1px solid ${C.border}`, color: C.text, borderRadius: 12, fontWeight: 700, fontSize: 13, textDecoration: "none", transition: "all 0.3s" }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.08)"}
              onMouseLeave={e => e.currentTarget.style.background = C.surface}>
              💬 WhatsApp Me
            </a>
          </div>
        </div>

        <div style={{ position: "absolute", bottom: 28, left: "50%", transform: "translateX(-50%)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.3em", color: C.dim, animation: "pulse 2.5s infinite" }}>↓ scroll</div>
      </section>

      {/* ══════ STATS ══════ */}
      <div ref={statsRef} style={{ borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, background: "rgba(255,255,255,0.015)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)" }}>
          <StatCard val={2} suffix=" Degrees" label="Germany & Mexico" started={statsInView} />
          <StatCard val={2} suffix=" Countries" label="Lived & Worked" started={statsInView} />
          <StatCard val={4} suffix="/5" label="SQL Proficiency" started={statsInView} />
          <StatCard val={1} suffix=" Dept." label="Building From Scratch · NZ" started={statsInView} />
        </div>
      </div>

      {/* ══════ HOW I THINK — PIPELINE ══════ */}
      <section id="pipeline" style={{ padding: "88px 48px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ marginBottom: 52 }}>
            <div style={{ fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.3em", color: C.indigo, marginBottom: 10 }}>Interactive · Click any stage</div>
            <h2 style={{ fontSize: 42, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 16 }}>How I Think<br/>Through Data.</h2>
            <p style={{ fontSize: 14, color: C.muted, maxWidth: 500, lineHeight: 1.8, fontWeight: 300 }}>My process isn't just technical — it starts with pattern recognition before the first line of SQL. Click each stage to understand how I approach a data problem.</p>
          </div>

          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12, justifyContent: "center", marginBottom: 36 }}>
            {PIPELINE.map((node, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <PipelineNode {...node} active={pipeStep >= i} onClick={() => { setPipeStep(i); setPipeInfo(node.info); }} />
                {i < PIPELINE.length - 1 && <Arrow active={pipeStep > i} />}
              </div>
            ))}
          </div>

          <div style={{ minHeight: 100, padding: 28, borderRadius: 16, background: `rgba(99,102,241,0.06)`, border: `1px solid rgba(99,102,241,0.18)`, transition: "all 0.4s" }}>
            {pipeInfo ? (
              <>
                <div style={{ fontSize: 13, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.15em", color: C.lavender, marginBottom: 8 }}>{pipeInfo.title}</div>
                <p style={{ fontSize: 14, color: "rgba(255,255,255,0.55)", lineHeight: 1.8, fontWeight: 300 }}>{pipeInfo.body}</p>
              </>
            ) : (
              <p style={{ fontSize: 14, color: C.dim, lineHeight: 1.8, fontWeight: 300 }}>👆 Click any stage above — each one reveals how I think at that layer of the process.</p>
            )}
          </div>

          <div style={{ marginTop: 14, height: 2, background: C.border, borderRadius: 1, overflow: "hidden" }}>
            <div style={{ height: "100%", background: `linear-gradient(90deg,${C.indigo},${C.violet})`, width: `${((pipeStep + 1) / PIPELINE.length) * 100}%`, transition: "width 1.2s ease", borderRadius: 1 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
            <span style={{ fontSize: 9, color: C.dim, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.2em" }}>Raw Data</span>
            <span style={{ fontSize: 9, color: C.dim, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.2em" }}>Changed Behavior</span>
          </div>
        </div>
      </section>

      {/* ══════ EXPERIENCE ══════ */}
      <section id="experience" style={{ padding: "88px 48px", borderTop: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 64 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.3em", color: C.indigo, marginBottom: 16 }}>Click to expand</div>
            <h2 style={{ fontSize: 42, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 20 }}>Where I've<br/>Applied It.</h2>
            <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.8, fontWeight: 300, marginBottom: 36 }}>Two real roles where I used pattern recognition to find what the data wasn't saying out loud.</p>
            <div style={{ padding: 24, borderRadius: 16, background: `linear-gradient(135deg,${C.indigo},#4f46e5)`, boxShadow: `0 20px 48px rgba(99,102,241,0.28)` }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.2em", color: "rgba(255,255,255,0.6)", marginBottom: 12 }}>Next Chapter</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.text, lineHeight: 1.6 }}>Building a full data department architecture — from collection strategy to insight delivery — for a company in New Zealand. 🇳🇿</div>
            </div>
          </div>
          <div style={{ paddingTop: 8 }}>
            {EXPERIENCE.map((job, i) => (
              <TimelineItem key={i} job={job} active={activeJob === i} onClick={() => setActiveJob(activeJob === i ? -1 : i)} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════ SQL LAB ══════ */}
      <section id="sql-lab" style={{ padding: "88px 48px", background: "rgba(2,2,10,0.7)", borderTop: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ marginBottom: 44 }}>
            <div style={{ fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.3em", color: C.indigo, marginBottom: 12 }}>SQL · Switch tabs to explore</div>
            <h2 style={{ fontSize: 42, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.02em", marginBottom: 10 }}>Queries That<br/>Find Patterns.</h2>
            <p style={{ fontSize: 14, color: C.muted, fontWeight: 300, lineHeight: 1.7 }}>Each query below is designed to surface a hidden relationship — not just retrieve data.</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "190px 1fr", gap: 20 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {Object.keys(SQL_TABS).map(tab => (
                <button key={tab} onClick={() => setSqlTab(tab)}
                  style={{ padding: "14px 16px", borderRadius: 10, fontWeight: 900, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.18em", cursor: "pointer", border: "none", background: sqlTab === tab ? C.indigo : "rgba(255,255,255,0.03)", color: sqlTab === tab ? C.text : C.muted, boxShadow: sqlTab === tab ? `0 8px 24px rgba(99,102,241,0.28)` : "none", transition: "all 0.3s", textAlign: "left" }}>
                  {tab}
                </button>
              ))}
              <div style={{ marginTop: 12, padding: 16, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12 }}>
                <div style={{ fontSize: 9, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.25em", color: C.indigo, marginBottom: 8 }}>Why this query?</div>
                <p style={{ fontSize: 11, color: C.muted, lineHeight: 1.7, fontWeight: 300 }}>{SQL_TABS[sqlTab].desc}</p>
              </div>
            </div>
            <div style={{ borderRadius: 18, overflow: "hidden", border: `1px solid ${C.border}`, boxShadow: "0 24px 56px rgba(0,0,0,0.5)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(255,255,255,0.04)", padding: "11px 20px", borderBottom: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", gap: 6 }}>
                  {["#ef4444","#f59e0b","#10b981"].map((c,i) => <div key={i} style={{ width: 11, height: 11, borderRadius: "50%", background: c, opacity: 0.7 }} />)}
                </div>
                <span style={{ fontSize: 10, fontFamily: "monospace", color: C.dim }}>{sqlTab.toLowerCase()}_patterns.sql</span>
                <span style={{ fontSize: 8, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.2em", color: C.indigo }}>SQL</span>
              </div>
              <div style={{ background: "#03030f", padding: "24px 20px", minHeight: 340, overflowX: "auto" }}>
                <pre style={{ fontFamily: "monospace", fontSize: 12.5, lineHeight: 1.9, margin: 0 }}>
                  {SQL_TABS[sqlTab].code.split("\n").map((line, i) => (
                    <div key={i} style={{ display: "flex", gap: 16 }}>
                      <span style={{ userSelect: "none", color: "rgba(255,255,255,0.1)", textAlign: "right", minWidth: 18, flexShrink: 0, fontSize: 11 }}>{i + 1}</span>
                      <span dangerouslySetInnerHTML={{ __html: highlight(line) }} />
                    </div>
                  ))}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ SKILLS ══════ */}
      <section id="skills" style={{ padding: "88px 48px", borderTop: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>
          <div ref={radarRef}>
            <div style={{ fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.3em", color: C.indigo, marginBottom: 16 }}>Hover the nodes · Honest self-assessment</div>
            <h2 style={{ fontSize: 42, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 20 }}>Where I<br/>Stand.</h2>
            <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.8, fontWeight: 300, marginBottom: 24 }}>No inflated numbers. SQL, SAP, Excel and Six Sigma are where I'm genuinely proficient. Power BI and Python are honest works in progress.</p>
            {hoveredSkill !== null && (
              <div style={{ padding: "14px 20px", borderRadius: 12, background: `rgba(99,102,241,0.1)`, border: `1px solid rgba(99,102,241,0.25)` }}>
                <div style={{ fontSize: 13, fontWeight: 900, color: C.lavender, marginBottom: 6 }}>{SKILLS[hoveredSkill].label}</div>
                <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)", overflow: "hidden", marginBottom: 6 }}>
                  <div style={{ height: "100%", width: `${SKILLS[hoveredSkill].val}%`, background: `linear-gradient(90deg,${C.indigo},${C.lavender})`, borderRadius: 2, transition: "width 0.6s ease" }} />
                </div>
                <div style={{ fontSize: 11, color: C.muted }}>{SKILLS[hoveredSkill].val}% — {SKILLS[hoveredSkill].val >= 75 ? "Proficient" : SKILLS[hoveredSkill].val >= 50 ? "Working knowledge" : "Actively learning"}</div>
              </div>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            {radarInView && <SkillRadar skills={SKILLS} hovered={hoveredSkill} onHover={setHoveredSkill} />}
          </div>
        </div>

        {/* Tech stack grid */}
        <div style={{ maxWidth: 1100, margin: "48px auto 0", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
          {[
            { label: "SQL / T-SQL", icon: "💾", status: "proficient" },
            { label: "SAP ECC / MM", icon: "🗄️", status: "proficient" },
            { label: "Excel / VBA", icon: "📋", status: "proficient" },
            { label: "Lean Six Sigma", icon: "⚙️", status: "proficient" },
            { label: "Power BI", icon: "📊", status: "learning" },
            { label: "Python", icon: "🐍", status: "learning" },
            { label: "Microsoft Fabric", icon: "☁️", status: "learning" },
            { label: "Systems Thinking", icon: "🔍", status: "proficient" },
          ].map(({ label, icon, status }, i) => {
            const isLearning = status === "learning";
            return (
              <div key={i} style={{ padding: "18px 14px", borderRadius: 12, background: C.surface, border: `1px solid ${isLearning ? "rgba(251,191,36,0.12)" : C.border}`, textAlign: "center", transition: "all 0.3s", cursor: "default" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.background = isLearning ? "rgba(251,191,36,0.06)" : "rgba(99,102,241,0.1)"; e.currentTarget.style.borderColor = isLearning ? "rgba(251,191,36,0.3)" : "rgba(99,102,241,0.35)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.background = C.surface; e.currentTarget.style.borderColor = isLearning ? "rgba(251,191,36,0.12)" : C.border; }}>
                <div style={{ fontSize: 20, marginBottom: 6 }}>{icon}</div>
                <div style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: isLearning ? C.amber : C.muted, marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 9, color: isLearning ? "rgba(251,191,36,0.5)" : C.dim, textTransform: "uppercase", letterSpacing: "0.15em", fontWeight: 700 }}>{isLearning ? "Learning" : "Proficient"}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ══════ EDUCATION ══════ */}
      <section id="education" style={{ padding: "72px 48px", borderTop: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.3em", color: C.indigo, marginBottom: 16 }}>Background</div>
          <h2 style={{ fontSize: 42, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 36 }}>Binational<br/>Foundation.</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
            {[
              { icon: "🎓", flag: "Germany 🇩🇪", uni: "TH Würzburg-Schweinfurt", degree: "Bachelor in Logistics", note: "Completed" },
              { icon: "🏛️", flag: "Mexico 🇲🇽", uni: "Tec de Monterrey", degree: "Bachelor in International Business", note: "Completed" },
            ].map(({ icon, flag, uni, degree, note }, i) => (
              <div key={i} style={{ padding: 28, borderRadius: 18, background: C.surface, border: `1px solid ${C.border}`, transition: "all 0.3s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.4)"; e.currentTarget.style.transform = "translateY(-4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.transform = "translateY(0)"; }}>
                <div style={{ fontSize: 28, marginBottom: 14 }}>{icon}</div>
                <div style={{ fontSize: 9, color: C.indigo, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.25em", marginBottom: 6 }}>{flag}</div>
                <h4 style={{ fontSize: 15, fontWeight: 900, textTransform: "uppercase", color: C.text, marginBottom: 4 }}>{uni}</h4>
                <p style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>{degree}</p>
                <span style={{ fontSize: 9, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.2em", color: C.emerald, background: "rgba(52,211,153,0.1)", padding: "3px 8px", borderRadius: 6 }}>{note}</span>
              </div>
            ))}
            <div style={{ padding: 28, borderRadius: 18, background: C.surface, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 28, marginBottom: 14 }}>🌐</div>
              <div style={{ fontSize: 9, color: C.indigo, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.25em", marginBottom: 14 }}>Languages</div>
              {[
                { f: "🇲🇽", l: "Spanish", v: "Native" },
                { f: "🇺🇸", l: "English", v: "Advanced" },
                { f: "🇩🇪", l: "German", v: "A2 · Growing" },
              ].map(({ f, l, v }) => (
                <div key={l} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
                  <span style={{ fontSize: 13 }}>{f} <span style={{ fontSize: 12, fontWeight: 700, color: C.text }}>{l}</span></span>
                  <span style={{ fontSize: 10, color: C.muted }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* The human side */}
          <div style={{ marginTop: 20, padding: 32, borderRadius: 18, background: `rgba(99,102,241,0.06)`, border: `1px solid rgba(99,102,241,0.15)` }}>
            <div style={{ fontSize: 9, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.3em", color: C.indigo, marginBottom: 14 }}>The Human Behind the Data</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <div>
                <p style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", lineHeight: 1.8, fontWeight: 300, fontStyle: "italic" }}>
                  "Being binational means understanding two opposite worlds — the warmth and drive of Mexico with the discipline and joy of German work culture. I can bridge people who are essentially opposites."
                </p>
              </div>
              <div>
                <p style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", lineHeight: 1.8, fontWeight: 300, fontStyle: "italic" }}>
                  "I love human interaction and I'm suspicious of digitalization for its own sake. That's actually what makes me good at data architecture — I never lose sight of the human decision at the end of the pipeline."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ CONTACT ══════ */}
      <section id="contact" style={{ padding: "96px 48px", position: "relative", overflow: "hidden", borderTop: `1px solid ${C.border}` }}>
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: "70%", height: 400, background: `radial-gradient(ellipse at 50% 0%,rgba(99,102,241,0.13),transparent 65%)`, pointerEvents: "none" }} />
        <div style={{ maxWidth: 640, margin: "0 auto", textAlign: "center", position: "relative" }}>
          <div style={{ fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.3em", color: C.indigo, marginBottom: 18 }}>Let's Connect</div>
          <h2 style={{ fontSize: "clamp(44px,7vw,90px)", fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.025em", lineHeight: 0.9, marginBottom: 20 }}>See a<br/>Pattern?</h2>
          <p style={{ fontSize: 15, color: C.muted, lineHeight: 1.85, marginBottom: 48, fontWeight: 300, maxWidth: 440, margin: "0 auto 48px" }}>
            If you're looking for someone who can find the connections in your data that nobody else noticed — let's talk.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
            {[
              { icon: "✉️", label: "Email", sub: "rau.ocana@gmail.com", href: "mailto:rau.ocana@gmail.com" },
              { icon: "💼", label: "LinkedIn", sub: "Raúl Alejandro Ocaña", href: "https://www.linkedin.com/in/raúl-alejandro-ocaña-estrada-75b5791b9" },
            ].map(({ icon, label, sub, href }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, padding: "16px 22px", borderRadius: 16, textDecoration: "none", transition: "all 0.3s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.5)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.transform = "translateY(0)"; }}>
                <span style={{ fontSize: 22 }}>{icon}</span>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontSize: 9, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.25em", color: C.muted }}>{label}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{sub}</div>
                </div>
              </a>
            ))}
          </div>
          <a href="https://wa.me/4915774010314" target="_blank" rel="noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "16px 40px", background: `linear-gradient(135deg,${C.indigo},${C.violet})`, color: C.text, borderRadius: 14, fontWeight: 900, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.18em", textDecoration: "none", boxShadow: `0 20px 48px rgba(99,102,241,0.28)`, transition: "all 0.3s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.05)"; e.currentTarget.style.boxShadow = `0 28px 56px rgba(99,102,241,0.45)`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = `0 20px 48px rgba(99,102,241,0.28)`; }}>
            💬 Chat via WhatsApp
          </a>
        </div>
      </section>

      <footer style={{ padding: "22px 48px", background: "#020208", borderTop: `1px solid ${C.border}`, textAlign: "center" }}>
        <p style={{ fontSize: 9, color: "rgba(255,255,255,0.15)", textTransform: "uppercase", letterSpacing: "0.3em", fontWeight: 800 }}>
          © {new Date().getFullYear()} Raúl Alejandro Ocaña Estrada · Data Architect · Mexico
        </p>
      </footer>
    </div>
  );
}
