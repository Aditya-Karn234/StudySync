import React from "react";

const C = { cyan: '#00D4FF', muted: '#6B90A8', border: '#0E2035', white: '#EEF5FF' };

const Tabs = ({ tabs, activeTab, setActiveTab }) => (
  <div style={{ width: '100%' }}>
    {/* Tab bar */}
    <div style={{ borderBottom: `1px solid ${C.border}`, marginBottom: '24px' }}>
      <nav style={{ display: 'flex', gap: '4px' }}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.name;
          return (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              style={{
                position: 'relative', padding: '10px 16px',
                fontSize: '13px', fontWeight: 600,
                background: 'none', border: 'none', cursor: 'pointer',
                color: isActive ? C.cyan : C.muted,
                transition: 'color 0.2s ease',
                paddingBottom: '12px',
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = C.white; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = C.muted; }}
            >
              {tab.label}
              {isActive && (
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0,
                  height: '2px',
                  background: `linear-gradient(90deg, ${C.cyan}, rgba(0,212,255,0.4))`,
                  borderRadius: '2px 2px 0 0',
                  boxShadow: `0 0 8px rgba(0,212,255,0.4)`,
                }} />
              )}
            </button>
          );
        })}
      </nav>
    </div>

    {/* Tab content — all tabs stay mounted, inactive ones hidden to avoid re-fetching on switch */}
    {tabs.map((tab) => (
      <div key={tab.name} style={{ display: tab.name === activeTab ? 'block' : 'none' }}>
        {tab.content}
      </div>
    ))}
  </div>
);

export default Tabs;
