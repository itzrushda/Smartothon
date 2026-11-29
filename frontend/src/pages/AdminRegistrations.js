import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import API from '../api/axios';

const EVENTS = ['Tech Battle', 'Blind Coding', 'Founder Arena', 'Palette of Pixels', 'Trail Hunt'];
const TABS = ['all', 'pending', 'approved', 'rejected'];

const StatusBadge = ({ status }) => (
  <span className={`badge badge-${status}`}>
    {status === 'pending' ? '⏳' : status === 'approved' ? '✅' : '❌'} {status}
  </span>
);

const AdminRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('');

  const fetchRegs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = activeTab !== 'all' ? `?status=${activeTab}` : '';
      const { data } = await API.get(`/admin/registrations${params}`);
      setRegistrations(data.registrations || data || []);
    } catch (err) {
      setRegistrations([]);
      setError(err.response?.data?.message || 'Could not load student registrations.');
    } finally { setLoading(false); }
  }, [activeTab]);

  useEffect(() => { fetchRegs(); }, [fetchRegs]);

  const handleApprove = async (id) => {
    setActionLoading(id);
    setError('');
    try {
      await API.put(`/admin/registrations/${id}/approve`);
      setSuccessMsg('Registration approved!');
      fetchRegs();
      setTimeout(() => setSuccessMsg(''), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not approve this registration.');
    } finally { setActionLoading(''); }
  };

  const handleReject = async () => {
    if (!rejectModal) return;
    setActionLoading(rejectModal._id);
    setError('');
    try {
      await API.put(`/admin/registrations/${rejectModal._id}/reject`, { reason: rejectReason });
      setSuccessMsg('Registration rejected.');
      setRejectModal(null); setRejectReason('');
      fetchRegs();
      setTimeout(() => setSuccessMsg(''), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reject this registration.');
    } finally { setActionLoading(''); }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const getCLName = (registration) =>
    registration.clName || registration.clId?.name || '';

  const filtered = registrations.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = !search || r.studentName.toLowerCase().includes(q) || r.rollNo.toLowerCase().includes(q) || (r.collegeName || r.className || '').toLowerCase().includes(q) || getCLName(r).toLowerCase().includes(q);
    const matchEvent = !eventFilter || r.event === eventFilter;
    return matchSearch && matchEvent;
  });

  const tabCounts = {
    all: registrations.length,
    pending: registrations.filter(r => r.status === 'pending').length,
    approved: registrations.filter(r => r.status === 'approved').length,
    rejected: registrations.filter(r => r.status === 'rejected').length,
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        {/* Header */}
        <div style={{ marginBottom: 28, animation: 'fadeInUp 0.4s ease' }}>
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--neon-blue)', marginBottom: 6 }}>Admin Panel</div>
          <h1 style={{ fontSize: '1.8rem', fontFamily: 'Orbitron, sans-serif', color: '#fff', marginBottom: 4 }}>Registrations</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Review and manage all student registrations</p>
        </div>

        {successMsg && <div className="alert alert-success" style={{ marginBottom: 20 }}>✅ {successMsg}</div>}
        {error && <div className="alert alert-error" role="alert" style={{ marginBottom: 20 }}>⚠️ {error}</div>}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', padding: 4, marginBottom: 24, width: 'fit-content' }}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{
                padding: '8px 20px', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, textTransform: 'capitalize', letterSpacing: '0.03em', transition: 'all 0.2s',
                background: activeTab === tab ? (tab === 'pending' ? 'rgba(245,158,11,0.2)' : tab === 'approved' ? 'rgba(16,185,129,0.2)' : tab === 'rejected' ? 'rgba(239,68,68,0.2)' : 'rgba(0,212,255,0.15)') : 'transparent',
                color: activeTab === tab ? (tab === 'pending' ? '#f59e0b' : tab === 'approved' ? '#10b981' : tab === 'rejected' ? '#ef4444' : 'var(--neon-blue)') : 'var(--text-muted)',
                boxShadow: activeTab === tab ? 'inset 0 0 0 1px rgba(255,255,255,0.1)' : 'none',
              }}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              <span style={{ marginLeft: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: '1px 7px', fontSize: '0.75rem' }}>{tabCounts[tab]}</span>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          <input type="text" className="form-control" placeholder="🔍  Search students..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 300 }} />
          <select className="form-control" value={eventFilter} onChange={e => setEventFilter(e.target.value)} style={{ maxWidth: 220 }}>
            <option value="">All Events</option>
            {EVENTS.map(ev => <option key={ev} value={ev}>{ev}</option>)}
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper" style={{ animation: 'fadeInUp 0.4s ease 0.1s both' }}>
            <table>
              <thead>
                <tr><th>#</th><th>Student Name</th><th>Roll No</th><th>College</th><th>Event</th><th>CL Name</th><th>Status</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No registrations found.</td></tr>
                ) : filtered.map((r, i) => (
                  <tr key={r._id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{i + 1}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{r.studentName}</td>
                    <td><code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 7px', borderRadius: 4, fontSize: '0.82rem' }}>{r.rollNo}</code></td>
                    <td style={{ fontSize: '0.85rem' }}>{r.collegeName || r.className}</td>
                    <td><span style={{ color: 'var(--neon-blue)', fontSize: '0.85rem', fontWeight: 500 }}>{r.event}</span></td>
                    <td style={{ fontSize: '0.85rem' }}>{getCLName(r) || '—'}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{formatDate(r.createdAt)}</td>
                    <td>
                      {r.status === 'pending' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-success btn-sm" disabled={actionLoading === r._id} onClick={() => handleApprove(r._id)} title="Approve">
                            {actionLoading === r._id ? '...' : '✅'}
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => { setRejectModal(r); setRejectReason(''); }} title="Reject">❌</button>
                        </div>
                      )}
                      {r.status === 'rejected' && r.rejectReason && (
                        <span title={r.rejectReason} style={{ fontSize: '0.78rem', color: 'var(--text-muted)', cursor: 'help' }}>💬 Reason</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Reject Modal */}
        <Modal isOpen={!!rejectModal} onClose={() => setRejectModal(null)} title="❌ Reject Registration" size="sm">
          <div style={{ marginBottom: 16, padding: '12px', background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Rejecting registration for <strong style={{ color: '#fff' }}>{rejectModal?.studentName}</strong>
              <br /><span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{rejectModal?.event} — {rejectModal?.rollNo}</span>
            </p>
          </div>
          <div className="form-group">
            <label>Reason for Rejection</label>
            <textarea className="form-control" placeholder="Explain why this registration is being rejected..." value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={3} required style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-outline" onClick={() => setRejectModal(null)} style={{ flex: 1 }}>Cancel</button>
            <button className="btn btn-danger" onClick={handleReject} disabled={!rejectReason.trim()} style={{ flex: 1 }}>Reject</button>
          </div>
        </Modal>
      </main>
    </div>
  );
};

export default AdminRegistrations;
