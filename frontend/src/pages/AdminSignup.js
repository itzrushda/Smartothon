import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AdminSignup = () => {
  const [form, setForm] = useState({
    currentUsername: '',
    currentPassword: '',
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [setup, setSetup] = useState({ loading: true, canSignup: false, mode: null });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/auth/admin-signup-status')
      .then(({ data }) => setSetup({
        loading: false,
        canSignup: data.canSignup,
        mode: data.mode,
      }))
      .catch(err => {
        setSetup({ loading: false, canSignup: false, mode: null });
        setError(err.response?.data?.message || 'Could not check Admin setup status.');
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await API.post('/auth/admin-signup', {
        ...(setup.mode === 'replace' && {
          currentUsername: form.currentUsername,
          currentPassword: form.currentPassword,
        }),
        username: form.username,
        password: form.password,
      });
      login(data.user, data.token);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create the Admin account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden', padding: 20 }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,212,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.025) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 440 }}>
        <Link to="/admin/login" style={{ display: 'inline-flex', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24, textDecoration: 'none' }}>
          ← Back to Admin Login
        </Link>
        <div className="auth-card" style={{ background: 'var(--bg-card)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: 'var(--radius-lg)', padding: '40px 36px', boxShadow: '0 25px 60px rgba(0,0,0,0.5), 0 0 40px rgba(0,212,255,0.1)' }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🔐</div>
            <h1 style={{ fontSize: '1.4rem', fontFamily: 'Orbitron, sans-serif', color: 'var(--neon-blue)', letterSpacing: '0.08em', marginBottom: 6 }}>
              {setup.mode === 'replace' ? 'Set Your Admin Credentials' : 'Create Admin Account'}
            </h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {setup.mode === 'replace'
                ? 'Verify the current Admin account, then save your new username and password.'
                : 'Create the first Admin account for this database.'}
            </p>
          </div>
          {error && <div className="alert alert-error" role="alert" style={{ marginBottom: 20 }}>⚠️ {error}</div>}
          {!setup.loading && !setup.canSignup && !error && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 20 }}>
              Admin setup is closed. Please sign in with the existing Admin account.
            </div>
          )}
          {setup.canSignup && <form onSubmit={handleSubmit}>
            {setup.mode === 'replace' && (
              <>
                <div className="form-group">
                  <label htmlFor="current-admin-username">Current Admin Username</label>
                  <input id="current-admin-username" type="text" className="form-control" value={form.currentUsername} onChange={e => setForm({ ...form, currentUsername: e.target.value })} autoComplete="username" required />
                </div>
                <div className="form-group">
                  <label htmlFor="current-admin-password">Current Admin Password</label>
                  <input id="current-admin-password" type="password" className="form-control" value={form.currentPassword} onChange={e => setForm({ ...form, currentPassword: e.target.value })} autoComplete="current-password" required />
                </div>
                <div style={{ height: 1, background: 'var(--border-color)', margin: '20px 0' }} />
              </>
            )}
            <div className="form-group">
              <label htmlFor="admin-username">New Admin Username</label>
              <input id="admin-username" type="text" className="form-control" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} autoComplete="username" required />
            </div>
            <div className="form-group">
              <label htmlFor="admin-password">Password</label>
              <input id="admin-password" type="password" className="form-control" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} autoComplete="new-password" minLength={8} required />
            </div>
            <div className="form-group">
              <label htmlFor="admin-confirm-password">Confirm Password</label>
              <input id="admin-confirm-password" type="password" className="form-control" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} autoComplete="new-password" minLength={8} required />
            </div>
            <button type="submit" disabled={loading || setup.loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14, marginTop: 8 }}>
              {loading ? 'Saving...' : setup.mode === 'replace' ? 'Save Admin Credentials' : 'Create Admin Account'}
            </button>
          </form>}
        </div>
      </div>
    </div>
  );
};

export default AdminSignup;
