import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getNotificationsAPI, markNotificationsReadAPI } from '../services/api';
import { getNotificationStyle } from '../utils/NotificationsUtils';
import ChangePasswordModal from './ChangePasswordModal';

const AdminNavbar = () => {
  const navigate = useNavigate();
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <>
    <nav className="navbar navbar-expand-lg bg-white sticky-top shadow-sm border-bottom py-3 admin-navbar">
      <div className="container">
        <div className="d-flex align-items-center gap-2">
          {/* Logo - Matching Public Navbar */}
          <Link
            to="/admin/dashboard"
            className="navbar-brand d-flex align-items-center gap-2 text-decoration-none m-0"
          >
            <div
              className="brand-icon"
              style={{ width: '38px', height: '38px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(37,99,235,0.2)' }}
            >
              <i className="bi bi-briefcase-fill" style={{ fontSize: '1.1rem' }}></i>
            </div>
            <span className="brand-name d-none d-sm-block" style={{ fontSize: '1.45rem', fontWeight: 'bold', color: '#000' }}>InternHub</span>
          </Link>
        </div>

        {/* Mobile Toggle for Navbar Right items (Optional, we can just show them or hide them) */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#adminNavbar"
          aria-controls="adminNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation Content */}
        <div className="collapse navbar-collapse" id="adminNavbar">
          <div className="d-flex flex-row align-items-center justify-content-end ms-auto gap-3 gap-md-4 mt-4 mt-lg-0 pt-lg-0">
            {/* Profile Dropdown */}
            <div className="dropdown ms-lg-2">
              <div className="d-flex align-items-center gap-2 cursor-pointer" data-bs-toggle="dropdown" aria-expanded="false" style={{ cursor: 'pointer' }}>
                <div className="bg-light text-secondary d-flex align-items-center justify-content-center rounded-circle border overflow-hidden" style={{ width: '40px', height: '40px' }}>
                  <i className="bi bi-person-fill" style={{ fontSize: '1.5rem', marginTop: '5px' }}></i>
                </div>
                <div className="d-none d-md-block text-start" style={{ width: '110px' }}>
                  <p className="mb-0 fw-semibold text-dark text-truncate" style={{ fontSize: '0.9rem', lineHeight: '1.2' }}>Admin User</p>
                  <p className="mb-0 text-muted text-truncate" style={{ fontSize: '0.75rem' }}>Admin  </p>
                </div>
                <div className="d-flex align-items-center">
                  <i className="bi bi-chevron-down text-muted" style={{ fontSize: '0.8rem' }}></i>
                </div>
              </div>
              <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-3 rounded-3" style={{ minWidth: '220px' }}>
                <li>
                  <button type="button" className="dropdown-item py-2 d-flex align-items-center gap-2" onClick={(e) => { 
                    e.stopPropagation(); 
                    setShowSettingsMenu(!showSettingsMenu);
                    e.currentTarget.blur();
                  }}>
                    <i className="bi bi-gear text-muted"></i> Settings
                  </button>
                </li>
                {showSettingsMenu && (
                  <li>
                    <button type="button" className="dropdown-item py-2 d-flex align-items-center gap-2 change-password-btn" style={{ paddingLeft: '2.5rem' }} onClick={() => { setShowChangePassword(true); setShowSettingsMenu(false); }}>
                      <i className="bi bi-key text-muted"></i> Change Password
                    </button>
                  </li>
                )}
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button className="dropdown-item py-2 d-flex align-items-center gap-2 text-danger" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right"></i> Logout
                  </button>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>
      
      {/* Simple dropdown item styling to prevent blue hover/active states */}
      <style dangerouslySetInnerHTML={{__html: `
        .dropdown-item:active {
          background-color: #f8f9fa !important;
          color: #212529 !important;
        }
        .dropdown-item:active i.text-danger {
          color: #dc3545 !important;
        }
        .dropdown-item:active i.text-muted {
          color: #6c757d !important;
        }
        .dropdown-item:focus {
          background-color: #f8f9fa;
          color: #212529;
        }
        .change-password-btn {
          background-color: #f4f9ff;
        }
        .change-password-btn:hover {
          background-color: #e6f0ff !important;
        }
      `}} />
    </nav>
    <ChangePasswordModal show={showChangePassword} onClose={() => setShowChangePassword(false)} />
    </>
  );
};

export default AdminNavbar;
