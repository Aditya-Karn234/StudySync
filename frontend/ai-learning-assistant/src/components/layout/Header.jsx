import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Settings, LogOut, ChevronDown } from "lucide-react";

const C = {
  cyan: '#00D4FF',
  violet: '#9B5DE5',
  white: '#EEF5FF',
  muted: '#6B90A8',
  border: '#0E2035',
};

const Header = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleMouseDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, []);

  const handleLogout = () => {
    setIsOpen(false);
    logout();
  };

  const initials = (user?.username || 'U').charAt(0).toUpperCase();
  const avatarSrc = user?.profileImage || null;

  const Avatar = ({ size = 34, radius = '9px', fontSize = '14px' }) => (
    <div style={{
      width: `${size}px`, height: `${size}px`, borderRadius: radius,
      flexShrink: 0, overflow: 'hidden',
      background: avatarSrc ? 'transparent' : `linear-gradient(135deg, ${C.cyan}, ${C.violet})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: `0 0 16px rgba(0,212,255,0.2)`,
    }}>
      {avatarSrc ? (
        <img src={avatarSrc} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <span style={{ fontSize, fontWeight: 800, color: '#fff', fontFamily: '"Roboto Mono", monospace' }}>
          {initials}
        </span>
      )}
    </div>
  );

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 40,
      height: '64px',
      background: 'rgba(8,14,26,0.92)',
      backdropFilter: 'blur(20px)',
      borderBottom: `1px solid ${C.border}`,
      display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
      padding: '0 24px',
    }}>
      <div ref={dropdownRef} style={{ position: 'relative' }}>
        {/* Trigger pill */}
        <button
          onClick={() => setIsOpen(prev => !prev)}
          style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '6px 10px 6px 12px', borderRadius: '12px',
            border: `1px solid ${isOpen ? 'rgba(0,212,255,0.25)' : C.border}`,
            background: isOpen ? 'rgba(0,212,255,0.05)' : 'rgba(12,21,36,0.6)',
            cursor: 'pointer', transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => { if (!isOpen) { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.2)'; e.currentTarget.style.background = 'rgba(12,21,36,0.8)'; }}}
          onMouseLeave={e => { if (!isOpen) { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = 'rgba(12,21,36,0.6)'; }}}
        >
          <Avatar size={34} radius="9px" fontSize="14px" />
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: C.white, lineHeight: 1.2, margin: 0 }}>
              {user?.username || 'User'}
            </p>
            <p style={{ fontSize: '11px', color: C.muted, lineHeight: 1.2, margin: 0 }}>
              {user?.email || ''}
            </p>
          </div>
          <ChevronDown
            size={14} strokeWidth={2.5}
            style={{
              color: C.muted, flexShrink: 0, marginLeft: '2px',
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          />
        </button>

        {/* Dropdown */}
        {isOpen && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 8px)', right: 0,
            width: '220px',
            background: 'rgba(8,14,26,0.98)',
            border: `1px solid rgba(0,212,255,0.15)`,
            borderRadius: '14px', padding: '8px',
            boxShadow: '0 16px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,212,255,0.05)',
            backdropFilter: 'blur(20px)',
            zIndex: 100,
            animation: 'dropIn 0.15s ease',
          }}>
            {/* User info header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '10px 10px 12px',
              borderBottom: `1px solid ${C.border}`,
              marginBottom: '6px',
            }}>
              <Avatar size={44} radius="11px" fontSize="18px" />
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: C.white, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.username || 'User'}
                </p>
                <p style={{ fontSize: '11px', color: C.muted, margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.email || ''}
                </p>
              </div>
            </div>

            {/* Profile Settings link */}
            <Link to="/profile" onClick={() => setIsOpen(false)} style={{ textDecoration: 'none' }}>
              <div
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '9px 10px', borderRadius: '9px',
                  color: C.muted, fontSize: '13px', fontWeight: 600,
                  cursor: 'pointer', transition: 'all 0.15s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,212,255,0.07)'; e.currentTarget.style.color = C.white; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.muted; }}
              >
                <Settings size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
                Profile Settings
              </div>
            </Link>

            <div style={{ height: '1px', background: C.border, margin: '6px 0' }} />

            {/* Logout */}
            <button
              onClick={handleLogout}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                width: '100%', padding: '9px 10px', borderRadius: '9px',
                background: 'none', border: 'none',
                color: C.muted, fontSize: '13px', fontWeight: 600,
                cursor: 'pointer', transition: 'all 0.15s ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,107,107,0.08)'; e.currentTarget.style.color = '#FF6B6B'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = C.muted; }}
            >
              <LogOut size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
              Logout
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </header>
  );
};

export default Header;
