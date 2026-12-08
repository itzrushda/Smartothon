import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import StatsCard from '../components/StatsCard';
import StudentDetailsModal from '../components/StudentDetailsModal';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const StatusBadge = ({ status }) => (
  <span className={`badge badge-${status}`}>
    {status === 'pending' ? '⏳' : status === 'approved' ? '✅' : '❌'} {status}
  </span>
);

const CLDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.get('/cl/registrations');
      const regs = data.registrations || data || [];
      setRegistrations(regs);
      setStats({
        total: regs.length,
        pending: regs.filter(r => r.status === 'pending').length,
        approved: regs.filter(r => r.status === 'approved').length,
        rejected: regs.filter(r => r.status === 'rejected').length,
      });
    } catch (err) {
      setRegistrations([]);
      setStats({ total: 0, pending: 0, approved: 0, rejected: 0 });
      setError(err.response?.data?.message || 'Could not load your registrations.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const filtered = registrations.filter(r => {
    const q = search.toLowerCase();
    const teamMatch = Array.isArray(r.teamMembers) && r.teamMembers.some(m =>
      (m.name || '').toLowerCase().includes(q) ||
      (m.mobileNumber || '').toLowerCase().includes(q) ||
      (m.studentClass || '').toLowerCase().includes(q)
    );
    return (
      !search ||
      r.studentName?.toLowerCase().includes(q) ||
      (r.mobileNumber || '').toLowerCase().includes(q) ||
      (r.studentClass || r.className || '').toLowerCase().includes(q) ||
      (r.rollNo || '').toLowerCase().includes(q) ||
      teamMatch
    );
  });

  return (
    <div className="dashboard-layout">
      <Sidebar role="cl" />
      <main className="main-content">
        {/* Header */}
        <div style={{ marginBottom: 32, animation: 'fadeInUp 0.4s ease' }}>
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#ffd700', marginBottom: 6 }}>CL Portal</div>
          <h1 style={{ fontSize: '1.8rem', fontFamily: 'Orbitron, sans-serif', color: '#fff', marginBottom: 6 }}>
            Welcome, <span style={{ color: '#ffd700', textShadow: '0 0 15px rgba(255,215,0,0.4)' }}>{user?.name}</span>
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ background: 'rgba(255,215,0,0.12)', border: '1px solid rgba(255,215,0,0.3)', color: '#ffd700', padding: '4px 14px', borderRadius: 20, fontSize: '0.82rem', fontWeight: 600 }}>
              🏫 {user?.collegeName || user?.className}
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Class Leader Dashboard</span>
          </div>
        </div>

        {/* Stats */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><div className="spinner" /></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
            <StatsCard title="My Submissions" value={stats.total} icon="📋" color="blue" />
            <StatsCard title="Pending" value={stats.pending} icon="⏳" color="amber" />
            <StatsCard title="Approved" value={stats.approved} icon="✅" color="green" />
            <StatsCard title="Rejected" value={stats.rejected} icon="❌" color="red" />
          </div>
        )}

        {/* Register CTA */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(255,215,0,0.08) 0%, rgba(255,149,0,0.05) 100%)',
          border: '1px solid rgba(255,215,0,0.25)',
          borderRadius: 'var(--radius-md)', padding: '24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 20, flexWrap: 'wrap', marginBottom: 32,
          animation: 'fadeInUp 0.4s ease 0.1s both',
        }}>
          <div>
            <h3 style={{ color: '#ffd700', fontFamily: 'Orbitron, sans-serif', fontSize: '1rem', marginBottom: 6, letterSpacing: '0.05em' }}>Register a Student</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Submit a new student registration for Smartothon events.</p>
          </div>
          <Link to="/cl/register">
            <button style={{ padding: '12px 28px', background: 'linear-gradient(135deg, #b8860b, #ffd700)', border: 'none', borderRadius: 'var(--radius-sm)', color: '#0a0e1a', fontWeight: 700, fontFamily: 'Orbitron, sans-serif', fontSize: '0.9rem', cursor: 'pointer', boxShadow: '0 0 20px rgba(255,215,0,0.4)', transition: 'all 0.3s', whiteSpace: 'nowrap' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 0 30px rgba(255,215,0,0.6)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(255,215,0,0.4)'; }}>
              ➕ Register Student
            </button>
          </Link>
        </div>

        {/* Submissions Table */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', overflow: 'hidden', animation: 'fadeInUp 0.4s ease 0.2s both' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <h3 style={{ fontSize: '1rem', color: '#fff', fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.05em' }}>My Registrations</h3>
            <input type="text" className="form-control" placeholder="🔍  Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 240 }} />
          </div>
          {error && (
            <div className="alert alert-error" style={{ margin: 20 }}>
              ⚠️ {error}{' '}
              <button type="button" onClick={fetchData} disabled={loading}>Retry</button>
            </div>
          )}
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center' }}><div className="spinner" /></div>
          ) : (
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr><th>#</th><th>Student Name</th><th>Mobile No</th><th>Class</th><th>CL Name</th><th>Event</th><th>Status</th><th>Submitted</th><th>Remarks</th><th>Details</th></tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={10} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No registrations yet. <Link to="/cl/register" style={{ color: '#ffd700' }}>Register one →</Link>
                    </td></tr>
                  ) : filtered.map((r, i) => (
                    <tr key={r._id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{i + 1}</td>
                      <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(r)}
                          style={{ background: 'none', border: 'none', color: 'inherit', fontWeight: 600, padding: 0, textAlign: 'left', textDecoration: 'underline', textDecorationColor: 'rgba(0,212,255,0.4)', cursor: 'pointer' }}
                        >
                          {r.studentName}
                        </button>
                        {Array.isArray(r.teamMembers) && r.teamMembers.length > 1 && (
                          <span style={{ marginLeft: 8, fontSize: '0.72rem', color: 'var(--gold)', background: 'rgba(255,215,0,0.12)', padding: '2px 7px', borderRadius: 10 }}>
                            👥 Team ({r.teamMembers.length})
                          </span>
                        )}
                      </td>
                      <td><code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 7px', borderRadius: 4, fontSize: '0.82rem' }}>{r.mobileNumber || r.rollNo || '—'}</code></td>
                      <td>{r.studentClass || r.className || '—'}</td>
                      <td style={{ color: 'var(--gold)', fontSize: '0.85rem', fontWeight: 500 }}>{r.clName || user?.name || user?.username || '—'}</td>
                      <td><span style={{ color: 'var(--neon-blue)', fontSize: '0.85rem' }}>{r.event}</span></td>
                      <td><StatusBadge status={r.status} /></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{formatDate(r.submittedAt || r.createdAt)}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: 160 }}>
                        {(r.rejectionReason || r.rejectReason) ? (
                          <span title={r.rejectionReason || r.rejectReason} style={{ color: '#ef4444', cursor: 'help' }}>
                            💬 {(r.rejectionReason || r.rejectReason).substring(0, 30)}{(r.rejectionReason || r.rejectReason).length > 30 ? '...' : ''}
                          </span>
                        ) : '—'}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelectedStudent(r)}
                        >
                          👁 View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <StudentDetailsModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          fallbackClName={user?.name || user?.username || ''}
        />
      </main>
    </div>
  );
};

export default CLDashboard;
