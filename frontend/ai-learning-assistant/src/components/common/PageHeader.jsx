import React from 'react';

const PageHeader = ({ title, subtitle, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
    <div>
      <h1 style={{
        fontFamily: '"Roboto Mono", monospace',
        fontSize: '22px', fontWeight: 700, letterSpacing: '-0.3px',
        color: '#EEF5FF', margin: 0,
      }}>
        {title}
      </h1>
      {subtitle && (
        <p style={{ fontSize: '13px', color: '#6B90A8', marginTop: '4px' }}>{subtitle}</p>
      )}
    </div>
    {children && <div>{children}</div>}
  </div>
);

export default PageHeader;
