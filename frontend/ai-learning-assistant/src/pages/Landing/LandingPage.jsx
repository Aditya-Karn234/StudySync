import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  MessageSquare, FileText, Layers, ClipboardList,
  BarChart3, Upload, Sparkles, TrendingUp, Menu, X,
  ArrowRight, ChevronDown, Zap, Brain, BookOpen,
} from "lucide-react";

// ─── Fonts & palette ──────────────────────────────────────────────────────────
const G = { fontFamily: "'Space Grotesk', sans-serif" };   // display / headings
const B = { fontFamily: "'DM Sans', sans-serif" };          // body / UI
const M = { fontFamily: "'JetBrains Mono', monospace" };    // mono accents

// Palette
const C = {
  bg:     "#04080F",   // deep space
  surf:   "#080E1A",   // card surface
  elev:   "#0C1524",   // elevated
  cyan:   "#00D4FF",   // electric primary
  cyanD:  "#0099BB",   // dim cyan
  violet: "#9B5DE5",   // accent
  gold:   "#FFB800",   // highlight
  white:  "#EEF5FF",   // near white
  muted:  "#6B90A8",   // secondary text
  dim:    "#273D52",   // very dim
  border: "#0E2035",   // subtle border
};

// ─── Global CSS (keyframes + utilities) ───────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    @keyframes aurora1 {
      0%   { transform: translate(0%,   0%) scale(1);    opacity: .30; }
      33%  { transform: translate(8%,  -5%) scale(1.12); opacity: .38; }
      66%  { transform: translate(-6%,  8%) scale(0.95); opacity: .25; }
      100% { transform: translate(0%,   0%) scale(1);    opacity: .30; }
    }
    @keyframes aurora2 {
      0%   { transform: translate(0%,  0%) scale(1);    opacity: .22; }
      40%  { transform: translate(-10%, 6%) scale(1.15); opacity: .30; }
      80%  { transform: translate(5%, -8%) scale(0.9);  opacity: .18; }
      100% { transform: translate(0%,  0%) scale(1);    opacity: .22; }
    }
    @keyframes aurora3 {
      0%   { transform: translate(0%,  0%) scale(1);    opacity: .18; }
      50%  { transform: translate(12%, 10%) scale(1.2); opacity: .26; }
      100% { transform: translate(0%,  0%) scale(1);    opacity: .18; }
    }

    @keyframes floatUp {
      0%   { transform: translateY(0)   scale(1);   opacity: 0; }
      10%  { opacity: 1; }
      90%  { opacity: .6; }
      100% { transform: translateY(-120vh) scale(.5); opacity: 0; }
    }

    @keyframes pulseGlow {
      0%, 100% { box-shadow: 0 0 20px rgba(0,212,255,.25), 0 0 40px rgba(0,212,255,.10); }
      50%       { box-shadow: 0 0 30px rgba(0,212,255,.45), 0 0 60px rgba(0,212,255,.20); }
    }

    @keyframes gradBorder {
      0%   { background-position: 0% 50%; }
      50%  { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    @keyframes shimmerText {
      0%   { background-position: -200% center; }
      100% { background-position: 200% center; }
    }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(28px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeInLeft {
      from { opacity: 0; transform: translateX(-32px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes fadeInRight {
      from { opacity: 0; transform: translateX(32px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(.88); }
      to   { opacity: 1; transform: scale(1); }
    }
    @keyframes blink {
      0%,100% { opacity: 1; } 50% { opacity: 0; }
    }
    @keyframes scanLine {
      0%   { top: 0; }
      100% { top: 100%; }
    }
    @keyframes spinSlow {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }
    @keyframes drawLine {
      from { width: 0; }
      to   { width: 100%; }
    }

    .reveal-hidden { opacity: 0; transform: translateY(30px); transition: opacity .7s ease, transform .7s ease; }
    .reveal-visible { opacity: 1; transform: translateY(0); }

    .card-reveal-hidden { opacity: 0; transform: translateY(40px) scale(.97); transition: opacity .6s ease, transform .6s ease; }
    .card-reveal-visible { opacity: 1; transform: translateY(0) scale(1); }

    ::selection { background: rgba(0,212,255,.25); color: #fff; }
    html { scroll-behavior: smooth; }
  `}</style>
);

// ─── Scroll reveal hook ───────────────────────────────────────────────────────
function useScrollReveal(rootMargin = "-60px") {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("reveal-visible");
          obs.unobserve(el);
        }
      },
      { rootMargin }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [rootMargin]);
  return ref;
}

// ─── Aurora animated background ──────────────────────────────────────────────
const Aurora = () => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
    {/* blob 1 — cyan */}
    <div style={{
      position: "absolute", top: "5%", left: "25%",
      width: 1000, height: 1000, borderRadius: "50%",
      background: `radial-gradient(circle, ${C.cyan}50 0%, ${C.cyan}18 40%, transparent 70%)`,
      animation: "aurora1 18s ease-in-out infinite",
      transformOrigin: "center",
      filter: "blur(8px)",
    }} />
    {/* blob 2 — violet */}
    <div style={{
      position: "absolute", bottom: "0%", right: "15%",
      width: 800, height: 800, borderRadius: "50%",
      background: `radial-gradient(circle, ${C.violet}42 0%, ${C.violet}15 40%, transparent 70%)`,
      animation: "aurora2 22s ease-in-out infinite",
      transformOrigin: "center",
      filter: "blur(6px)",
    }} />
    {/* blob 3 — gold */}
    <div style={{
      position: "absolute", top: "55%", left: "-8%",
      width: 650, height: 650, borderRadius: "50%",
      background: `radial-gradient(circle, ${C.gold}30 0%, ${C.gold}10 40%, transparent 70%)`,
      animation: "aurora3 26s ease-in-out infinite",
      transformOrigin: "center",
      filter: "blur(4px)",
    }} />
    {/* fine grid */}
    <div style={{
      position: "absolute", inset: 0, opacity: .028,
      backgroundImage: `linear-gradient(${C.cyan} 1px,transparent 1px),linear-gradient(90deg,${C.cyan} 1px,transparent 1px)`,
      backgroundSize: "52px 52px",
    }} />
    {/* vignette */}
    <div style={{
      position: "absolute", inset: 0,
      background: `radial-gradient(ellipse 80% 60% at 50% 0%, transparent 40%, ${C.bg} 100%)`,
    }} />
  </div>
);

// ─── Floating particles ───────────────────────────────────────────────────────
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${5 + Math.random() * 90}%`,
  size: 2 + Math.random() * 3,
  delay: Math.random() * 14,
  duration: 12 + Math.random() * 16,
  color: i % 3 === 0 ? C.cyan : i % 3 === 1 ? C.violet : C.gold,
}));

const Particles = () => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
    {PARTICLES.map(p => (
      <div key={p.id} style={{
        position: "absolute",
        bottom: "-10px",
        left: p.left,
        width: p.size,
        height: p.size,
        borderRadius: "50%",
        background: p.color,
        boxShadow: `0 0 ${p.size * 4}px ${p.color}`,
        animation: `floatUp ${p.duration}s ${p.delay}s ease-in infinite`,
        opacity: 0,
      }} />
    ))}
  </div>
);

// ─── Typewriter headline ──────────────────────────────────────────────────────
const WORDS = ["Flashcards.", "Quizzes.", "Summaries.", "Insights.", "Mastery."];
const Typewriter = () => {
  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const target = WORDS[idx];
    if (!deleting) {
      if (shown.length < target.length) {
        const t = setTimeout(() => setShown(target.slice(0, shown.length + 1)), 65);
        return () => clearTimeout(t);
      } else {
        // pause then start deleting
        const t = setTimeout(() => setDeleting(true), 1600);
        return () => clearTimeout(t);
      }
    } else {
      if (shown.length > 0) {
        const t = setTimeout(() => setShown(shown.slice(0, -1)), 38);
        return () => clearTimeout(t);
      } else {
        const t = setTimeout(() => { setDeleting(false); setIdx(i => (i + 1) % WORDS.length); }, 120);
        return () => clearTimeout(t);
      }
    }
  }, [shown, deleting, idx]);

  return (
    <span style={{
      background: `linear-gradient(100deg, ${C.cyan} 0%, ${C.violet} 60%, ${C.cyan} 100%)`,
      backgroundSize: "200% auto",
      WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
      backgroundClip: "text",
      animation: "shimmerText 3s linear infinite",
      display: "inline-block",
      minWidth: "1ch",
    }}>
      {shown}
      <span style={{ color: C.cyan, animation: "blink .75s step-end infinite", WebkitTextFillColor: C.cyan }}>|</span>
    </span>
  );
};

// ─── Magnetic CTA button ──────────────────────────────────────────────────────
const MagneticBtn = ({ to, variant = "primary", children, onClick }) => {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hov, setHov] = useState(false);
  const [act, setAct] = useState(false);

  const onMove = useCallback((e) => {
    const r = ref.current.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    setPos({ x: (e.clientX - cx) * 0.28, y: (e.clientY - cy) * 0.28 });
  }, []);
  const onLeave = () => { setPos({ x: 0, y: 0 }); setHov(false); setAct(false); };

  const isPrimary = variant === "primary";
  const style = {
    position: "relative",
    display: "inline-flex", alignItems: "center", gap: 10,
    padding: isPrimary ? "15px 32px" : "14px 30px",
    borderRadius: 14,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    textDecoration: "none",
    letterSpacing: ".01em",
    transform: `translate(${pos.x}px, ${pos.y}px) scale(${act ? .96 : hov ? 1.03 : 1})`,
    transition: hov ? "transform .15s ease" : "transform .4s cubic-bezier(.34,1.56,.64,1)",
    overflow: "hidden",
    ...(isPrimary ? {
      ...G,
      color: C.bg,
      background: `linear-gradient(135deg, ${C.cyan} 0%, #00A8CC 100%)`,
      border: "none",
      animation: "pulseGlow 3s ease-in-out infinite",
    } : {
      ...B,
      color: hov ? C.cyan : C.muted,
      background: hov ? "rgba(0,212,255,.07)" : "transparent",
      border: `1px solid ${hov ? "rgba(0,212,255,.35)" : C.border}`,
    }),
  };

  const inner = (
    <span ref={ref}
      style={style}
      onMouseMove={onMove}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={onLeave}
      onMouseDown={() => setAct(true)}
      onMouseUp={() => setAct(false)}
      onClick={onClick}
    >
      {isPrimary && (
        <span style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,.18) 50%, transparent 100%)",
          transform: hov ? "translateX(100%)" : "translateX(-100%)",
          transition: "transform .5s ease",
        }} />
      )}
      {children}
    </span>
  );

  return to ? <Link to={to} style={{ textDecoration: "none" }}>{inner}</Link> : inner;
};

