import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: '#0a0e1a'
      }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={role === 'admin' ? '/admin/login' : '/cl/login'} replace />;
  }

  if (role && user.role !== role) {
    const userHome = user.role === 'admin' ? '/admin/dashboard' : '/cl/dashboard';
    return <Navigate to={userHome} replace />;
  }

  return children;
};

export default ProtectedRoute;
