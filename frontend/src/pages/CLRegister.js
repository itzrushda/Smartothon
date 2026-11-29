import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const EVENTS = [
  { value: 'Tech Battle', icon: '💻', color: '#00d4ff' },
  { value: 'Blind Coding', icon: '🕶️', color: '#7c3aed' },
  { value: 'Founder Arena', icon: '🚀', color: '#ffd700' },
  { value: 'Palette of Pixels', icon: '🎨', color: '#ff9500' },
  { value: 'Trail Hunt', icon: '🗺️', color: '#10b981' },
];

const CLRegister = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ studentName: '', rollNo: '', events: [] });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [eventDropdownOpen, setEventDropdownOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.events.length === 0) {
      setError('Please select at least one game or event.');
      return;
    }
    setLoading(true);
    try {
      await API.post('/cl/registrations', {
        studentName: form.studentName,
        rollNo: form.rollNo,
        events: form.events,
      });
      setSubmitted({
        ...form,
        collegeName: user?.collegeName || user?.className,
      });
      setSuccess(true);
      setForm({ studentName: '', rollNo: '', events: [] });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit registration. Please try again.');
    } finally { setLoading(false); }
  };

  if (success) {
    return (
      <div className="dashboard-layout">
        <Sidebar role="cl" />
        <main className="main-content">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 48px)' }}>
            <div style={{ textAlign: 'center', maxWidth: 480, padding: '20px', animation: 'fadeInUp 0.5s ease' }}>
              {/* Success animation */}
              <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(16,185,129,0.1))', border: '2px solid rgba(16,185,129,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', margin: '0 auto 28px', boxShadow: '0 0 30px rgba(16,185,129,0.3)', animation: 'glowPulse 2s ease-in-out infinite' }}>
                ✅
              </div>
              <h2 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.6rem', color: '#10b981', marginBottom: 12, textShadow: '0 0 20px rgba(16,185,129,0.4)' }}>
                Registered!
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.7 }}>
                <strong style={{ color: '#fff' }}>{submitted?.studentName}</strong> ({submitted?.rollNo}) has been successfully registered for{' '}
                <strong style={{ color: 'var(--neon-blue)' }}>{submitted?.events.join(', ')}</strong>.
                <br />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>College: {submitted?.collegeName} · Status: Pending Review</span>
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={() => setSuccess(false)}>➕ Register Another</button>
                <Link to="/cl/dashboard"><button className="btn btn-outline">📋 View All</button></Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar role="cl" />
      <main className="main-content">
        {/* Header */}
        <div style={{ marginBottom: 20, animation: 'fadeInUp 0.4s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Link to="/cl/dashboard" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#ffd700'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
              ← Dashboard
            </Link>
            <span style={{ color: 'var(--text-muted)' }}>/</span>
            <span style={{ fontSize: '0.85rem', color: '#ffd700' }}>Register Student</span>
          </div>
          <h1 style={{ fontSize: '1.8rem', fontFamily: 'Orbitron, sans-serif', color: '#fff', marginBottom: 4 }}>Register Student</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Enter student details and choose a Smartothon game or event</p>
        </div>

        <div style={{ width: '100%', maxWidth: 760, background: 'var(--bg-card)', border: '1px solid rgba(255,215,0,0.2)', borderRadius: 'var(--radius-md)', padding: '24px', animation: 'fadeInUp 0.4s ease 0.1s both' }}>
            <h3 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.95rem', color: '#ffd700', marginBottom: 16, letterSpacing: '0.08em' }}>📝 Student Information</h3>

            {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>⚠️ {error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>Student Full Name <span style={{ color: 'var(--danger)' }}>*</span></label>
                <input type="text" className="form-control" placeholder="e.g. Ahmed Khan" value={form.studentName} onChange={e => setForm({ ...form, studentName: e.target.value })} required />
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>Roll Number <span style={{ color: 'var(--danger)' }}>*</span></label>
                <input type="text" className="form-control" placeholder="e.g. CS-21-101" value={form.rollNo} onChange={e => setForm({ ...form, rollNo: e.target.value })} required />
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>College</label>
                <input type="text" className="form-control" value={user?.collegeName || user?.className || ''} disabled style={{ opacity: 0.6, cursor: 'not-allowed', background: 'rgba(255,255,255,0.03)' }} />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>Auto-filled from your profile</div>
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>Games / Events <span style={{ color: 'var(--danger)' }}>*</span></label>
                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    className="form-control"
                    onClick={() => setEventDropdownOpen(open => !open)}
                    aria-expanded={eventDropdownOpen}
                    aria-controls="event-options"
                    style={{ textAlign: 'left', whiteSpace: 'normal', minHeight: 46 }}
                  >
                    {form.events.length ? form.events.join(', ') : 'Select one or more games / events'}
                    <span style={{ float: 'right' }}>{eventDropdownOpen ? '▲' : '▼'}</span>
                  </button>
                  {eventDropdownOpen && (
                    <div
                      id="event-options"
                      role="group"
                      aria-label="Select games or events"
                      style={{
                        position: 'absolute',
                        zIndex: 2,
                        top: 'calc(100% + 4px)',
                        left: 0,
                        right: 0,
                        maxHeight: 220,
                        overflowY: 'auto',
                        padding: 8,
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                        boxShadow: '0 12px 24px rgba(0,0,0,0.35)',
                      }}
                    >
                      {EVENTS.map(ev => (
                        <label key={ev.value} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 8px', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={form.events.includes(ev.value)}
                            onChange={e => setForm({
                              ...form,
                              events: e.target.checked
                                ? [...form.events, ev.value]
                                : form.events.filter(event => event !== ev.value),
                            })}
                          />
                          <span>{ev.icon} {ev.value}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>Choose one or more games.</div>
              </div>

              <button type="submit" disabled={loading}
                style={{ width: '100%', padding: '14px', marginTop: 8, background: loading ? 'rgba(255,255,255,0.08)' : 'linear-gradient(135deg, #b8860b, #ffd700)', border: 'none', borderRadius: 'var(--radius-sm)', color: loading ? 'var(--text-muted)' : '#0a0e1a', fontSize: '1rem', fontWeight: 700, fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.08em', cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.3s', boxShadow: loading ? 'none' : '0 0 20px rgba(255,215,0,0.4)' }}
                onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 0 30px rgba(255,215,0,0.6)'; } }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = loading ? 'none' : '0 0 20px rgba(255,215,0,0.4)'; }}>
                {loading ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />Submitting...</span> : '🚀 Submit Registration'}
              </button>
            </form>
        </div>
      </main>
    </div>
  );
};

export default CLRegister;