// ─── Logo brand lockup ────────────────────────────────────────────────────────
const LogoBrand = () => {
  const [hov, setHov] = useState(false);
  return (
    <Link to="/"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
      <img
        src="/logo.svg"
        alt="StudySync"
        style={{
          height: 34, width: 34, display: "block",
          transform: hov ? "scale(1.08)" : "scale(1)",
          transition: "transform .25s cubic-bezier(.34,1.56,.64,1)",
          filter: hov ? `drop-shadow(0 0 8px ${C.cyan}60)` : "none",
        }}
      />
      <span style={{
        ...G, fontSize: 17, fontWeight: 700, letterSpacing: "-.03em",
        color: C.white, transition: "opacity .2s ease",
        opacity: hov ? 0.85 : 1,
      }}>
        Study<span style={{ color: C.cyan }}>Sync</span>
      </span>
    </Link>
  );
};

// ─── Navbar ───────────────────────────────────────────────────────────────────
const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const scrollTo = id => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      transition: "background .3s ease, border-color .3s ease",
      background: scrolled ? "rgba(4,8,15,.88)" : "transparent",
      backdropFilter: scrolled ? "blur(20px) saturate(1.4)" : "none",
      borderBottom: `1px solid ${scrolled ? "rgba(0,212,255,.10)" : "transparent"}`,
    }}>
      <div style={{ maxWidth: 1320, margin: "0 auto", padding: "0 32px", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* Left group: logo + nav links together */}
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <LogoBrand />
          <div className="hidden md:flex" style={{ gap: 32 }}>
            {[["Features", "features"], ["How It Works", "how-it-works"]].map(([lbl, id]) => (
              <NavLink key={id} onClick={() => scrollTo(id)}>{lbl}</NavLink>
            ))}
          </div>
        </div>

        {/* Right group: CTAs */}
        <div className="hidden md:flex" style={{ gap: 12 }}>
          <MagneticBtn to="/login" variant="ghost">Login</MagneticBtn>
          <MagneticBtn to="/register" variant="primary">Get Started <ArrowRight size={15} /></MagneticBtn>
        </div>

        <button className="md:hidden" onClick={() => setMobileOpen(v => !v)}
          style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", padding: 4 }}>
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div style={{ background: "rgba(4,8,15,.96)", backdropFilter: "blur(20px)", borderTop: `1px solid ${C.border}`, padding: "20px 32px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
          {[["Features", "features"], ["How It Works", "how-it-works"]].map(([lbl, id]) => (
            <NavLink key={id} onClick={() => scrollTo(id)}>{lbl}</NavLink>
          ))}
          <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
            <MagneticBtn to="/login" variant="ghost">Login</MagneticBtn>
            <MagneticBtn to="/register" variant="primary">Get Started</MagneticBtn>
          </div>
        </div>
      )}
    </nav>
  );
};

