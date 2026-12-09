import React from 'react';
import Modal from './Modal';

const EVENT_FEES = {
  'Tech Battle': 50,
  'Blind Coding': 50,
  'Founder Arena': 100,
  'Palette of Pixels': 50,
  'Trail Hunt': 50,
  'IoT Workshop': 99,
};

const StudentDetailsModal = ({
  student,
  onClose,
  fallbackClName = '',
  onApprove,
  onReject,
  onDelete,
  actionLoading = false,
}) => {
  if (!student) return null;

  const clName =
    student.clName ||
    student.clId?.name ||
    student.clId?.username ||
    fallbackClName ||
    '—';
  const clUsername = student.clUsername || student.clId?.username;
  const reason = student.rejectionReason || student.rejectReason;
  const submittedDate = student.submittedAt || student.createdAt;

  const rows = [
    { label: 'Student Name', value: student.studentName, highlight: '#fff' },
    { label: 'Mobile Number', value: student.mobileNumber || '—' },
    { label: 'Class', value: student.studentClass || student.className || '—' },
    ...(student.rollNo ? [{ label: 'Roll Number', value: student.rollNo }] : []),
    { label: 'College', value: student.collegeName || '—' },
    { label: 'Event', value: student.event, highlight: 'var(--neon-blue)' },
    {
      label: 'Event Fee / Paid',
      value: `₹${student.paidAmount || student.eventFee || EVENT_FEES[student.event] || '—'}`,
      highlight: 'var(--success)',
    },
    {
      label: 'Registered By (CL)',
      value: clUsername && clName !== clUsername ? `${clName} (@${clUsername})` : clName,
      highlight: 'var(--gold)',
    },
    {
      label: 'Submitted On',
      value: submittedDate
        ? new Date(submittedDate).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '—',
    },
  ];

  return (
    <Modal isOpen={!!student} onClose={onClose} title="🎓 Student Details" size="md">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <span style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>
            Registration Status
          </span>
          <span className={`badge badge-${student.status}`}>
            {student.status === 'pending' ? '⏳' : student.status === 'approved' ? '✅' : '❌'} {student.status}
          </span>
        </div>

        <div style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden',
        }}>
          {rows.map((row, idx) => (
            <div
              key={row.label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 16,
                padding: '12px 16px',
                borderBottom: idx < rows.length - 1 ? '1px solid rgba(30,41,59,0.6)' : 'none',
              }}
            >
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{row.label}</span>
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: row.highlight || 'var(--text-primary)', textAlign: 'right' }}>
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {Array.isArray(student.teamMembers) && student.teamMembers.length > 1 && (
          <div style={{
            background: 'rgba(255,215,0,0.04)',
            border: '1px solid rgba(255,215,0,0.25)',
            borderRadius: 'var(--radius-sm)',
            padding: 14,
          }}>
            <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--gold)', marginBottom: 10, fontWeight: 700 }}>
              👥 Team Members ({student.teamMembers.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {student.teamMembers.map((member, idx) => (
                <div
                  key={`${member.name}-${idx}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    padding: '8px 12px',
                    borderRadius: 6,
                    background: 'rgba(255,255,255,0.03)',
                    fontSize: '0.84rem',
                  }}
                >
                  <span style={{ color: '#fff', fontWeight: 600 }}>
                    {idx + 1}. {member.name}
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {member.studentClass} · {member.mobileNumber}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {student.paymentScreenshot && (
          <div style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            padding: 14,
          }}>
            <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 10 }}>
              💳 Payment Screenshot
            </div>
            <a href={student.paymentScreenshot} target="_blank" rel="noreferrer" title="Open full screenshot">
              <img
                src={student.paymentScreenshot}
                alt="Payment screenshot"
                style={{
                  width: '100%',
                  maxHeight: 260,
                  objectFit: 'contain',
                  borderRadius: 8,
                  background: '#080c17',
                  border: '1px solid rgba(0,212,255,0.25)',
                }}
              />
            </a>
          </div>
        )}

        {student.status === 'rejected' && reason && (
          <div className="alert alert-error" style={{ marginBottom: 0 }}>
            <strong>Rejection Reason:</strong> {reason}
          </div>
        )}

        {(onApprove || onReject || onDelete) && (
          <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
            {onApprove && student.status !== 'approved' && (
              <button
                type="button"
                className="btn btn-success"
                onClick={() => onApprove(student._id)}
                disabled={actionLoading}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                {actionLoading ? '...' : '✅ Approve Student'}
              </button>
            )}
            {onReject && student.status !== 'rejected' && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => onReject(student)}
                disabled={actionLoading}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                ❌ Reject Student
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onDelete(student)}
                disabled={actionLoading}
                style={{ flex: 1, justifyContent: 'center', borderColor: 'var(--danger)', color: 'var(--danger)' }}
              >
                🗑️ Delete Student
              </button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default StudentDetailsModal;
