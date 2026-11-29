import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AdminSettings = () => {
  const { user, token, login } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newUsername: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      setError('New passwords do not match.'); return;
    }
    if (!form.newUsername && !form.newPassword) {
      setError('Please provide at least a new username or new password.'); return;
    }
    setLoading(true);
    try {
      const { data } = await API.put('/admin/credentials', {
        currentPassword: form.currentPassword,
        username: form.newUsername || undefined,
        password: form.newPassword || undefined,
      });
      if (data.username && data.username !== user?.username) {
        login({ ...user, username: data.username }, token);
      }
      setSuccess('Settings updated successfully!');
      setForm({ currentPassword: '', newUsername: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update settings.');
    } finally { setLoading(false); }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div style={{ marginBottom: 32, animation: 'fadeInUp 0.4s ease' }}>
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--neon-blue)', marginBottom: 6 }}>Admin Panel</div>
          <h1 style={{ fontSize: '1.8rem', fontFamily: 'Orbitron, sans-serif', color: '#fff', marginBottom: 4 }}>Settings</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Manage your admin account credentials</p>
        </div>

        <div style={{ maxWidth: 560, animation: 'fadeInUp 0.4s ease 0.1s both' }}>
          {/* Profile Info Card */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 'var(--radius-md)', padding: '24px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg, #0066ff, #00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800, color: '#fff', boxShadow: '0 0 20px rgba(0,212,255,0.4)', flexShrink: 0 }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginBottom: 4 }}>{user?.name}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Username: <span style={{ color: 'var(--neon-blue)' }}>{user?.username}</span></div>
              <div style={{ fontSize: '0.78rem', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 10, padding: '2px 10px', display: 'inline-block', marginTop: 6, color: 'var(--neon-blue)' }}>Admin</div>
            </div>
          </div>

          {/* Change Credentials Card */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '28px' }}>
            <h3 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.95rem', color: 'var(--neon-blue)', marginBottom: 24, letterSpacing: '0.08em' }}>⚙️ Change Credentials</h3>

            {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>⚠️ {error}</div>}
            {success && <div className="alert alert-success" style={{ marginBottom: 20 }}>✅ {success}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Current Password <span style={{ color: 'var(--danger)' }}>*</span></label>
                <input type="password" className="form-control" placeholder="Enter your current password" value={form.currentPassword} onChange={e => setForm({ ...form, currentPassword: e.target.value })} required />
              </div>

              <div style={{ height: 1, background: 'var(--border-color)', margin: '20px 0' }} />
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Update (fill what you want to change)</div>

              <div className="form-group">
                <label>New Username</label>
                <input type="text" className="form-control" placeholder="Leave blank to keep current" value={form.newUsername} onChange={e => setForm({ ...form, newUsername: e.target.value })} autoComplete="off" />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input type="password" className="form-control" placeholder="Leave blank to keep current" value={form.newPassword} onChange={e => setForm({ ...form, newPassword: e.target.value })} autoComplete="new-password" />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input type="password" className="form-control" placeholder="Repeat new password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} autoComplete="new-password" />
              </div>

              <button type="submit" disabled={loading}
                style={{ width: '100%', padding: '13px', background: loading ? 'rgba(255,255,255,0.08)' : 'linear-gradient(135deg, #0066ff, #00d4ff)', border: 'none', borderRadius: 'var(--radius-sm)', color: loading ? 'var(--text-muted)' : '#fff', fontSize: '0.95rem', fontWeight: 700, fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.08em', cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.3s', boxShadow: loading ? 'none' : '0 0 20px rgba(0,212,255,0.4)' }}>
                {loading ? 'Saving...' : '💾 Save Changes'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminSettings;