const NavLink = ({ children, onClick }) => {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        ...B, background: "none", border: "none", cursor: "pointer",
        color: hov ? C.cyan : C.muted, fontSize: 14, fontWeight: 500,
        padding: 0, letterSpacing: ".01em",
        transition: "color .2s ease",
        position: "relative",
      }}>
      {children}
      <span style={{
        position: "absolute", bottom: -2, left: 0, right: 0, height: 1,
        background: C.cyan, transformOrigin: "left",
        transform: hov ? "scaleX(1)" : "scaleX(0)",
        transition: "transform .25s ease",
      }} />
    </button>
  );
};

// ─── Hero ─────────────────────────────────────────────────────────────────────
const Hero = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); }, []);

  // Use CSS transitions (reliable in headless) instead of @keyframe animations
  const anim = (delaySec) => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? "translateY(0)" : "translateY(22px)",
    transition: mounted
      ? `opacity .7s ${delaySec}s cubic-bezier(.22,1,.36,1), transform .7s ${delaySec}s cubic-bezier(.22,1,.36,1)`
      : "none",
  });

  return (
    <section style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", background: C.bg, padding: "120px 32px 80px" }}>
      <Aurora />
      <Particles />

      {/* Glowing top border */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg, transparent, ${C.cyan}55, transparent)` }} />

      <div style={{ position: "relative", zIndex: 10, maxWidth: 860, margin: "0 auto", textAlign: "center" }}>

        {/* Eyebrow */}
        <div style={{ ...anim(.05) }}>
          <span style={{
            ...M, display: "inline-flex", alignItems: "center", gap: 8,
            padding: "6px 16px", borderRadius: 999, marginBottom: 36,
            border: `1px solid rgba(0,212,255,.22)`,
            background: "rgba(0,212,255,.06)",
            color: C.cyan, fontSize: 11, fontWeight: 500, letterSpacing: ".1em", textTransform: "uppercase",
          }}>
            <Zap size={11} />  AI-Powered Learning
          </span>
        </div>

        {/* Main headline — static line */}
        <div style={{ ...anim(.18) }}>
          <h1 style={{
            ...G, fontSize: "clamp(2.6rem, 6.5vw, 5rem)", fontWeight: 700,
            color: C.white, lineHeight: 1.06, letterSpacing: "-.04em",
            marginBottom: 12,
          }}>
            Turn your PDFs into
          </h1>
        </div>

        {/* Typewriter line */}
        <div style={{ ...anim(.32), marginBottom: 28 }}>
          <h1 style={{
            ...G, fontSize: "clamp(2.6rem, 6.5vw, 5rem)", fontWeight: 700,
            lineHeight: 1.06, letterSpacing: "-.04em", minHeight: "1.1em",
          }}>
            <Typewriter />
          </h1>
        </div>

        {/* Sub */}
        <div style={{ ...anim(.45) }}>
          <p style={{
            ...B, fontSize: "clamp(1rem, 2.2vw, 1.15rem)", color: C.muted,
            maxWidth: 560, margin: "0 auto 44px", lineHeight: 1.78, fontWeight: 400,
          }}>
            Upload a document, ask questions, generate summaries, flashcards &amp; quizzes — and track your progress as you learn.
          </p>
        </div>

        {/* CTAs */}
        <div style={{ ...anim(.58), display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", marginBottom: 56 }}>
          <MagneticBtn to="/register" variant="primary">
            Get Started for Free <ArrowRight size={17} />
          </MagneticBtn>
          <MagneticBtn onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })} variant="ghost">
            See Features <ChevronDown size={17} />
          </MagneticBtn>
        </div>

        {/* Pills */}
        <div style={{ ...anim(.68), display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
          {["AI Flashcards", "Smart Quizzes", "PDF Chat", "Auto Summaries", "Progress Tracking"].map(p => (
            <span key={p} style={{
              ...M, fontSize: 11, fontWeight: 400, color: C.dim,
              background: "rgba(255,255,255,.03)",
              border: `1px solid rgba(0,212,255,.08)`,
              padding: "5px 14px", borderRadius: 999,
              letterSpacing: ".03em",
            }}>{p}</span>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div style={{ position: "absolute", bottom: 28, left: "50%", transform: "translateX(-50%)", ...anim(0.9), display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <span style={{ ...M, fontSize: 10, color: C.dim, letterSpacing: ".1em" }}>SCROLL</span>
        <div style={{ width: 1, height: 28, background: `linear-gradient(${C.cyan}, transparent)`, animation: "aurora1 2s ease-in-out infinite" }} />
      </div>
    </section>
  );
};

// ─── Stats bar ────────────────────────────────────────────────────────────────
const STATS = [
  { n: 50000, suffix: "+", label: "Flashcards Generated" },
  { n: 10000, suffix: "+", label: "Quizzes Created" },
  { n: 98,    suffix: "%", label: "Accuracy Rate" },
  { n: 4.9,   suffix: "★", label: "User Rating", decimal: true },
];

function useCounter(target, decimal, started) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    const duration = 1600;
    const start = performance.now();
    const raf = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(decimal ? +(target * ease).toFixed(1) : Math.round(target * ease));
      if (p < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [started, target, decimal]);
  return val;
}

const StatItem = ({ n, suffix, label, decimal, started }) => {
  const val = useCounter(n, decimal, started);
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{
        ...G, fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 700,
        letterSpacing: "-.03em", lineHeight: 1,
        background: `linear-gradient(135deg, ${C.white} 30%, ${C.cyan} 100%)`,
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        backgroundClip: "text", marginBottom: 6,
      }}>
        {decimal ? val.toFixed(1) : val.toLocaleString()}{suffix}
      </div>
      <div style={{ ...B, fontSize: 13, color: C.muted, fontWeight: 400, letterSpacing: ".02em" }}>{label}</div>
    </div>
  );
};

const StatsBar = () => {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStarted(true); obs.disconnect(); } }, { rootMargin: "-80px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref} style={{ background: C.surf, borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, padding: "52px 32px" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 32 }}>
        {STATS.map((s, i) => (
          <StatItem key={i} {...s} started={started} />
        ))}
      </div>
    </section>
  );
};

// ─── Feature tilt card ────────────────────────────────────────────────────────
const TiltCard = ({ icon: Icon, title, desc, grad, glow, border: bColor, revealDelay }) => {
  const ref = useRef(null);
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hov, setHov] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setTimeout(() => setRevealed(true), revealDelay || 0); obs.disconnect(); }
    }, { rootMargin: "-50px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, [revealDelay]);

  const onMove = (e) => {
    const r = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    setTilt({ x: y * -12, y: x * 12 });
  };

  return (
    <div ref={ref} className={`card-reveal-hidden ${revealed ? "card-reveal-visible" : ""}`} style={{ height: "100%" }}>
      <div
        ref={cardRef}
        onMouseMove={onMove}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => { setTilt({ x: 0, y: 0 }); setHov(false); }}
        style={{
          position: "relative",
          background: hov ? C.elev : C.surf,
          borderRadius: 20,
          padding: "28px 26px 26px",
          border: `1px solid ${hov ? bColor : C.border}`,
          transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) ${hov ? "scale(1.02)" : "scale(1)"}`,
          transition: hov ? "transform .1s ease, box-shadow .25s ease, border-color .2s ease, background .2s ease" : "transform .5s cubic-bezier(.34,1.56,.64,1), box-shadow .3s ease, border-color .3s ease, background .3s ease",
          boxShadow: hov ? `0 20px 60px ${glow}, 0 4px 20px rgba(0,0,0,.4)` : `0 2px 12px rgba(0,0,0,.25)`,
          cursor: "default",
          overflow: "hidden",
          height: "100%",
        }}
      >
        {/* Animated gradient border overlay on hover */}
        {hov && (
          <div style={{
            position: "absolute", inset: 0, borderRadius: 20, pointerEvents: "none",
            background: `linear-gradient(135deg, ${bColor}22, transparent 60%)`,
          }} />
        )}
        {/* Shine sweep on hover */}
        <div style={{
          position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
          background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,.04) 50%, transparent 60%)",
          transform: hov ? "translateX(100%)" : "translateX(-100%)",
          transition: "transform .6s ease",
          pointerEvents: "none",
        }} />

        <div style={{
          width: 48, height: 48, borderRadius: 14, background: grad,
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 20,
          boxShadow: `0 6px 24px ${glow}`,
          transform: hov ? "scale(1.1) translateY(-2px)" : "scale(1)",
          transition: "transform .25s ease",
        }}>
          <Icon size={22} color="#fff" strokeWidth={1.8} />
        </div>

        <h3 style={{ ...G, color: C.white, fontSize: 15, fontWeight: 600, marginBottom: 10, letterSpacing: "-.02em" }}>
          {title}
        </h3>
        <p style={{ ...B, color: C.muted, fontSize: 13.5, lineHeight: 1.72, margin: 0, fontWeight: 400 }}>
          {desc}
        </p>
      </div>
    </div>
  );
};

