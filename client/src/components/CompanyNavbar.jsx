import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { getMyCompanyProfileAPI, getNotificationsAPI, markNotificationsReadAPI, getConversationsAPI } from '../services/api';
import { getNotificationStyle, getNotificationLink } from '../utils/NotificationsUtils';
import ChangePasswordModal from './ChangePasswordModal';

const CompanyNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [showAllNotifications, setShowAllNotifications] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        const currentUser = userStr ? JSON.parse(userStr) : null;
        const userId = currentUser?.id || currentUser?._id;

        if (token) {
          const [profileRes, notifRes, convRes] = await Promise.all([
            getMyCompanyProfileAPI(token),
            getNotificationsAPI(token),
            getConversationsAPI(token).catch(() => ({ success: false }))
          ]);
          if (profileRes.success) {
            setProfile(profileRes.data);
          }
          if (notifRes && notifRes.success) {
            setNotifications(notifRes.notifications || []);
            setUnreadCount(notifRes.unreadCount || 0);
          }
          if (convRes && convRes.success && Array.isArray(convRes.data) && userId) {
            const totalMsgUnread = convRes.data.reduce((sum, c) => sum + (c.unreadCounts?.[userId] || 0), 0);
            setUnreadMessagesCount(totalMsgUnread);
          }
        }
      } catch (err) {
        console.error("Failed to fetch data for navbar", err);
      }
    };
    fetchData();

    const handleUnreadMessagesUpdate = (e) => {
      if (typeof e.detail === 'number') {
        setUnreadMessagesCount(e.detail);
      } else {
        fetchData();
      }
    };
    window.addEventListener('unreadMessagesUpdated', handleUnreadMessagesUpdate);
    return () => {
      window.removeEventListener('unreadMessagesUpdated', handleUnreadMessagesUpdate);
    };
  }, [location.pathname]);

  const handleMarkRead = async () => {
    if (unreadCount === 0) return;
    try {
      const token = localStorage.getItem('token');
      await markNotificationsReadAPI(token);
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark read:", error);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'C';
    const words = name.trim().split(' ');
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <>
    <nav className="navbar navbar-expand-lg bg-white sticky-top shadow-sm border-bottom py-3 company-navbar">
      <div className="container">
        {/* Logo - Matching Public Navbar */}
        <Link
          to="/company/dashboard"
          className="navbar-brand d-flex align-items-center gap-2 text-decoration-none"
        >
          <div
            className="brand-icon"
            style={{ width: '38px', height: '38px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(37,99,235,0.2)' }}
          >
            <i className="bi bi-briefcase-fill" style={{ fontSize: '1.1rem' }}></i>
          </div>
          <span className="brand-name" style={{ fontSize: '1.45rem', fontWeight: 'bold', color: '#000' }}>InternHub</span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#companyNavbar"
          aria-controls="companyNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation Content */}
        <div className="collapse navbar-collapse" id="companyNavbar">
          {/* Main Links */}
          <ul className="navbar-nav mx-auto gap-lg-3">
            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/company/dashboard">
                Dashboard
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/company/post-internship">
                Post Internship
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/company/my-internships">
                My Internships
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/company/applicants">
                Applicants
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link fw-medium d-inline-flex align-items-center gap-1" to="/company/messages">
                Messages
                {unreadMessagesCount > 0 && (
                  <span className="badge rounded-pill bg-primary text-white ms-1" style={{ fontSize: '0.65rem', padding: '0.25em 0.55em' }}>
                    {unreadMessagesCount}
                  </span>
                )}
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/company/contact">
                Help & Support
              </NavLink>
            </li>
          </ul>

          {/* Right side icons & profile */}
          <div className="d-flex flex-row align-items-center justify-content-center justify-content-lg-end gap-4 mt-4 mt-lg-0 pt-lg-0">
            
            {/* Notifications */}
            <div className="dropdown mt-2 mt-lg-0 me-lg-2">
              <div id="navbarBellDropdown" className="position-relative text-secondary cursor-pointer" data-bs-toggle="dropdown" aria-expanded="false" onClick={handleMarkRead} style={{ cursor: 'pointer' }}>
                <i className="bi bi-bell fs-5 hover-primary" style={{ transition: 'color 0.2s' }}></i>
                {unreadCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger border border-white" style={{ fontSize: '0.65rem', padding: '0.25em 0.5em' }}>
                    {unreadCount}<span className="visually-hidden">unread</span>
                  </span>
                )}
              </div>
              <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-3 rounded-3 p-0" style={{ minWidth: '320px', maxHeight: '450px', overflowY: 'auto' }}>
                <li className="p-3 border-bottom bg-light sticky-top" style={{ zIndex: 10 }}>
                  <h6 className="mb-0 fw-bold">Notifications</h6>
                </li>
                
                {notifications.length > 0 ? (
                  (showAllNotifications ? notifications : notifications.slice(0, 5)).map((notif) => {
                    const seconds = Math.floor((new Date() - new Date(notif.createdAt)) / 1000);
                    let timeAgo = Math.floor(seconds) + " seconds ago";
                    let interval = seconds / 31536000;
                    if (interval > 1) timeAgo = Math.floor(interval) + " years ago";
                    else if ((interval = seconds / 2592000) > 1) timeAgo = Math.floor(interval) + " months ago";
                    else if ((interval = seconds / 86400) > 1) timeAgo = Math.floor(interval) + " days ago";
                    else if ((interval = seconds / 3600) > 1) timeAgo = Math.floor(interval) + " hours ago";
                    else if ((interval = seconds / 60) > 1) timeAgo = Math.floor(interval) + " mins ago";
                    
                    const style = getNotificationStyle(notif.message, notif.type);
                    // Map icon-blue etc to bootstrap classes for the navbar
                    let bgClass = "bg-primary bg-opacity-10 text-primary";
                    if (style.colorClass.includes("green")) bgClass = "bg-success bg-opacity-10 text-success";
                    if (style.colorClass.includes("yellow")) bgClass = "bg-warning bg-opacity-10 text-warning";
                    if (style.colorClass.includes("danger") || style.colorClass.includes("red")) bgClass = "bg-danger bg-opacity-10 text-danger";
                    if (style.colorClass.includes("purple")) bgClass = "bg-info bg-opacity-10 text-info";

                    const targetLink = getNotificationLink(notif, 'company');

                    return (
                      <li key={notif._id} className="position-relative">
                        <Link className={`dropdown-item py-3 d-flex align-items-start gap-3 border-bottom ${!notif.isRead ? 'bg-primary bg-opacity-10' : ''}`} to={targetLink} style={{ transition: 'background-color 0.2s' }}>
                          <div className={`${bgClass} p-2 rounded-circle d-flex align-items-center justify-content-center flex-shrink-0`} style={{ width: '40px', height: '40px' }}>
                            <i className={`bi ${style.icon} fs-5`}></i>
                          </div>
                          <div className="flex-grow-1 pe-3">
                            <p className="mb-0 text-wrap" style={{ fontSize: '0.9rem', lineHeight: '1.45', color: '#0f172a', fontWeight: '400' }}>
                              {notif.message}
                            </p>
                            <p className="mb-0 mt-1" style={{ fontSize: '0.8rem', color: '#3b82f6' }}>{timeAgo}</p>
                          </div>
                          {!notif.isRead && (
                            <div className="position-absolute" style={{ right: '16px', top: '50%', transform: 'translateY(-50%)' }}>
                              <span className="bg-primary rounded-circle d-inline-block shadow-sm" style={{ width: '8px', height: '8px' }}></span>
                            </div>
                          )}
                        </Link>
                      </li>
                    );
                  })
                ) : (
                  <li className="p-4 text-center text-muted">
                    <p className="mb-0" style={{ fontSize: '0.85rem' }}>No notifications yet</p>
                  </li>
                )}

                {notifications.length > 5 && (
                  <li className="sticky-bottom bg-white border-top">
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setShowAllNotifications(!showAllNotifications);
                      }} 
                      className="dropdown-item py-2 text-center text-primary fw-medium" 
                      style={{ fontSize: '0.85rem' }}
                    >
                      {showAllNotifications ? "Show less" : "See all"}
                    </button>
                  </li>
                )}
              </ul>
            </div>

            {/* Profile Dropdown */}
            <div className="dropdown ms-lg-2">
              <div className="d-flex align-items-center gap-2 cursor-pointer" data-bs-toggle="dropdown" aria-expanded="false" style={{ cursor: 'pointer' }}>
                {profile?.logo ? (
                  <img src={`http://localhost:5001${profile.logo.startsWith('/') ? profile.logo : '/' + profile.logo}`.replace(/\\/g, '/')} alt="Logo" className="rounded-circle border" style={{ width: '40px', height: '40px', objectFit: 'cover' }} />
                ) : (
                  <div className="bg-light text-primary fw-bold d-flex align-items-center justify-content-center rounded-circle border" style={{ width: '40px', height: '40px' }}>
                    {getInitials(profile?.companyName)}
                  </div>
                )}
                <div className="d-none d-md-block text-start" style={{ width: '110px' }}>
                  <p className="mb-0 fw-semibold text-dark text-truncate" style={{ fontSize: '0.9rem', lineHeight: '1.2' }}>{profile?.companyName || 'Company'}</p>
                  <p className="mb-0 text-muted text-truncate" style={{ fontSize: '0.75rem' }}>Company</p>
                </div>
                <div className="d-flex align-items-center">
                  <i className="bi bi-chevron-down text-muted" style={{ fontSize: '0.8rem' }}></i>
                </div>
              </div>
              <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-3 rounded-3" style={{ minWidth: '220px' }}>
                <li>
                  <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/company/profile">
                    <i className="bi bi-building text-muted"></i> My Profile
                  </Link>
                </li>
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

export default CompanyNavbar;
