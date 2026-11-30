import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/Landing';
import AdminLogin from './pages/AdminLogin';
import AdminSignup from './pages/AdminSignup';
import AdminDashboard from './pages/AdminDashboard';
import AdminCLs from './pages/AdminCLs';
import AdminRegistrations from './pages/AdminRegistrations';
import AdminSettings from './pages/AdminSettings';
import CLLogin from './pages/CLLogin';
import CLSignup from './pages/CLSignup';
import CLDashboard from './pages/CLDashboard';
import CLRegister from './pages/CLRegister';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={process.env.REACT_APP_ROUTER_BASENAME}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/home" element={<Landing />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/signup" element={<AdminSignup />} />
          <Route path="/cl/login" element={<CLLogin />} />
          <Route path="/cl/signup" element={<CLSignup />} />

          {/* Admin Protected */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/cls"
            element={
              <ProtectedRoute role="admin">
                <AdminCLs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/registrations"
            element={
              <ProtectedRoute role="admin">
                <AdminRegistrations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute role="admin">
                <AdminSettings />
              </ProtectedRoute>
            }
          />

          {/* CL Protected */}
          <Route
            path="/cl/dashboard"
            element={
              <ProtectedRoute role="cl">
                <CLDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cl/register"
            element={
              <ProtectedRoute role="cl">
                <CLRegister />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/cl/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