const FEATURES = [
  { icon: Upload,       title: "PDF Upload & Viewer",   desc: "Upload any academic PDF. StudySync extracts and indexes the content so every AI feature is grounded in your exact material.", grad: "linear-gradient(135deg,#00D4FF,#0288D1)", glow: "rgba(0,212,255,.20)", border: "#00D4FF" },
  { icon: MessageSquare,title: "AI Chat with Document", desc: "Ask questions directly about your document. Get precise answers with context pulled from the exact pages of your PDF.",     grad: "linear-gradient(135deg,#9B5DE5,#7C3AED)", glow: "rgba(155,93,229,.20)", border: "#9B5DE5" },
  { icon: FileText,     title: "Smart Summaries",       desc: "Generate a concise, structured summary of any document in seconds. Cached for instant re-access anytime.",                   grad: "linear-gradient(135deg,#FFB800,#D97706)", glow: "rgba(255,184,0,.20)",  border: "#FFB800" },
  { icon: Layers,       title: "Flashcard Generation",  desc: "Turn your PDFs into spaced-repetition flashcards instantly. Star, review, and track every card's progress.",                grad: "linear-gradient(135deg,#10B981,#059669)", glow: "rgba(16,185,129,.20)", border: "#10B981" },
  { icon: ClipboardList,title: "Quiz Generation",       desc: "Create multiple-choice quizzes with difficulty levels and detailed explanations for every answer.",                         grad: "linear-gradient(135deg,#EF4444,#DC2626)", glow: "rgba(239,68,68,.20)",  border: "#EF4444" },
  { icon: BarChart3,    title: "Progress Dashboard",    desc: "See your learning at a glance — documents studied, quizzes taken, flashcards reviewed, and average scores.",              grad: "linear-gradient(135deg,#00BCD4,#0097A7)", glow: "rgba(0,188,212,.20)",  border: "#00BCD4" },
];

