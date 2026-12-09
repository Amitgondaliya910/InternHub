import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');

  React.useEffect(() => {
    const handlePageShow = (e) => {
      if (e.persisted) {
        // Page was loaded from BFCache, verify token still exists
        if (!localStorage.getItem('token')) {
          window.location.href = '/login';
        }
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  if (!token || !userStr) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(userStr);
    
    // Check if user role matches allowed roles
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      // Redirect based on actual role
      if (user.role === 'student') return <Navigate to="/student/dashboard" replace />;
      if (user.role === 'company') return <Navigate to="/company/dashboard" replace />;
      if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
      return <Navigate to="/" replace />;
    }

    return children;
  } catch (err) {
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;
