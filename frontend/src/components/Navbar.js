import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ transparent = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 200,
      background: transparent ? 'transparent' : 'rgba(10,14,26,0.95)',
      backdropFilter: 'blur(12px)',
      borderBottom: transparent ? 'none' : '1px solid var(--border-color)',
      padding: '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: 64,
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <span style={{ fontSize: '1.4rem' }}>⚡</span>
        <span style={{
          fontFamily: 'Orbitron, sans-serif', fontSize: '1rem', fontWeight: 700,
          color: 'var(--neon-blue)',
          textShadow: '0 0 10px rgba(0,212,255,0.5)',
          letterSpacing: '0.1em',
        }}>SMARTOTHON</span>
      </Link>

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {user.name}
          </span>
          <button
            onClick={handleLogout}
            className="btn btn-outline btn-sm">
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