const FeaturesSection = () => {
  const hRef = useScrollReveal();
  return (
    <section id="features" style={{ position: "relative", padding: "100px 32px", background: C.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 70% 40% at 50% 0%, rgba(0,212,255,.06) 0%, transparent 70%)` }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg,transparent,${C.cyan}30,transparent)` }} />

      <div style={{ position: "relative", zIndex: 10, maxWidth: 1200, margin: "0 auto" }}>
        <div ref={hRef} className="reveal-hidden" style={{ textAlign: "center", marginBottom: 72 }}>
          <h2 style={{ ...G, color: C.white, fontSize: "clamp(1.9rem, 4.5vw, 3rem)", fontWeight: 700, lineHeight: 1.14, letterSpacing: "-.04em", marginBottom: 18 }}>
            One workspace.{" "}
            <span style={{
              background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            }}>Infinite learning.</span>
          </h2>
          <p style={{ ...B, color: C.muted, fontSize: 15.5, lineHeight: 1.7, maxWidth: 460, margin: "0 auto", fontWeight: 400 }}>
            Every tool you need to turn passive reading into active, measurable learning.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 20 }}>
          {FEATURES.map((f, i) => <TiltCard key={f.title} {...f} revealDelay={i * 90} />)}
        </div>
      </div>
    </section>
  );
};

