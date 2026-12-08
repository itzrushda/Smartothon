import React from 'react';
import Modal from './Modal';

const DeleteStudentModal = ({ student, onClose, onConfirm, loading = false }) => (
  <Modal isOpen={!!student} onClose={onClose} title="⚠️ Delete Student" size="sm">
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '2.8rem', marginBottom: 14 }}>🗑️</div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>
        Are you sure you want to permanently delete{' '}
        <strong style={{ color: '#fff' }}>{student?.studentName}</strong>?
      </p>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 22 }}>
        {student?.event ? `Event: ${student.event} · ` : ''}
        {student?.studentClass || student?.className ? `Class: ${student.studentClass || student.className} · ` : ''}
        {student?.mobileNumber ? `Mobile: ${student.mobileNumber}` : student?.rollNo ? `Roll No: ${student.rollNo}` : ''}
        <br />
        This action cannot be undone.
      </p>
      <div style={{ display: 'flex', gap: 12 }}>
        <button
          type="button"
          className="btn btn-outline"
          onClick={onClose}
          disabled={loading}
          style={{ flex: 1, justifyContent: 'center' }}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onConfirm}
          disabled={loading}
          style={{ flex: 1, justifyContent: 'center' }}
        >
          {loading ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  </Modal>
);

export default DeleteStudentModal;
