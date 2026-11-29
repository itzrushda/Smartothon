import React from 'react';

const StatsCard = ({ title, value, icon, color = 'blue', subtitle }) => {
  const colorMap = {
    blue: { border: 'rgba(0,212,255,0.4)', glow: 'rgba(0,212,255,0.15)', text: '#00d4ff', bg: 'rgba(0,212,255,0.08)' },
    gold: { border: 'rgba(255,215,0,0.4)', glow: 'rgba(255,215,0,0.15)', text: '#ffd700', bg: 'rgba(255,215,0,0.08)' },
    green: { border: 'rgba(16,185,129,0.4)', glow: 'rgba(16,185,129,0.15)', text: '#10b981', bg: 'rgba(16,185,129,0.08)' },
    red: { border: 'rgba(239,68,68,0.4)', glow: 'rgba(239,68,68,0.15)', text: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
    amber: { border: 'rgba(245,158,11,0.4)', glow: 'rgba(245,158,11,0.15)', text: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
    purple: { border: 'rgba(124,58,237,0.4)', glow: 'rgba(124,58,237,0.15)', text: '#7c3aed', bg: 'rgba(124,58,237,0.08)' },
  };

  const c = colorMap[color] || colorMap.blue;

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: `1px solid ${c.border}`,
      borderRadius: 'var(--radius-md)',
      padding: '24px',
      boxShadow: `0 4px 24px rgba(0,0,0,0.4), 0 0 20px ${c.glow}`,
      transition: 'var(--transition)',
      position: 'relative',
      overflow: 'hidden',
      cursor: 'default',
      animation: 'fadeInUp 0.5s ease forwards',
    }}
    onMouseEnter={e => {
      e.currentTarget.style.transform = 'translateY(-4px)';
      e.currentTarget.style.boxShadow = `0 8px 32px rgba(0,0,0,0.5), 0 0 30px ${c.glow}`;
    }}
    onMouseLeave={e => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = `0 4px 24px rgba(0,0,0,0.4), 0 0 20px ${c.glow}`;
    }}>
      {/* Background shimmer */}
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: '80px', height: '80px',
        background: c.bg,
        borderRadius: '0 0 0 80px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.8rem',
      }}>
        {icon}
      </div>

      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>
        {title}
      </div>
      <div style={{ fontSize: '2.4rem', fontWeight: 800, color: c.text, fontFamily: 'Orbitron, sans-serif', lineHeight: 1.1, marginBottom: 6 }}>
        {value ?? '—'}
      </div>
      {subtitle && (
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{subtitle}</div>
      )}
    </div>
  );
};

export default StatsCard;
