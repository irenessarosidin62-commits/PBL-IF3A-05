import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Forbidden from '../pages/Forbidden';

const ProtectedRoute = ({ allowedRole }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-ice flex items-center justify-center text-slate text-sm font-medium">
        Memuat sesi...
      </div>
    );
  }

  // 401: Belum login atau sesi habis -> arahkan ke halaman login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 403: Sudah login, tapi role tidak sesuai -> tampilkan halaman 403
  if (allowedRole && user.role !== allowedRole) {
    return <Forbidden requiredRole={allowedRole} />;
  }

  // Sudah login dan role sesuai -> tampilkan halamannya
  return <Outlet />;
};

export default ProtectedRoute;
