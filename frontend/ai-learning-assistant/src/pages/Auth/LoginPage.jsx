import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import authService from "../../services/authService";
import { Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

// ─── Design tokens (mirrors LandingPage) ──────────────────────────────────────
const G = { fontFamily: "'Space Grotesk', sans-serif" };
const B = { fontFamily: "'DM Sans', sans-serif" };
const M = { fontFamily: "'JetBrains Mono', monospace" };
const C = {
  bg: "#04080F", surf: "#080E1A", elev: "#0C1524",
  cyan: "#00D4FF", violet: "#9B5DE5", gold: "#FFB800",
  white: "#EEF5FF", muted: "#6B90A8", dim: "#273D52", border: "#0E2035",
};

const Styles = () => (
  <style>{`
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    @keyframes a1 {
      0%,100% { transform: translate(0,0) scale(1);    opacity: .32; }
      50%      { transform: translate(5%,-4%) scale(1.1); opacity: .42; }
    }
    @keyframes a2 {
      0%,100% { transform: translate(0,0) scale(1);     opacity: .22; }
      50%      { transform: translate(-7%,6%) scale(1.12); opacity: .30; }
    }
    @keyframes floatUp {
      0%   { transform: translateY(0); opacity: 0; }
      10%  { opacity: .7; }
      90%  { opacity: .3; }
      100% { transform: translateY(-100vh); opacity: 0; }
    }
    @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes borderPulse {
      0%,100% { opacity: .6; } 50% { opacity: 1; }
    }
    ::selection { background: rgba(0,212,255,.25); color: #fff; }
    input::placeholder { color: #1E3A5F; }
    input:-webkit-autofill,
    input:-webkit-autofill:hover,
    input:-webkit-autofill:focus {
      -webkit-box-shadow: 0 0 0 1000px #0C1524 inset !important;
      -webkit-text-fill-color: #EEF5FF !important;
      caret-color: #EEF5FF;
    }
  `}</style>
);

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${6 + Math.random() * 88}%`,
  size: 1.5 + Math.random() * 2.5,
  delay: Math.random() * 14,
  dur: 10 + Math.random() * 14,
  color: i % 3 === 0 ? C.cyan : i % 3 === 1 ? C.violet : C.gold,
}));

const LoginPage = () => {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [focused, setFocused]   = useState(null);
  const [showPw, setShowPw]     = useState(false);
  const [mounted, setMounted]   = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await authService.login(email, password);
      login(user, token);
      toast.success("Logged in successfully!");
      navigate("/documents");
    } catch (err) {
      const msg = err.error || err.message || "Failed to login. Please check your credentials.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const anim = (d) => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? "translateY(0)" : "translateY(18px)",
    transition: mounted
      ? `opacity .65s ${d}s ease, transform .65s ${d}s cubic-bezier(.22,1,.36,1)`
      : "none",
  });

  const inputStyle = (field) => ({
    width: "100%", height: 50,
    paddingLeft: 48, paddingRight: field === "password" ? 46 : 16,
    borderRadius: 12,
    border: `1px solid ${focused === field ? C.cyan : C.border}`,
    background: C.elev,
    color: C.white,
    fontSize: 14, fontWeight: 400,
    outline: "none",
    boxShadow: focused === field
      ? `0 0 0 3px rgba(0,212,255,.12), 0 0 24px rgba(0,212,255,.06)`
      : "none",
    transition: "border-color .2s ease, box-shadow .2s ease",
    ...B,
  });

  return (
    <div style={{
      minHeight: "100vh", background: C.bg, display: "flex",
      alignItems: "center", justifyContent: "center",
      position: "relative", overflow: "hidden", padding: "40px 20px",
    }}>
      <Styles />

      {/* Aurora background */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{
          position: "absolute", top: "-15%", left: "15%",
          width: 750, height: 750, borderRadius: "50%",
          background: `radial-gradient(circle, ${C.cyan}45 0%, ${C.cyan}14 40%, transparent 70%)`,
          animation: "a1 20s ease-in-out infinite", filter: "blur(8px)",
        }} />
        <div style={{
          position: "absolute", bottom: "-15%", right: "5%",
          width: 650, height: 650, borderRadius: "50%",
          background: `radial-gradient(circle, ${C.violet}38 0%, ${C.violet}10 40%, transparent 70%)`,
          animation: "a2 26s ease-in-out infinite", filter: "blur(6px)",
        }} />
        {/* Grid */}
        <div style={{
          position: "absolute", inset: 0, opacity: .025,
          backgroundImage: `linear-gradient(${C.cyan} 1px,transparent 1px),linear-gradient(90deg,${C.cyan} 1px,transparent 1px)`,
          backgroundSize: "48px 48px",
        }} />
        {/* Vignette */}
        <div style={{
          position: "absolute", inset: 0,
          background: `radial-gradient(ellipse 80% 80% at 50% 50%, transparent 30%, ${C.bg} 100%)`,
        }} />
      </div>

      {/* Particles */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        {PARTICLES.map(p => (
          <div key={p.id} style={{
            position: "absolute", bottom: -10, left: p.left,
            width: p.size, height: p.size, borderRadius: "50%",
            background: p.color, boxShadow: `0 0 ${p.size * 4}px ${p.color}`,
            animation: `floatUp ${p.dur}s ${p.delay}s ease-in infinite`, opacity: 0,
          }} />
        ))}
      </div>

      {/* Card wrapper */}
      <div style={{ ...anim(0), position: "relative", width: "100%", maxWidth: 440 }}>
        {/* Gradient border glow */}
        <div style={{
          position: "absolute", inset: -1, borderRadius: 26, zIndex: 0,
          background: `linear-gradient(135deg, ${C.cyan}35, ${C.violet}25, transparent 60%)`,
          filter: "blur(1px)",
        }} />

        {/* Card */}
        <div style={{
          position: "relative", zIndex: 1,
          background: "rgba(8,14,26,0.90)",
          backdropFilter: "blur(28px) saturate(1.6)",
          border: `1px solid rgba(0,212,255,.13)`,
          borderRadius: 24,
          padding: "44px 40px 40px",
          boxShadow: "0 40px 100px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,255,255,.05)",
          overflow: "hidden",
        }}>
          {/* Top accent line */}
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 1,
            background: `linear-gradient(90deg, transparent, ${C.cyan}70, ${C.violet}50, transparent)`,
            animation: "borderPulse 3s ease-in-out infinite",
          }} />

          {/* Logo */}
          <div style={{ ...anim(.08), display: "flex", justifyContent: "center", marginBottom: 32 }}>
            <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
              <img src="/logo.svg" alt="StudySync" style={{ height: 32, width: 32 }} />
              <span style={{ ...G, fontSize: 17, fontWeight: 700, letterSpacing: "-.03em", color: C.white }}>
                Study<span style={{ color: C.cyan }}>Sync</span>
              </span>
            </Link>
          </div>

          {/* Heading */}
          <div style={{ ...anim(.16), textAlign: "center", marginBottom: 36 }}>
            <h1 style={{ ...G, fontSize: 28, fontWeight: 700, color: C.white, letterSpacing: "-.04em", marginBottom: 8 }}>
              Welcome back
            </h1>
            <p style={{ ...B, color: C.muted, fontSize: 14.5, fontWeight: 400 }}>
              Sign in to continue your learning journey
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div style={{ ...anim(.24), display: "flex", flexDirection: "column", gap: 20 }}>

              {/* Email */}
              <div>
                <label style={{ ...M, display: "block", fontSize: 11, fontWeight: 500, color: C.muted, letterSpacing: ".09em", textTransform: "uppercase", marginBottom: 9 }}>
                  Email
                </label>
                <div style={{ position: "relative" }}>
                  <Mail
                    size={16}
                    color={focused === "email" ? C.cyan : C.dim}
                    style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", transition: "color .2s", pointerEvents: "none" }}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setFocused("email")}
                    onBlur={() => setFocused(null)}
                    placeholder="you@example.com"
                    required
                    style={inputStyle("email")}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label style={{ ...M, display: "block", fontSize: 11, fontWeight: 500, color: C.muted, letterSpacing: ".09em", textTransform: "uppercase", marginBottom: 9 }}>
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <Lock
                    size={16}
                    color={focused === "password" ? C.cyan : C.dim}
                    style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", transition: "color .2s", pointerEvents: "none" }}
                  />
                  <input
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocused("password")}
                    onBlur={() => setFocused(null)}
                    placeholder="••••••••"
                    required
                    style={inputStyle("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(v => !v)}
                    style={{
                      position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                      background: "none", border: "none", cursor: "pointer",
                      color: showPw ? C.cyan : C.dim, display: "flex", alignItems: "center",
                      padding: 4, transition: "color .2s",
                    }}
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div style={{
                  background: "rgba(239,68,68,.08)", border: "1px solid rgba(239,68,68,.22)",
                  borderRadius: 10, padding: "11px 16px",
                }}>
                  <p style={{ ...B, color: "#F87171", fontSize: 13, margin: 0, textAlign: "center" }}>{error}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  position: "relative", width: "100%", height: 50,
                  borderRadius: 12, border: "none",
                  background: `linear-gradient(135deg, ${C.cyan} 0%, #00A8CC 100%)`,
                  color: C.bg, ...G, fontSize: 15, fontWeight: 700,
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? .7 : 1,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  boxShadow: `0 0 28px rgba(0,212,255,.35), 0 4px 20px rgba(0,0,0,.35)`,
                  transition: "opacity .2s, transform .15s ease, box-shadow .2s",
                  overflow: "hidden", marginTop: 4,
                }}
                onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = "scale(1.02)"; e.currentTarget.style.boxShadow = `0 0 40px rgba(0,212,255,.5), 0 6px 24px rgba(0,0,0,.4)`; }}}
                onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = `0 0 28px rgba(0,212,255,.35), 0 4px 20px rgba(0,0,0,.35)`; }}
                onMouseDown={e => { if (!loading) e.currentTarget.style.transform = "scale(0.97)"; }}
                onMouseUp={e => { if (!loading) e.currentTarget.style.transform = "scale(1.02)"; }}
              >
                {/* Shine sweep */}
                <span style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,.18) 50%, transparent 100%)",
                  transform: loading ? "translateX(-100%)" : "translateX(200%)",
                  transition: "transform .6s ease",
                  pointerEvents: "none",
                }} />
                {loading ? (
                  <>
                    <div style={{ width: 17, height: 17, border: `2px solid rgba(4,8,15,.25)`, borderTop: `2px solid ${C.bg}`, borderRadius: "50%", animation: "spin .7s linear infinite" }} />
                    Signing in…
                  </>
                ) : (
                  <>Sign in <ArrowRight size={16} /></>
                )}
              </button>
            </div>
          </form>

          {/* Footer link */}
          <div style={{ ...anim(.36), marginTop: 30, paddingTop: 26, borderTop: `1px solid ${C.border}`, textAlign: "center" }}>
            <p style={{ ...B, color: C.muted, fontSize: 13.5 }}>
              Don&apos;t have an account?{" "}
              <Link to="/register" style={{ ...G, color: C.cyan, fontWeight: 600, textDecoration: "none", fontSize: 13.5, transition: "opacity .2s" }}
                onMouseEnter={e => e.currentTarget.style.opacity = ".75"}
                onMouseLeave={e => e.currentTarget.style.opacity = "1"}
              >
                Create one →
              </Link>
            </p>
          </div>
        </div>

        {/* Terms */}
        <p style={{ ...M, textAlign: "center", color: C.dim, fontSize: 11, marginTop: 22, letterSpacing: ".04em" }}>
          By continuing, you agree to our Terms &amp; Privacy Policy
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
