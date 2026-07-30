import React from 'react';
import { FileText, Plus } from 'lucide-react';

const EmptyState = ({ onActionClick, title, description, buttonText }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    padding: '64px 24px', textAlign: 'center',
    background: 'rgba(8,14,26,0.6)',
    border: '2px dashed rgba(14,32,53,0.8)',
    borderRadius: '20px',
  }}>
    <div style={{
      width: '64px', height: '64px', borderRadius: '16px',
      background: 'linear-gradient(135deg, rgba(0,212,255,0.1), rgba(155,93,229,0.1))',
      border: '1px solid rgba(0,212,255,0.15)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      marginBottom: '20px',
    }}>
      <FileText style={{ width: '28px', height: '28px', color: '#6B90A8' }} strokeWidth={1.5} />
    </div>
    <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#EEF5FF', marginBottom: '8px', fontFamily: '"Roboto Mono", monospace' }}>
      {title}
    </h3>
    <p style={{ fontSize: '13px', color: '#6B90A8', marginBottom: '28px', maxWidth: '340px', lineHeight: 1.6 }}>
      {description}
    </p>
    {buttonText && onActionClick && (
      <button
        onClick={onActionClick}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '0 20px', height: '42px',
          background: 'linear-gradient(135deg, #00D4FF, #0099cc)',
          color: '#fff', fontSize: '13px', fontWeight: 600,
          borderRadius: '10px', border: 'none', cursor: 'pointer',
          boxShadow: '0 0 20px rgba(0,212,255,0.25)',
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 30px rgba(0,212,255,0.4)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
        onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 20px rgba(0,212,255,0.25)'; e.currentTarget.style.transform = ''; }}
      >
        <Plus style={{ width: '15px', height: '15px' }} strokeWidth={2.5} />
        {buttonText}
      </button>
    )}
  </div>
);

export default EmptyState;
