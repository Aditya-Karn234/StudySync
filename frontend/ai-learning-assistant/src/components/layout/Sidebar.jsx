import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LayoutDashboard, FileText, User, LogOut, BookOpen } from "lucide-react";

const C = {
  surf: '#080E1A',
  cyan: '#00D4FF',
  violet: '#9B5DE5',
  white: '#EEF5FF',
  muted: '#6B90A8',
  border: '#0E2035',
};

const navLinks = [
  { to: '/documents', icon: FileText, text: 'Documents' },
  { to: '/flashcards', icon: BookOpen, text: 'Flashcards' },
  { to: '/dashboard', icon: LayoutDashboard, text: 'Progress' },
  { to: '/profile', icon: User, text: 'Profile' },
];

const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside style={{
      width: '220px',
      height: '100%',
      background: C.surf,
      borderRight: `1px solid ${C.border}`,
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{
        display: 'flex', alignItems: 'center',
        height: '64px', padding: '0 18px',
        borderBottom: `1px solid ${C.border}`,
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '8px', overflow: 'hidden',
            flexShrink: 0, boxShadow: `0 0 14px rgba(0,212,255,0.22)`,
          }}>
            <img src="/logo.svg" alt="StudySync" style={{ width: '100%', height: '100%' }} />
          </div>
          <span style={{
            fontFamily: '"Roboto Mono", monospace',
            fontSize: '14px', fontWeight: 700, letterSpacing: '-0.3px',
            background: `linear-gradient(135deg, ${C.cyan}, ${C.violet})`,
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>StudySync</span>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: '3px', overflowY: 'auto' }}>
        {navLinks.map(({ to, icon: Icon, text }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '9px 13px', borderRadius: '9px',
              fontSize: '13px', fontWeight: 600,
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              position: 'relative',
              ...(isActive ? {
                background: `linear-gradient(135deg, rgba(0,212,255,0.13), rgba(155,93,229,0.07))`,
                color: C.cyan,
                border: `1px solid rgba(0,212,255,0.18)`,
              } : {
                color: C.muted,
                border: '1px solid transparent',
              }),
            })}
            onMouseEnter={e => { if (!e.currentTarget.classList.contains('active')) e.currentTarget.style.color = C.white; }}
            onMouseLeave={e => { if (!e.currentTarget.classList.contains('active')) e.currentTarget.style.color = C.muted; }}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div style={{
                    position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                    width: '3px', height: '55%', borderRadius: '0 2px 2px 0',
                    background: C.cyan, boxShadow: `0 0 8px ${C.cyan}`,
                  }} />
                )}
                <Icon size={16} strokeWidth={isActive ? 2.5 : 2} style={{ flexShrink: 0 }} />
                {text}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: '10px', borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            width: '100%', padding: '9px 13px', borderRadius: '9px',
            background: 'none', border: '1px solid transparent',
            color: C.muted, fontSize: '13px', fontWeight: 600,
            cursor: 'pointer', transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color = '#FF6B6B';
            e.currentTarget.style.background = 'rgba(255,107,107,0.07)';
            e.currentTarget.style.borderColor = 'rgba(255,107,107,0.12)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = C.muted;
            e.currentTarget.style.background = 'none';
            e.currentTarget.style.borderColor = 'transparent';
          }}
        >
          <LogOut size={16} strokeWidth={2} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
