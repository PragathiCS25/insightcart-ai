import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Products from './pages/Products';
import AskAI from './pages/AskAI';

const TABS = [
  { id: 'dashboard', label: '📊 Dashboard' },
  { id: 'customers', label: '👥 Customers' },
  { id: 'products',  label: '📦 Products'  },
  { id: 'askai',     label: '🤖 Ask AI'    },
];

const st = {
  app:     { minHeight: '100vh', backgroundColor: '#0f172a', color: 'white', fontFamily: 'system-ui, sans-serif' },
  header:  { backgroundColor: '#1e293b', padding: '14px 24px', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', gap: 12 },
  logo:    { fontSize: 22, fontWeight: 800, color: '#38bdf8' },
  tagline: { fontSize: 12, color: '#94a3b8' },
  badge:   (c) => ({ backgroundColor: c+'22', color: c, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }),
  nav:     { backgroundColor: '#1e293b', padding: '0 24px', display: 'flex', gap: 2, borderBottom: '1px solid #334155' },
  tab:     (active) => ({ padding: '12px 18px', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500, backgroundColor: 'transparent', color: active ? '#38bdf8' : '#94a3b8', borderBottom: active ? '2px solid #38bdf8' : '2px solid transparent' }),
  content: { padding: 24 },
};

export default function App() {
  const [active, setActive] = useState('dashboard');
  return (
    <div style={st.app}>
      <div style={st.header}>
        <span style={{ fontSize: 28 }}>🛒</span>
        <div>
          <div style={st.logo}>InsightCart AI</div>
          <div style={st.tagline}>AI-Powered Store Intelligence Dashboard</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <span style={st.badge('#22c55e')}>● AI Online</span>
          <span style={st.badge('#38bdf8')}>● Live Data</span>
        </div>
      </div>
      <div style={st.nav}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setActive(t.id)} style={st.tab(active === t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <div style={st.content}>
        {active === 'dashboard' && <Dashboard />}
        {active === 'customers' && <Customers />}
        {active === 'products'  && <Products />}
        {active === 'askai'     && <AskAI />}
      </div>
    </div>
  );
}