// ─── How It Works ─────────────────────────────────────────────────────────────
const STEPS = [
  { n: "01", icon: Upload,     title: "Upload Your PDF",           desc: "Drop in any lecture notes, textbook chapter, or research paper. StudySync extracts and indexes the full content." },
  { n: "02", icon: Sparkles,   title: "AI Does the Heavy Lifting", desc: "Our AI reads your document and creates flashcards, quizzes, and a summary — then stands ready to answer any question you have." },
  { n: "03", icon: TrendingUp, title: "Study, Test & Track",       desc: "Review flashcards, take quizzes, chat with your PDF, and watch your progress grow on your personal dashboard." },
];

const StepCard = ({ n, icon: Icon, title, desc, delay }) => {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  const [hov, setHov] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTimeout(() => setVis(true), delay); obs.disconnect(); } }, { rootMargin: "-60px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);

  return (
    <div ref={ref}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        opacity: vis ? 1 : 0,
        transform: vis ? `translateY(0) scale(${hov ? 1.04 : 1})` : "translateY(36px)",
        transition: "opacity .7s ease, transform .5s cubic-bezier(.34,1.56,.64,1)",
        display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
        padding: "28px 20px",
        borderRadius: 20,
        background: hov ? "rgba(255,184,0,.04)" : "transparent",
        border: `1px solid ${hov ? `${C.gold}28` : "transparent"}`,
        cursor: "default",
      }}>
      {/* Circle */}
      <div style={{ position: "relative", marginBottom: 28 }}>
        {/* Outer glow ring */}
        <div style={{
          position: "absolute", inset: -8, borderRadius: "50%",
          border: `1px solid ${hov ? `${C.gold}55` : `${C.gold}22`}`,
          animation: vis ? "spinSlow 8s linear infinite" : "none",
          transition: "border-color .3s ease",
        }}>
          <div style={{ position: "absolute", top: -1, left: "50%", transform: "translateX(-50%)", width: 6, height: 6, borderRadius: "50%", background: C.gold, boxShadow: `0 0 ${hov ? 14 : 8}px ${C.gold}`, transition: "box-shadow .3s ease" }} />
        </div>
        <div style={{
          width: 88, height: 88, borderRadius: "50%",
          border: `2px solid ${hov ? `${C.gold}70` : `${C.gold}40`}`,
          background: `radial-gradient(circle, ${C.gold}${hov ? "22" : "12"} 0%, transparent 70%)`,
          boxShadow: hov ? `0 0 60px ${C.gold}30, inset 0 1px 0 ${C.gold}30` : `0 0 40px ${C.gold}18, inset 0 1px 0 ${C.gold}20`,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "border-color .3s ease, background .3s ease, box-shadow .3s ease",
          transform: hov ? "scale(1.08)" : "scale(1)",
        }}>
          <span style={{ ...G, color: C.gold, fontSize: 30, fontWeight: 700, letterSpacing: "-.03em" }}>{n}</span>
        </div>
        <div style={{
          position: "absolute", bottom: -3, right: -3, width: 28, height: 28, borderRadius: "50%",
          background: hov ? C.elev : C.surf,
          border: `1px solid ${hov ? "rgba(0,212,255,.5)" : "rgba(0,212,255,.25)"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background .3s ease, border-color .3s ease",
          transform: hov ? "scale(1.15)" : "scale(1)",
        }}>
          <Icon size={13} color={C.cyan} />
        </div>
      </div>

      <h3 style={{ ...G, color: hov ? C.white : C.white, fontSize: 15.5, fontWeight: 600, marginBottom: 12, letterSpacing: "-.02em", transition: "color .2s ease" }}>{title}</h3>
      <p style={{ ...B, color: hov ? "#8AAEC8" : C.muted, fontSize: 13.5, lineHeight: 1.75, maxWidth: 240, margin: 0, fontWeight: 400, transition: "color .2s ease" }}>{desc}</p>
    </div>
  );
};

const HowItWorks = () => {
  const hRef = useScrollReveal();
  return (
    <section id="how-it-works" style={{ position: "relative", padding: "100px 32px", background: C.surf, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 60% 50% at 50% 100%, ${C.gold}08 0%, transparent 70%)` }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg,transparent,${C.gold}30,transparent)` }} />

      <div style={{ position: "relative", zIndex: 10, maxWidth: 1100, margin: "0 auto" }}>
        <div ref={hRef} className="reveal-hidden" style={{ textAlign: "center", marginBottom: 80 }}>
          <p style={{ ...M, color: C.gold, fontSize: 11, fontWeight: 500, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 18 }}>Simple process</p>
          <h2 style={{ ...G, color: C.white, fontSize: "clamp(1.9rem, 4.5vw, 3rem)", fontWeight: 700, lineHeight: 1.14, letterSpacing: "-.04em" }}>
            Up and studying{" "}
            <span style={{ color: C.gold }}>in three steps.</span>
          </h2>
        </div>

        {/* Steps with connector lines */}
        <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 48 }}>
          {/* Connector line — desktop */}
          <div className="hidden md:block" style={{
            position: "absolute", top: 44, left: "16%", right: "16%", height: 1,
            background: `linear-gradient(90deg, ${C.gold}00, ${C.gold}35, ${C.gold}00)`,
            zIndex: 0,
          }} />
          {STEPS.map((s, i) => <StepCard key={s.n} {...s} delay={i * 160} />)}
        </div>

        <div style={{ textAlign: "center", marginTop: 72 }}>
          <MagneticBtn to="/register" variant="primary">
            Start Learning for Free <ArrowRight size={17} />
          </MagneticBtn>
        </div>
      </div>
    </section>
  );
};

// ─── CTA band ─────────────────────────────────────────────────────────────────
const CTABand = () => {
  const ref = useScrollReveal();
  return (
    <section style={{ position: "relative", padding: "80px 32px", overflow: "hidden", background: C.bg }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 80% 100% at 50% 50%, ${C.cyan}0C 0%, transparent 70%)` }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg,transparent,${C.cyan}30,transparent)` }} />
      {/* Decorative rings */}
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 600, height: 600, borderRadius: "50%", border: `1px solid ${C.cyan}08`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 400, height: 400, borderRadius: "50%", border: `1px solid ${C.cyan}10`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 220, height: 220, borderRadius: "50%", border: `1px solid ${C.cyan}18`, pointerEvents: "none" }} />

      <div ref={ref} className="reveal-hidden" style={{ position: "relative", zIndex: 10, textAlign: "center", maxWidth: 600, margin: "0 auto" }}>
        <Brain size={36} color={C.cyan} style={{ marginBottom: 20, filter: `drop-shadow(0 0 12px ${C.cyan}60)` }} />
        <h2 style={{ ...G, color: C.white, fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 700, letterSpacing: "-.04em", lineHeight: 1.18, marginBottom: 16 }}>
          Ready to study smarter?
        </h2>
        <p style={{ ...B, color: C.muted, fontSize: 15, lineHeight: 1.7, marginBottom: 36, fontWeight: 400 }}>
          Join students who have already transformed how they learn. Upload your first PDF — it's free.
        </p>
        <MagneticBtn to="/register" variant="primary">
          Create Free Account <ArrowRight size={16} />
        </MagneticBtn>
      </div>
    </section>
  );
};

// ─── Footer ───────────────────────────────────────────────────────────────────
const FootLink = ({ to, children }) => {
  const [hov, setHov] = useState(false);
  return (
    <Link to={to} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ ...B, color: hov ? C.cyan : "#334155", fontSize: 13, fontWeight: 500, textDecoration: "none", transition: "color .15s ease" }}>
      {children}
    </Link>
  );
};

const Footer = () => (
  <footer style={{ background: "#020610", borderTop: `1px solid ${C.border}`, padding: "28px 32px" }}>
    <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
      <div style={{ display: "flex", gap: 24 }}>
        <FootLink to="/login">Login</FootLink>
        <FootLink to="/register">Register</FootLink>
      </div>
      <p style={{ ...M, color: "#1E3A5F", fontSize: 11, margin: 0, letterSpacing: ".04em" }}>
        Study smarter. Remember longer. Learn anything.
      </p>
    </div>
  </footer>
);

// ─── Root ─────────────────────────────────────────────────────────────────────
const LandingPage = () => (
  <>
    <GlobalStyles />
    <div style={{ minHeight: "100vh", background: C.bg }}>
      <Navbar />
      <Hero />
      <FeaturesSection />
      <HowItWorks />
      <CTABand />
      <Footer />
    </div>
  </>
);

export default LandingPage;
