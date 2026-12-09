import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import StudentDetailsModal from '../components/StudentDetailsModal';
import DeleteStudentModal from '../components/DeleteStudentModal';
import ExportExcelControl from '../components/ExportExcelControl';
import API from '../api/axios';

const EVENTS = [
  'Tech Battle',
  'Blind Coding',
  'Founder Arena',
  'Palette of Pixels',
  'Trail Hunt',
  'IoT Workshop',
];

const TABS = ['all', 'pending', 'approved', 'rejected'];

const StatusBadge = ({ status }) => (
  <span className={`badge badge-${status}`}>
    {status === 'pending' ? '⏳' : status === 'approved' ? '✅' : '❌'} {status}
  </span>
);

const AdminRegistrations = () => {
  const [searchParams] = useSearchParams();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(() => {
    const status = searchParams.get('status');
    return TABS.includes(status) ? status : 'all';
  });
  const [rejectModal, setRejectModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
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
      const { data } = await API.get('/admin/registrations');

      setRegistrations(data.registrations || data || []);

    } catch (err) {
      setRegistrations([]);
      setError(
        err.response?.data?.message ||
        'Could not load student registrations.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRegs();
  }, [fetchRegs]);

  const handleApprove = async (id) => {
    setActionLoading(id);
    setError('');

    try {
      // UPDATED API CALL
      await API.put(`/admin/registrations/${id}/approve`);

      setSuccessMsg('Registration approved!');
      setSelectedStudent(null);
      fetchRegs();

      setTimeout(() => setSuccessMsg(''), 2500);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not approve this registration.'
      );
    } finally {
      setActionLoading('');
    }
  };
    const handleReject = async () => {
    if (!rejectModal) return;

    setActionLoading(rejectModal._id);
    setError('');

    try {
      // UPDATED API CALL
      await API.put(`/admin/registrations/${rejectModal._id}/reject`, {
        reason: rejectReason
      });

      setSuccessMsg('Registration rejected.');

      setRejectModal(null);
      setSelectedStudent(null);
      setRejectReason('');

      fetchRegs();

      setTimeout(() => setSuccessMsg(''), 2500);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not reject this registration.'
      );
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
      fetchRegs();
      setTimeout(() => setSuccessMsg(''), 2500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not delete this student registration.'
      );
    } finally {
      setActionLoading('');
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });

  const getCLName = (registration) =>
    registration.clName || registration.clId?.name || '';

  const filtered = registrations.filter(r => {
    const q = search.toLowerCase();

    const teamMatch = Array.isArray(r.teamMembers) && r.teamMembers.some(m =>
      (m.name || '').toLowerCase().includes(q) ||
      (m.mobileNumber || '').toLowerCase().includes(q) ||
      (m.studentClass || '').toLowerCase().includes(q)
    );

    const matchSearch =
      !search ||
      (r.studentName || '').toLowerCase().includes(q) ||
      (r.mobileNumber || '').toLowerCase().includes(q) ||
      (r.studentClass || r.className || '').toLowerCase().includes(q) ||
      (r.rollNo || '').toLowerCase().includes(q) ||
      (r.collegeName || '').toLowerCase().includes(q) ||
      getCLName(r).toLowerCase().includes(q) ||
      teamMatch;

    const matchEvent =
      !eventFilter || r.event === eventFilter;

    const matchStatus =
      activeTab === 'all' || r.status === activeTab;

    return matchSearch && matchEvent && matchStatus;
  });

  const tabCounts = {
    all: registrations.length,
    pending: registrations.filter(r => r.status === 'pending').length,
    approved: registrations.filter(r => r.status === 'approved').length,
    rejected: registrations.filter(r => r.status === 'rejected').length,
  };

  const tabColors = {
    all: 'var(--neon-blue)',
    pending: 'var(--warning)',
    approved: 'var(--success)',
    rejected: 'var(--danger)',
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <div style={{ marginBottom: 28, animation: 'fadeInUp 0.4s ease', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{
              fontSize: '0.78rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'var(--neon-blue)',
              marginBottom: 6
            }}>
              Admin Panel
            </div>
            <h1 style={{ fontSize: '1.8rem', fontFamily: 'Orbitron, sans-serif', color: '#fff', marginBottom: 4 }}>
              Registrations
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Review and manage all student registrations
            </p>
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
            <button type="button" onClick={fetchRegs} disabled={loading}>Retry</button>
          </div>
        )}

        {/* Filter Tabs & Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {TABS.map(tab => {
              const active = activeTab === tab;
              const color = tabColors[tab];
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '20px',
                    border: `1px solid ${active ? color : 'var(--border-color)'}`,
                    background: active ? color : 'var(--bg-card)',
                    color: active ? (tab === 'all' ? '#0a0e1a' : '#fff') : 'var(--text-secondary)',
                    fontWeight: active ? 700 : 500,
                    fontSize: '0.84rem',
                    textTransform: 'capitalize',
                    transition: 'var(--transition)',
                    boxShadow: active ? `0 0 16px ${color}50` : 'none',
                  }}
                >
                  {tab} ({tabCounts[tab]})
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              className="form-control"
              placeholder="🔍  Search student, mobile, class, CL..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 260 }}
            />

            <select
              className="form-control"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              style={{ width: 190 }}
            >
              <option value="">All Events</option>
              {EVENTS.map(ev => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
            <div className="spinner" />
          </div>
        ) : (
          <div className="table-wrapper" style={{ background: 'var(--bg-card)', animation: 'fadeInUp 0.4s ease 0.1s both' }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th>Mobile No</th>
                  <th>Class</th>
                  <th>College</th>
                  <th>Event</th>
                  <th>CL Name</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Remarks / Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="10" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                      No registrations found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((r, i) => (
                    <tr key={r._id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{i + 1}</td>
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
                      <td>
                        <code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 4, fontSize: '0.82rem' }}>
                          {r.mobileNumber || r.rollNo || '—'}
                        </code>
                      </td>
                      <td>{r.studentClass || r.className || '—'}</td>
                      <td>{r.collegeName || '—'}</td>
                      <td><span style={{ color: 'var(--neon-blue)', fontSize: '0.85rem', fontWeight: 500 }}>{r.event}</span></td>
                      <td style={{ color: 'var(--gold)', fontWeight: 500 }}>{getCLName(r) || '—'}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                        {formatDate(r.submittedAt || r.createdAt)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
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
                              {actionLoading === r._id ? '...' : '✅ Approve'}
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
                              ❌ Reject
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
                            🗑️ Delete
                          </button>
                          {r.status === 'rejected' && (r.rejectionReason || r.rejectReason) && (
                            <span title={r.rejectionReason || r.rejectReason} style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>
                              💬 {(r.rejectionReason || r.rejectReason).substring(0, 24)}{(r.rejectionReason || r.rejectReason).length > 24 ? '...' : ''}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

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
            {getCLName(rejectModal || {}) ? ` — registered by CL ${getCLName(rejectModal)}` : ''}. Provide a reason visible to the CL.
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


export default AdminRegistrations;
