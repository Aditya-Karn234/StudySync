import React from "react";

const Button = ({
  children,
  onClick,
  type = "button",
  disabled = false,
  className = "",
  variant = "primary",
  size = "md",
}) => {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: '8px', fontWeight: 600, borderRadius: '10px', border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap',
    transition: 'all 0.2s ease', opacity: disabled ? 0.5 : 1,
    fontFamily: 'inherit',
  };

  const sizes = {
    sm: { height: '36px', padding: '0 16px', fontSize: '12px' },
    md: { height: '44px', padding: '0 20px', fontSize: '13px' },
  };

  const variants = {
    primary: {
      background: 'linear-gradient(135deg, #00D4FF, #0099cc)',
      color: '#fff',
      boxShadow: '0 0 20px rgba(0,212,255,0.25)',
    },
    secondary: {
      background: 'rgba(14,32,53,0.8)',
      color: '#6B90A8',
      border: '1px solid #0E2035',
    },
    outline: {
      background: 'transparent',
      color: '#6B90A8',
      border: '1px solid #0E2035',
    },
    danger: {
      background: 'linear-gradient(135deg, #ef4444, #dc2626)',
      color: '#fff',
      boxShadow: '0 0 20px rgba(239,68,68,0.2)',
    },
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ ...base, ...sizes[size], ...variants[variant] }}
      className={className}
      onMouseEnter={e => {
        if (disabled) return;
        if (variant === 'primary') {
          e.currentTarget.style.boxShadow = '0 0 30px rgba(0,212,255,0.4)';
          e.currentTarget.style.transform = 'translateY(-1px)';
        } else if (variant === 'danger') {
          e.currentTarget.style.boxShadow = '0 0 24px rgba(239,68,68,0.35)';
          e.currentTarget.style.transform = 'translateY(-1px)';
        } else {
          e.currentTarget.style.borderColor = 'rgba(0,212,255,0.3)';
          e.currentTarget.style.color = '#EEF5FF';
        }
      }}
      onMouseLeave={e => {
        if (disabled) return;
        e.currentTarget.style.transform = '';
        if (variant === 'primary') e.currentTarget.style.boxShadow = '0 0 20px rgba(0,212,255,0.25)';
        else if (variant === 'danger') e.currentTarget.style.boxShadow = '0 0 20px rgba(239,68,68,0.2)';
        else { e.currentTarget.style.borderColor = '#0E2035'; e.currentTarget.style.color = '#6B90A8'; }
      }}
      onMouseDown={e => { if (!disabled) e.currentTarget.style.transform = 'scale(0.97)'; }}
      onMouseUp={e => { if (!disabled) e.currentTarget.style.transform = 'translateY(-1px)'; }}
    >
      {children}
    </button>
  );
};

export default Button;
