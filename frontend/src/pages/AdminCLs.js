import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import API from '../api/axios';

const AdminCLs = () => {
  const [cls, setCls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ name: '', username: '', password: '', collegeName: '' });
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [search, setSearch] = useState('');

  const fetchCLs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/admin/cls');
      setCls(data);
    } catch {
      // Demo data
      setCls([
        { _id: '1', name: 'Ali Hassan', username: 'ali_cl', collegeName: 'Northstar College', createdAt: new Date().toISOString() },
        { _id: '2', name: 'Fatima Zahra', username: 'fatima_cl', collegeName: 'City College', createdAt: new Date().toISOString() },
        { _id: '3', name: 'Hassan Ali', username: 'hassan_cl', collegeName: 'Lakeside Institute', createdAt: new Date().toISOString() },
        { _id: '4', name: 'Ayesha Noor', username: 'ayesha_cl', collegeName: 'Northstar College', createdAt: new Date().toISOString() },
      ]);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCLs(); }, [fetchCLs]);

  const handleAdd = async (e) => {
    e.preventDefault(); setFormError(''); setFormLoading(true);
    try {
      await API.post('/admin/cls', form);
      setSuccessMsg('CL added successfully!');
      setAddOpen(false);
      setForm({ name: '', username: '', password: '', collegeName: '' });
      fetchCLs();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to add CL.');
    } finally { setFormLoading(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await API.delete(`/admin/cls/${deleteTarget._id}`);
      setSuccessMsg('CL removed successfully!');
      setDeleteTarget(null);
      fetchCLs();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch {
      setDeleteTarget(null);
    }
  };

  const filtered = cls.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.username.toLowerCase().includes(search.toLowerCase()) ||
    (c.collegeName || c.className || '').toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        {/* Header */}
        <div style={{ marginBottom: 28, animation: 'fadeInUp 0.4s ease' }}>
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--neon-blue)', marginBottom: 6 }}>Admin Panel</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', fontFamily: 'Orbitron, sans-serif', color: '#fff', marginBottom: 4 }}>Manage CLs</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{cls.length} Class Leader{cls.length !== 1 ? 's' : ''} registered</p>
            </div>
            <button className="btn btn-primary" onClick={() => { setAddOpen(true); setFormError(''); }}>
              ➕ Add CL
            </button>
          </div>
        </div>

        {successMsg && <div className="alert alert-success" style={{ marginBottom: 20 }}>✅ {successMsg}</div>}

        {/* Search */}
        <div style={{ marginBottom: 20 }}>
          <input type="text" className="form-control" placeholder="🔍  Search by name, username, or college..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 400 }} />
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper" style={{ animation: 'fadeInUp 0.4s ease 0.1s both' }}>
            <table>
              <thead>
                <tr><th>#</th><th>Name</th><th>Username</th><th>College</th><th>Added</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>No CLs found.</td></tr>
                ) : filtered.map((cl, i) => (
                  <tr key={cl._id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #0066ff, #00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                          {cl.name.charAt(0)}
                        </div>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{cl.name}</span>
                      </div>
                    </td>
                    <td><code style={{ background: 'rgba(0,212,255,0.08)', padding: '2px 8px', borderRadius: 4, color: 'var(--neon-blue)', fontSize: '0.85rem' }}>{cl.username}</code></td>
                    <td><span style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)', color: '#a78bfa', padding: '3px 10px', borderRadius: 12, fontSize: '0.78rem', fontWeight: 600 }}>{cl.collegeName || cl.className}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{formatDate(cl.createdAt)}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(cl)}>🗑 Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add CL Modal */}
        <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="➕ Add New CL">
          {formError && <div className="alert alert-error" style={{ marginBottom: 16 }}>⚠️ {formError}</div>}
          <form onSubmit={handleAdd}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" className="form-control" placeholder="e.g. Ali Hassan" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Username</label>
              <input type="text" className="form-control" placeholder="e.g. ali_cl" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" className="form-control" placeholder="Set a strong password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>College Name</label>
              <input type="text" className="form-control" placeholder="Enter college name" value={form.collegeName} onChange={e => setForm({ ...form, collegeName: e.target.value })} required />
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button type="button" className="btn btn-outline" onClick={() => setAddOpen(false)} style={{ flex: 1 }}>Cancel</button>
              <button type="submit" disabled={formLoading} className="btn btn-primary" style={{ flex: 1 }}>
                {formLoading ? '...' : 'Add CL'}
              </button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirm Modal */}
        <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="⚠️ Confirm Delete" size="sm">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>🗑️</div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>
              Are you sure you want to remove <strong style={{ color: '#fff' }}>{deleteTarget?.name}</strong>?
            </p>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 24 }}>This action cannot be undone. All their registrations will remain.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-outline" onClick={() => setDeleteTarget(null)} style={{ flex: 1 }}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} style={{ flex: 1 }}>Delete</button>
            </div>
          </div>
        </Modal>
      </main>
    </div>
  );
};

export default AdminCLs;
