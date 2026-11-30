import React, { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

const AuthForm = ({ title, subtitle, role, loginEndpoint, redirectTo, linkTo, linkLabel, footerContent }) => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  if (role === 'admin' && authLoading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: '#0a0e1a'
      }}>
        <div className="spinner" aria-label="Checking admin session" />
      </div>
    );
  }

  if (role === 'admin' && isAdmin) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await API.post(loginEndpoint, form);
      login(data.user, data.token);
      navigate(redirectTo);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const accentColor = role === 'admin' ? '#00d4ff' : '#ffd700';
  const gradientBtn = role === 'admin'
    ? 'linear-gradient(135deg, #0066ff, #00d4ff)'
    : 'linear-gradient(135deg, #b8860b, #ffd700)';
  const btnTextColor = role === 'admin' ? '#fff' : '#0a0e1a';

  return (
    <div className="auth-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden', padding: '20px' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,212,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.025) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 60% 60% at 50% 50%, ${accentColor}10 0%, transparent 65%)` }} />
      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 440, animation: 'fadeInUp 0.5s ease' }}>
        <Link to="/home" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24, textDecoration: 'none', transition: 'color 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.color = accentColor}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
          ← Back to Home
        </Link>
        <div className="auth-card" style={{ background: 'var(--bg-card)', border: `1px solid ${accentColor}30`, borderRadius: 'var(--radius-lg)', padding: '40px 36px', boxShadow: `0 25px 60px rgba(0,0,0,0.5), 0 0 40px ${accentColor}15` }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12, filter: `drop-shadow(0 0 10px ${accentColor})` }}>{role === 'admin' ? '🔐' : '👤'}</div>
            <h1 style={{ fontSize: '1.4rem', fontFamily: 'Orbitron, sans-serif', color: accentColor, letterSpacing: '0.08em', marginBottom: 6, textShadow: `0 0 15px ${accentColor}60` }}>{title}</h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{subtitle}</p>
          </div>
          <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${accentColor}40, transparent)`, marginBottom: 28 }} />
          {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>⚠️ {error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Username</label>
              <input type="text" className="form-control" placeholder="Enter your username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required autoComplete="username" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" className="form-control" placeholder="Enter your password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required autoComplete="current-password" />
            </div>
            <button type="submit" disabled={loading}
              style={{ width: '100%', padding: '14px', marginTop: 8, background: loading ? 'rgba(255,255,255,0.1)' : gradientBtn, border: 'none', borderRadius: 'var(--radius-sm)', color: loading ? 'var(--text-muted)' : btnTextColor, fontSize: '1rem', fontWeight: 700, fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.08em', cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.3s', boxShadow: loading ? 'none' : `0 0 20px ${accentColor}50` }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 0 35px ${accentColor}70`; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = loading ? 'none' : `0 0 20px ${accentColor}50`; }}>
              {loading ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />Signing in...</span> : 'Sign In →'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <Link to={linkTo} style={{ fontSize: '0.83rem', color: 'var(--text-muted)', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = accentColor}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
              {linkLabel}
            </Link>
            {footerContent && <div style={{ marginTop: 12 }}>{footerContent}</div>}
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: 20, fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.08em' }}>⚡ SMARTOTHON — Innovation Gateway</div>
      </div>
    </div>
  );
};

const AdminLogin = () => (
  <AuthForm
    title="Admin Login"
    subtitle="Access the admin control panel"
    role="admin"
    loginEndpoint="/auth/admin-login"
    redirectTo="/admin/dashboard"
    linkTo="/cl/login"
    linkLabel="Are you a CL? Login here →"
    footerContent={
      <Link to="/admin/signup" style={{ fontSize: '0.83rem', color: '#00d4ff', textDecoration: 'none' }}>
        New Admin? Set up credentials →
      </Link>
    }
  />
);

export default AdminLogin;
