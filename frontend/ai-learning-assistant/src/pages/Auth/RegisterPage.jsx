import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../../services/authService";
import { Mail, Lock, User, ArrowRight, Eye, EyeOff } from "lucide-react";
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
    @keyframes r1 {
      0%,100% { transform: translate(0,0) scale(1);     opacity: .30; }
      50%      { transform: translate(-5%,4%) scale(1.1); opacity: .40; }
    }
    @keyframes r2 {
      0%,100% { transform: translate(0,0) scale(1);    opacity: .22; }
      50%      { transform: translate(8%,-5%) scale(1.1); opacity: .30; }
    }
    @keyframes floatUp {
      0%   { transform: translateY(0); opacity: 0; }
      10%  { opacity: .7; }
      90%  { opacity: .3; }
      100% { transform: translateY(-100vh); opacity: 0; }
    }
    @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes borderPulse { 0%,100%{opacity:.6} 50%{opacity:1} }
    ::selection { background: rgba(155,93,229,.3); color: #fff; }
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
  color: i % 3 === 0 ? C.violet : i % 3 === 1 ? C.cyan : C.gold,
}));

// ─── Password strength ────────────────────────────────────────────────────────
function pwStrength(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 6)  s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw))   s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}
const STRENGTH_LABEL = ["", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLOR = ["", "#EF4444", "#F59E0B", "#00D4FF", "#10B981"];

const RegisterPage = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [focused, setFocused]   = useState(null);
  const [showPw, setShowPw]     = useState(false);
  const [mounted, setMounted]   = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await authService.register(username, email, password);
      toast.success("Account created! Please sign in.");
      navigate("/login");
    } catch (err) {
      const msg = err.error || err.message || "Failed to register. Please try again.";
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
    border: `1px solid ${focused === field ? C.violet : C.border}`,
    background: C.elev,
    color: C.white,
    fontSize: 14, fontWeight: 400,
    outline: "none",
    boxShadow: focused === field
      ? `0 0 0 3px rgba(155,93,229,.14), 0 0 24px rgba(155,93,229,.07)`
      : "none",
    transition: "border-color .2s ease, box-shadow .2s ease",
    ...B,
  });

  const strength = pwStrength(password);

  return (
    <div style={{
      minHeight: "100vh", background: C.bg, display: "flex",
      alignItems: "center", justifyContent: "center",
      position: "relative", overflow: "hidden", padding: "40px 20px",
    }}>
      <Styles />

      {/* Aurora background — violet-leaning to distinguish from login */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{
          position: "absolute", top: "-10%", right: "10%",
          width: 700, height: 700, borderRadius: "50%",
          background: `radial-gradient(circle, ${C.violet}42 0%, ${C.violet}12 40%, transparent 70%)`,
          animation: "r1 22s ease-in-out infinite", filter: "blur(8px)",
        }} />
        <div style={{
          position: "absolute", bottom: "-15%", left: "5%",
          width: 600, height: 600, borderRadius: "50%",
          background: `radial-gradient(circle, ${C.cyan}32 0%, ${C.cyan}08 40%, transparent 70%)`,
          animation: "r2 28s ease-in-out infinite", filter: "blur(6px)",
        }} />
        {/* Gold accent blob */}
        <div style={{
          position: "absolute", top: "60%", right: "30%",
          width: 300, height: 300, borderRadius: "50%",
          background: `radial-gradient(circle, ${C.gold}20 0%, transparent 70%)`,
          animation: "r1 32s ease-in-out infinite reverse", filter: "blur(4px)",
        }} />
        <div style={{
          position: "absolute", inset: 0, opacity: .025,
          backgroundImage: `linear-gradient(${C.violet} 1px,transparent 1px),linear-gradient(90deg,${C.violet} 1px,transparent 1px)`,
          backgroundSize: "48px 48px",
        }} />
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
        {/* Gradient border glow — violet-accented */}
        <div style={{
          position: "absolute", inset: -1, borderRadius: 26, zIndex: 0,
          background: `linear-gradient(135deg, ${C.violet}35, ${C.cyan}20, transparent 60%)`,
          filter: "blur(1px)",
        }} />

        {/* Card */}
        <div style={{
          position: "relative", zIndex: 1,
          background: "rgba(8,14,26,0.90)",
          backdropFilter: "blur(28px) saturate(1.6)",
          border: `1px solid rgba(155,93,229,.14)`,
          borderRadius: 24,
          padding: "44px 40px 40px",
          boxShadow: "0 40px 100px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,255,255,.05)",
          overflow: "hidden",
        }}>
          {/* Top accent line */}
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 1,
            background: `linear-gradient(90deg, transparent, ${C.violet}70, ${C.cyan}50, transparent)`,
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
          <div style={{ ...anim(.16), textAlign: "center", marginBottom: 34 }}>
            <h1 style={{ ...G, fontSize: 28, fontWeight: 700, color: C.white, letterSpacing: "-.04em", marginBottom: 8 }}>
              Create your account
            </h1>
            <p style={{ ...B, color: C.muted, fontSize: 14.5, fontWeight: 400 }}>
              Start your AI-powered study journey
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div style={{ ...anim(.24), display: "flex", flexDirection: "column", gap: 18 }}>

              {/* Username */}
              <div>
                <label style={{ ...M, display: "block", fontSize: 11, fontWeight: 500, color: C.muted, letterSpacing: ".09em", textTransform: "uppercase", marginBottom: 9 }}>
                  Username
                </label>
                <div style={{ position: "relative" }}>
                  <User
                    size={16}
                    color={focused === "username" ? C.violet : C.dim}
                    style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", transition: "color .2s", pointerEvents: "none" }}
                  />
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    onFocus={() => setFocused("username")}
                    onBlur={() => setFocused(null)}
                    placeholder="yourusername"
                    required
                    style={inputStyle("username")}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label style={{ ...M, display: "block", fontSize: 11, fontWeight: 500, color: C.muted, letterSpacing: ".09em", textTransform: "uppercase", marginBottom: 9 }}>
                  Email
                </label>
                <div style={{ position: "relative" }}>
                  <Mail
                    size={16}
                    color={focused === "email" ? C.violet : C.dim}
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
                    color={focused === "password" ? C.violet : C.dim}
                    style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", transition: "color .2s", pointerEvents: "none" }}
                  />
                  <input
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocused("password")}
                    onBlur={() => setFocused(null)}
                    placeholder="min. 6 characters"
                    required
                    style={inputStyle("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(v => !v)}
                    style={{
                      position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                      background: "none", border: "none", cursor: "pointer",
                      color: showPw ? C.violet : C.dim, display: "flex", alignItems: "center",
                      padding: 4, transition: "color .2s",
                    }}
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {/* Password strength bar */}
                {password.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ display: "flex", gap: 4 }}>
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} style={{
                          flex: 1, height: 3, borderRadius: 99,
                          background: i <= strength ? STRENGTH_COLOR[strength] : C.border,
                          transition: "background .3s ease",
                          boxShadow: i <= strength ? `0 0 6px ${STRENGTH_COLOR[strength]}60` : "none",
                        }} />
                      ))}
                    </div>
                    <p style={{ ...M, fontSize: 10.5, color: STRENGTH_COLOR[strength], marginTop: 5, letterSpacing: ".04em" }}>
                      {STRENGTH_LABEL[strength]}
                    </p>
                  </div>
                )}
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
                  background: `linear-gradient(135deg, ${C.violet} 0%, #7B3FD4 100%)`,
                  color: "#fff", ...G, fontSize: 15, fontWeight: 700,
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? .7 : 1,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  boxShadow: `0 0 28px rgba(155,93,229,.40), 0 4px 20px rgba(0,0,0,.35)`,
                  transition: "opacity .2s, transform .15s ease, box-shadow .2s",
                  overflow: "hidden", marginTop: 4,
                }}
                onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = "scale(1.02)"; e.currentTarget.style.boxShadow = `0 0 44px rgba(155,93,229,.55), 0 6px 24px rgba(0,0,0,.4)`; }}}
                onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = `0 0 28px rgba(155,93,229,.40), 0 4px 20px rgba(0,0,0,.35)`; }}
                onMouseDown={e => { if (!loading) e.currentTarget.style.transform = "scale(0.97)"; }}
                onMouseUp={e => { if (!loading) e.currentTarget.style.transform = "scale(1.02)"; }}
              >
                {/* Shine sweep */}
                <span style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,.15) 50%, transparent 100%)",
                  transform: "translateX(200%)",
                  pointerEvents: "none",
                }} />
                {loading ? (
                  <>
                    <div style={{ width: 17, height: 17, border: "2px solid rgba(255,255,255,.25)", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin .7s linear infinite" }} />
                    Creating account…
                  </>
                ) : (
                  <>Create account <ArrowRight size={16} /></>
                )}
              </button>
            </div>
          </form>

          {/* Footer link */}
          <div style={{ ...anim(.36), marginTop: 30, paddingTop: 26, borderTop: `1px solid ${C.border}`, textAlign: "center" }}>
            <p style={{ ...B, color: C.muted, fontSize: 13.5 }}>
              Already have an account?{" "}
              <Link to="/login" style={{ ...G, color: C.cyan, fontWeight: 600, textDecoration: "none", fontSize: 13.5 }}
                onMouseEnter={e => e.currentTarget.style.opacity = ".75"}
                onMouseLeave={e => e.currentTarget.style.opacity = "1"}
              >
                Sign in →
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

export default RegisterPage;
