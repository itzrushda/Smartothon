import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import StatsCard from '../components/StatsCard';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [recentPending, setRecentPending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, pendingRes] = await Promise.all([
          API.get('/admin/stats'),
          API.get('/admin/registrations?status=pending&limit=5'),
        ]);
        setStats(statsRes.data);
        setRecentPending(pendingRes.data.registrations || pendingRes.data || []);
      } catch (err) {
        console.error(err);
        // Demo data for UI preview
        setStats({ total: 142, pending: 23, approved: 108, rejected: 11 });
        setRecentPending([
          { _id: '1', studentName: 'Ahmed Khan', rollNo: 'CS-101', collegeName: 'Northstar College', event: 'Tech Battle', clName: 'Ali Hassan', createdAt: new Date().toISOString() },
          { _id: '2', studentName: 'Sara Malik', rollNo: 'CS-104', collegeName: 'City College', event: 'Blind Coding', clName: 'Fatima Zahra', createdAt: new Date().toISOString() },
          { _id: '3', studentName: 'Usman Raza', rollNo: 'SE-201', collegeName: 'Lakeside Institute', event: 'Founder Arena', clName: 'Hassan Ali', createdAt: new Date().toISOString() },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        {/* Page Header */}
        <div style={{ marginBottom: 32, animation: 'fadeInUp 0.4s ease' }}>
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--neon-blue)', marginBottom: 6 }}>Admin Panel</div>
          <h1 style={{ fontSize: '1.8rem', fontFamily: 'Orbitron, sans-serif', color: '#fff', marginBottom: 4 }}>Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Welcome back, <span style={{ color: 'var(--neon-blue)' }}>{user?.name}</span>. Here's the overview.</p>
        </div>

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

        {/* Recent Pending */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', overflow: 'hidden', animation: 'fadeInUp 0.5s ease 0.2s both' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '1rem', color: '#fff', fontFamily: 'Orbitron, sans-serif', letterSpacing: '0.05em' }}>Recent Pending</h3>
            <Link to="/admin/registrations?status=pending" style={{ fontSize: '0.82rem', color: 'var(--neon-blue)', textDecoration: 'none' }}>View All →</Link>
          </div>
          {recentPending.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>🎉 No pending registrations!</div>
          ) : (
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>Student</th><th>Roll No</th><th>College</th><th>Event</th><th>CL</th><th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPending.map(r => (
                    <tr key={r._id}>
                      <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{r.studentName}</td>
                      <td>{r.rollNo}</td>
                      <td>{r.collegeName || r.className}</td>
                      <td><span style={{ color: 'var(--neon-blue)', fontSize: '0.85rem' }}>{r.event}</span></td>
                      <td>{r.clName || r.clId?.name}</td>
                      <td>{formatDate(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
