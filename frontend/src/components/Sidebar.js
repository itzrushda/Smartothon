import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const adminLinks = [
  { to: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/admin/cls', icon: '👥', label: 'Manage CLs' },
  { to: '/admin/registrations', icon: '📋', label: 'Registrations' },
  { to: '/admin/settings', icon: '⚙️', label: 'Settings' },
];

const clLinks = [
  { to: '/cl/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/cl/register', icon: '➕', label: 'Register Student' },
];

export default function Sidebar({ role = 'admin' }) {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const links = role === 'admin' ? adminLinks : clLinks;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside style={{
      width: '240px', minHeight: '100vh', background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex', flexDirection: 'column',
      position: 'sticky', top: 0, height: '100vh', flexShrink: 0
    }} className="sidebar">
      <div className="sidebar-header" style={{ padding: '24px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '8px',
          background: 'linear-gradient(135deg, #0066ff, #00d4ff)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '18px', boxShadow: 'var(--shadow-neon)', flexShrink: 0
        }}>⚡</div>
        <div>
          <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: '0.85rem', fontWeight: 700, color: 'var(--neon-blue)' }}>Smartothon</div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {role === 'admin' ? 'Admin Panel' : 'CL Portal'}
          </div>
        </div>
      </div>

      <div className="sidebar-profile" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', background: 'rgba(0,212,255,0.03)' }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '50%',
          background: role === 'admin' ? 'linear-gradient(135deg, #b8860b, var(--gold))' : 'linear-gradient(135deg, var(--accent-blue), var(--neon-blue))',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', marginBottom: '8px'
        }}>{role === 'admin' ? '🛡️' : '👤'}</div>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user?.name || user?.username || 'User'}</div>
        {(user?.collegeName || user?.className) && (
          <div style={{ fontSize: '0.75rem', color: 'var(--neon-blue)' }}>
            {user.collegeName || user.className}
          </div>
        )}
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px', textTransform: 'uppercase' }}>{role}</div>
      </div>

      <nav className="sidebar-nav" style={{ flex: 1, padding: '12px 10px' }}>
        {links.map(link => (
          <NavLink key={link.to} to={link.to} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px',
            borderRadius: '8px', marginBottom: '4px', fontSize: '0.9rem',
            fontWeight: isActive ? 600 : 400,
            color: isActive ? (role === 'admin' ? 'var(--gold)' : 'var(--neon-blue)') : 'var(--text-secondary)',
            background: isActive ? (role === 'admin' ? 'rgba(255,215,0,0.08)' : 'rgba(0,212,255,0.08)') : 'transparent',
            borderLeft: isActive ? `3px solid ${role === 'admin' ? 'var(--gold)' : 'var(--neon-blue)'}` : '3px solid transparent',
            transition: 'var(--transition)',
          })}>
            <span style={{ fontSize: '1rem' }}>{link.icon}</span>{link.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer" style={{ padding: '16px 10px', borderTop: '1px solid var(--border-color)' }}>
        <button onClick={handleLogout} className="btn btn-outline" style={{ width: '100%', justifyContent: 'center', fontSize: '0.85rem' }}>
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}
