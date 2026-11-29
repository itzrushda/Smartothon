import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

const CLSignup = () => {
  const [form, setForm] = useState({
    name: '',
    username: '',
    collegeName: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await API.post('/auth/cl-signup', {
        name: form.name,
        username: form.username,
        collegeName: form.collegeName,
        password: form.password,
      });
      login(data.user, data.token);
      navigate('/cl/register');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden', padding: '20px' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,212,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.025) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(255,215,0,0.08) 0%, transparent 65%)' }} />
      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 440, animation: 'fadeInUp 0.5s ease' }}>
        <Link to="/home" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24 }}>
          ← Back to Home
        </Link>
        <div className="auth-card" style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,215,0,0.3)', borderRadius: 'var(--radius-lg)', padding: '40px 36px', boxShadow: '0 25px 60px rgba(0,0,0,0.5), 0 0 40px rgba(255,215,0,0.1)' }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12, filter: 'drop-shadow(0 0 10px #ffd700)' }}>👤</div>
            <h1 style={{ fontSize: '1.4rem', fontFamily: 'Orbitron, sans-serif', color: '#ffd700', letterSpacing: '0.08em', marginBottom: 6 }}>Create CL Account</h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Create your Class Leader login</p>
          </div>
          {error && <div className="alert alert-error" role="alert">⚠️ {error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="cl-name">Full Name</label>
              <input id="cl-name" className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoComplete="name" required />
            </div>
            <div className="form-group">
              <label htmlFor="cl-username">Username</label>
              <input id="cl-username" className="form-control" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} autoComplete="username" required />
            </div>
            <div className="form-group">
              <label htmlFor="cl-college">College Name</label>
              <input id="cl-college" className="form-control" placeholder="Enter your college name" value={form.collegeName} onChange={e => setForm({ ...form, collegeName: e.target.value })} required />
            </div>
            <div className="form-group">
              <label htmlFor="cl-password">Password</label>
              <input id="cl-password" type="password" className="form-control" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} autoComplete="new-password" minLength={8} required />
            </div>
            <div className="form-group">
              <label htmlFor="cl-confirm-password">Confirm Password</label>
              <input id="cl-confirm-password" type="password" className="form-control" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} autoComplete="new-password" minLength={8} required />
            </div>
            <button type="submit" disabled={loading} className="btn btn-gold" style={{ width: '100%', justifyContent: 'center', padding: 14, marginTop: 8 }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: 20, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Already have an account? <Link to="/cl/login" style={{ color: '#ffd700' }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CLSignup;
