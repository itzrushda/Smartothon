import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import StatsCard from '../components/StatsCard';
import Modal from '../components/Modal';
import StudentDetailsModal from '../components/StudentDetailsModal';
import DeleteStudentModal from '../components/DeleteStudentModal';
import ExportExcelControl from '../components/ExportExcelControl';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, registrationsRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/registrations'),
      ]);
      setStats(statsRes.data);
      setRegistrations(registrationsRes.data.registrations || registrationsRes.data || []);
    } catch (err) {
      setStats({ total: 0, pending: 0, approved: 0, rejected: 0 });
      setRegistrations([]);
      setError(err.response?.data?.message || 'Could not load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleApprove = async (id) => {
    setActionLoading(id);
    setError('');
    try {
      await API.put(`/admin/registrations/${id}/approve`);
      setSuccessMsg('Registration approved!');
      setSelectedStudent(null);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not approve this registration.');
    } finally {
      setActionLoading('');
    }
  };

  const handleReject = async () => {
    if (!rejectModal || !rejectReason.trim()) return;
    setActionLoading(rejectModal._id);
    setError('');
    try {
      await API.put(`/admin/registrations/${rejectModal._id}/reject`, { reason: rejectReason });
      setSuccessMsg('Registration rejected.');
      setRejectModal(null);
      setSelectedStudent(null);
      setRejectReason('');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reject this registration.');
    } finally {
      setActionLoading('');
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setActionLoading(deleteModal._id);
    setError('');
    try {
      await API.delete(`/admin/registrations/${deleteModal._id}`);
      setSuccessMsg('Student registration deleted.');
      setDeleteModal(null);
      setSelectedStudent(null);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete this student registration.');
    } finally {
      setActionLoading('');
    }
  };

  const formatDate = (d) => d
    ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '—';

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        {/* Page Header */}
        <div style={{ marginBottom: 32, animation: 'fadeInUp 0.4s ease', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: '0.78rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--neon-blue)', marginBottom: 6 }}>Admin Panel</div>
            <h1 style={{ fontSize: '1.8rem', fontFamily: 'Orbitron, sans-serif', color: '#fff', marginBottom: 4 }}>Dashboard</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Welcome back, <span style={{ color: 'var(--neon-blue)' }}>{user?.name}</span>. Here's the overview.</p>
          </div>
          <ExportExcelControl
            registrations={registrations}
            disabled={loading}
            onExported={({ fileName, exportedCount, sheetCount }) => {
              setSuccessMsg(`Downloaded ${fileName} (${exportedCount} students across ${sheetCount} sheets)!`);
              setTimeout(() => setSuccessMsg(''), 4000);
            }}
          />
        </div>

        {successMsg && (
          <div className="alert alert-success" style={{ marginBottom: 20 }}>
            ✅ {successMsg}
          </div>
        )}

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20 }}>
            ⚠️ {error}{' '}
            <button type="button" onClick={fetchData} disabled={loading}>Retry</button>
          </div>
        )}

        {/* Stats */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><div className="spinner" /></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 36 }}>
            <StatsCard title="Total Registrations" value={stats.total} icon="📊" color="blue" subtitle="All time" />
            <StatsCard title="Pending Review" value={stats.pending} icon="⏳" color="amber" subtitle="Awaiting action" />
            <StatsCard title="Approved" value={stats.approved} icon="✅" color="green" subtitle="Confirmed" />
            <StatsCard title="Rejected" value={stats.rejected} icon="❌" color="red" subtitle="Declined" />
          </div>
        )}

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 36 }}>
          {[
            { label: 'Manage CLs', icon: '👥', to: '/admin/cls', color: '#7c3aed', desc: 'Add or remove Class Leaders' },
            { label: 'Registrations', icon: '📋', to: '/admin/registrations', color: '#00d4ff', desc: 'Review pending applications' },
            { label: 'Settings', icon: '⚙️', to: '/admin/settings', color: '#ffd700', desc: 'Update admin credentials' },
          ].map(item => (
            <Link key={item.to} to={item.to} style={{ textDecoration: 'none' }}>
              <div style={{ background: 'var(--bg-card)', border: `1px solid ${item.color}25`, borderRadius: 'var(--radius-md)', padding: '20px', display: 'flex', alignItems: 'center', gap: 16, transition: 'all 0.3s', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = item.color + '60'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px rgba(0,0,0,0.3), 0 0 20px ${item.color}20`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = item.color + '25'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                <div style={{ width: 48, height: 48, background: `${item.color}18`, border: `1px solid ${item.color}30`, borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>{item.icon}</div>
                <div>
                  <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem', marginBottom: 3 }}>{item.label}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* All student registrations */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', overflow: 'hidden', animation: 'fadeInUp 0.5s ease 0.2s both' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '1rem', color: '#fff', fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.05em' }}>All Student Registrations</h3>
            <Link to="/admin/registrations" style={{ fontSize: '0.82rem', color: 'var(--neon-blue)', textDecoration: 'none' }}>Manage Registrations →</Link>
          </div>
          {registrations.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>No student registrations found.</div>
          ) : (
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>Student</th><th>Mobile No</th><th>Class</th><th>College</th><th>Event</th><th>Registered By (CL)</th><th>Status</th><th>Date</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map(r => (
                    <tr key={r._id}>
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
                            👥 {r.teamMembers.length}
                          </span>
                        )}
                      </td>
                      <td>{r.mobileNumber || r.rollNo || '—'}</td>
                      <td>{r.studentClass || r.className || '—'}</td>
                      <td>{r.collegeName || '—'}</td>
                      <td><span style={{ color: 'var(--neon-blue)', fontSize: '0.85rem' }}>{r.event}</span></td>
                      <td style={{ color: 'var(--gold)', fontWeight: 500 }}>{r.clName || r.clId?.name || r.clId?.username || '—'}</td>
                      <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                      <td>{formatDate(r.submittedAt || r.createdAt)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setSelectedStudent(r)}
                            title="View student details"
                          >
                            👁
                          </button>
                          {r.status !== 'approved' && (
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => handleApprove(r._id)}
                              disabled={actionLoading === r._id}
                            >
                              {actionLoading === r._id ? '...' : '✅'}
                            </button>
                          )}
                          {r.status !== 'rejected' && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => {
                                setRejectModal(r);
                                setRejectReason('');
                              }}
                              disabled={actionLoading === r._id}
                            >
                              ❌
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setDeleteModal(r)}
                            disabled={actionLoading === r._id}
                            title="Delete student"
                            style={{ borderColor: 'rgba(239,68,68,0.5)', color: 'var(--danger)' }}
                          >
                            🗑️
                          </button>
                        </div>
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
          onApprove={handleApprove}
          onReject={(student) => {
            setSelectedStudent(null);
            setRejectModal(student);
            setRejectReason('');
          }}
          onDelete={(student) => {
            setSelectedStudent(null);
            setDeleteModal(student);
          }}
          actionLoading={actionLoading === selectedStudent?._id}
        />

        <DeleteStudentModal
          student={deleteModal}
          onClose={() => setDeleteModal(null)}
          onConfirm={handleDelete}
          loading={actionLoading === deleteModal?._id}
        />

        <Modal
          isOpen={!!rejectModal}
          onClose={() => setRejectModal(null)}
          title="❌ Reject Registration"
          size="sm"
        >
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 16 }}>
            Rejecting <strong style={{ color: '#fff' }}>{rejectModal?.studentName}</strong> ({rejectModal?.event})
            {(rejectModal?.clName || rejectModal?.clId?.name) ? ` — registered by CL ${rejectModal?.clName || rejectModal?.clId?.name}` : ''}.
          </p>
          <div className="form-group">
            <label>Rejection Reason <span style={{ color: 'var(--danger)' }}>*</span></label>
            <textarea
              className="form-control"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for rejection"
              style={{ resize: 'vertical' }}
            />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setRejectModal(null)}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleReject}
              disabled={!rejectReason.trim() || actionLoading === rejectModal?._id}
              style={{ flex: 1, justifyContent: 'center', opacity: !rejectReason.trim() ? 0.5 : 1 }}
            >
              {actionLoading === rejectModal?._id ? 'Rejecting...' : 'Confirm Reject'}
            </button>
          </div>
        </Modal>
      </main>
    </div>
  );
};

export default AdminDashboard;
