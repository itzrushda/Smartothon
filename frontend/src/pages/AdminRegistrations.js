import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import API from '../api/axios';

const EVENTS = [
  'Tech Battle',
  'Blind Coding',
  'Founder Arena',
  'Palette of Pixels',
  'Trail Hunt'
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

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });

  const getCLName = (registration) =>
    registration.clName || registration.clId?.name || '';

  const filtered = registrations.filter(r => {
    const q = search.toLowerCase();

    const matchSearch =
      !search ||
      r.studentName.toLowerCase().includes(q) ||
      r.rollNo.toLowerCase().includes(q) ||
      (r.collegeName || r.className || '').toLowerCase().includes(q) ||
      getCLName(r).toLowerCase().includes(q);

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

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">

        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              fontSize: '0.78rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'var(--neon-blue)'
            }}
          >
            Admin Panel
          </div>

          <h1>
            Registrations
          </h1>

          <p>
            Review and manage all student registrations
          </p>
        </div>


        {successMsg && (
          <div className="alert alert-success">
            ✅ {successMsg}
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            ⚠️ {error}
            {' '}
            <button type="button" onClick={fetchRegs} disabled={loading}>Retry</button>
          </div>
        )}


        <div>
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
              ({tabCounts[tab]})
            </button>
          ))}
        </div>


        <div>
          <input
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
          >
            <option value="">
              All Events
            </option>

            {EVENTS.map(ev => (
              <option key={ev} value={ev}>
                {ev}
              </option>
            ))}
          </select>
        </div>


        {loading ? (
          <div>Loading...</div>
        ) : (

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student Name</th>
                <th>Roll No</th>
                <th>College</th>
                <th>Event</th>
                <th>CL Name</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

            {filtered.length === 0 ? (

              <tr>
                <td colSpan="9">
                  No registrations found.
                </td>
              </tr>

            ) : (

              filtered.map((r, i) => (

                <tr key={r._id}>

                  <td>{i + 1}</td>

                  <td>{r.studentName}</td>

                  <td>{r.rollNo}</td>

                  <td>
                    {r.collegeName || r.className}
                  </td>

                  <td>
                    {r.event}
                  </td>

                  <td>
                    {getCLName(r) || '—'}
                  </td>

                  <td>
                    <StatusBadge status={r.status}/>
                  </td>

                  <td>
                    {formatDate(r.createdAt)}
                  </td>


                  <td>

                    {r.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApprove(r._id)}
                          disabled={actionLoading === r._id}
                        >
                          ✅
                        </button>

                        <button
                          onClick={() => {
                            setRejectModal(r);
                            setRejectReason('');
                          }}
                        >
                          ❌
                        </button>
                      </>
                    )}

                  </td>

                </tr>

              ))

            )}

            </tbody>

          </table>

        )}



        <Modal
          isOpen={!!rejectModal}
          onClose={() => setRejectModal(null)}
          title="Reject Registration"
        >

          <textarea
            value={rejectReason}
            onChange={(e)=>setRejectReason(e.target.value)}
            placeholder="Reason for rejection"
          />

          <button onClick={handleReject}>
            Reject
          </button>

        </Modal>
      </main>
    </div>
  );
};


export default AdminRegistrations;
