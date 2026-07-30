import React from "react";
import { X } from "lucide-react";

const C = { white: '#EEF5FF', muted: '#6B90A8', border: '#0E2035', cyan: '#00D4FF' };

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 60,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px', overflowY: 'auto',
    }}>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(8px)',
        }}
      />

      {/* Dialog */}
      <div style={{
        position: 'relative', width: '100%', maxWidth: '560px', zIndex: 1,
        background: 'rgba(8,14,26,0.98)',
        border: `1px solid rgba(0,212,255,0.15)`,
        borderRadius: '20px', padding: '32px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,212,255,0.06)',
        backdropFilter: 'blur(24px)',
      }}>
        {/* Top accent line */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.4), transparent)',
          borderRadius: '20px 20px 0 0',
        }} />

        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '16px', right: '16px',
            width: '32px', height: '32px', borderRadius: '8px',
            background: 'rgba(14,32,53,0.8)', border: `1px solid ${C.border}`,
            color: C.muted, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = C.white; e.currentTarget.style.borderColor = 'rgba(0,212,255,0.3)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = C.muted; e.currentTarget.style.borderColor = C.border; }}
        >
          <X style={{ width: '15px', height: '15px' }} strokeWidth={2} />
        </button>

        {/* Title */}
        <div style={{ marginBottom: '24px', paddingRight: '32px' }}>
          <h3 style={{
            fontFamily: '"Roboto Mono", monospace',
            fontSize: '17px', fontWeight: 700, color: C.white, margin: 0,
          }}>
            {title}
          </h3>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
