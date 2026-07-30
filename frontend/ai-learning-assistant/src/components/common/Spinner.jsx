import React from 'react';

const Spinner = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px' }}>
    <div style={{
      width: '32px', height: '32px', borderRadius: '50%',
      border: '3px solid rgba(0,212,255,0.15)',
      borderTopColor: '#00D4FF',
      animation: 'spin 0.7s linear infinite',
      boxShadow: '0 0 16px rgba(0,212,255,0.2)',
    }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

export default Spinner;
