import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

const CLLogin = () => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const { data } = await API.post('/auth/cl-login', form);
      login(data.user, data.token);
      navigate('/cl/register');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden', padding: '20px' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,212,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.025) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(255,215,0,0.08) 0%, transparent 65%)' }} />
      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 440, animation: 'fadeInUp 0.5s ease' }}>
        <Link to="/home" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24, textDecoration: 'none', transition: 'color 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.color = '#ffd700'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
          ← Back to Home
        </Link>
        <div className="auth-card" style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,215,0,0.3)', borderRadius: 'var(--radius-lg)', padding: '40px 36px', boxShadow: '0 25px 60px rgba(0,0,0,0.5), 0 0 40px rgba(255,215,0,0.1)' }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12, filter: 'drop-shadow(0 0 10px #ffd700)' }}>👤</div>
            <h1 style={{ fontSize: '1.4rem', fontFamily: 'Orbitron, sans-serif', color: '#ffd700', letterSpacing: '0.08em', marginBottom: 6, textShadow: '0 0 15px rgba(255,215,0,0.6)' }}>CL Login</h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Access the Class Leader portal</p>
          </div>
          <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,215,0,0.4), transparent)', marginBottom: 28 }} />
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
              style={{ width: '100%', padding: '14px', marginTop: 8, background: loading ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #b8860b, #ffd700)', border: 'none', borderRadius: 'var(--radius-sm)', color: loading ? 'var(--text-muted)' : '#0a0e1a', fontSize: '1rem', fontWeight: 700, fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.08em', cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.3s', boxShadow: loading ? 'none' : '0 0 20px rgba(255,215,0,0.5)' }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 0 35px rgba(255,215,0,0.7)'; } }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = loading ? 'none' : '0 0 20px rgba(255,215,0,0.5)'; }}>
              {loading ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />Signing in...</span> : 'Sign In →'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <Link to="/admin/login" style={{ fontSize: '0.83rem', color: 'var(--text-muted)', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#ffd700'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
              Are you an Admin? Login here →
            </Link>
            <div style={{ marginTop: 12 }}>
              <Link to="/cl/signup" style={{ fontSize: '0.83rem', color: '#ffd700', textDecoration: 'none' }}>
                New Class Leader? Create an account →
              </Link>
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: 20, fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.08em' }}>⚡ SMARTOTHON — Innovation Gateway</div>
      </div>
    </div>
  );
};

export default CLLogin;
