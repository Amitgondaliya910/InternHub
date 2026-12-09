import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import Footer from '../components/Footer';
import { getStudentDashboardStatsAPI, getNotificationsAPI } from '../services/api';
import { getNotificationStyle } from '../utils/NotificationsUtils';

const StudentDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [timeframe, setTimeframe] = useState("7");
  const [showAllDeadlines, setShowAllDeadlines] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const [res, notifRes] = await Promise.all([
            getStudentDashboardStatsAPI(token, timeframe),
            getNotificationsAPI(token)
          ]);
          
          if (res.success) {
            setDashboardData(res.data);
          }
          if (notifRes && notifRes.success) {
            setNotifications(notifRes.notifications || []);
          }
        }
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [timeframe]);

  const user = dashboardData?.profile ? {
    name: `${dashboardData.profile.firstName} ${dashboardData.profile.lastName}`.trim(),
    university: dashboardData.profile.collegeName || "Unknown University",
    role: dashboardData.profile.degree || "Student",
    completion: dashboardData.profile.profileCompletion || 0
  } : {
    name: "Student",
    university: "University",
    role: "Major",
    completion: 0
  };

  const rawStats = dashboardData?.stats || {
    applied: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' },
    pending: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' },
    shortlisted: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this week' },
    accepted: { count: 0, trend: 0, trendDirection: 'up', trendText: 'this month' }
  };

  // Sequence: Applied, Pending, Shortlisted, Accepted
  const stats = [
    { id: 1, title: "Applied", value: rawStats.applied.count, icon: "bi-send", colorClass: "icon-blue", trend: `${rawStats.applied.trendDirection === 'up' ? '↑' : '↓'} ${rawStats.applied.trend}`, trendText: rawStats.applied.trendText, trendColor: rawStats.applied.trendDirection === 'up' ? "text-success" : "text-danger" },
    { id: 2, title: "Pending", value: rawStats.pending.count, icon: "bi-hourglass-split", colorClass: "icon-purple", trend: `${rawStats.pending.trendDirection === 'up' ? '↑' : '↓'} ${rawStats.pending.trend}`, trendText: rawStats.pending.trendText, trendColor: rawStats.pending.trendDirection === 'up' ? "text-success" : "text-danger" },
    { id: 3, title: "Shortlisted", value: rawStats.shortlisted.count, icon: "bi-star", colorClass: "icon-yellow", trend: `${rawStats.shortlisted.trendDirection === 'up' ? '↑' : '↓'} ${rawStats.shortlisted.trend}`, trendText: rawStats.shortlisted.trendText, trendColor: rawStats.shortlisted.trendDirection === 'up' ? "text-success" : "text-danger" },
    { id: 4, title: "Accepted", value: rawStats.accepted.count, icon: "bi-check-circle", colorClass: "icon-green", trend: `${rawStats.accepted.trendDirection === 'up' ? '↑' : '↓'} ${rawStats.accepted.trend}`, trendText: rawStats.accepted.trendText, trendColor: rawStats.accepted.trendDirection === 'up' ? "text-success" : "text-danger" }
  ];

  // Recent Applications from backend, fallback to empty array
  const recentApplications = dashboardData?.recentApplications || [];

  // Actionable Recommended Internships
  const recommendedJobs = dashboardData?.recommendedJobs || [];

  const upcomingDeadlines = dashboardData?.upcomingDeadlines || [];
  const displayedDeadlines = showAllDeadlines ? upcomingDeadlines : upcomingDeadlines.slice(0, 3);
  
  const quickActions = dashboardData?.quickActions || {
    resumeUpdatedText: 'Checking status...',
    newMatchesText: 'Checking matches...'
  };

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " mins ago";
    return Math.floor(seconds) + " secs ago";
  };

  const recentActivities = notifications.slice(0, 3).map(notif => {
    const style = getNotificationStyle(notif.message, notif.type);
    return {
      id: notif._id,
      text: notif.message,
      time: formatTimeAgo(notif.createdAt),
      icon: style.icon,
      colorClass: style.colorClass
    };
  });

  if (recentActivities.length === 0) {
    recentActivities.push({ id: 1, text: "No recent activity yet.", time: "", icon: "bi-info-circle", colorClass: "text-muted bg-light" });
  }

  // Chart Data from backend (fallback to empty week if not loaded)
  const defaultChartData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({
    name: day, applications: 0, views: 0
  }));
  const rawActivityData = dashboardData?.chartData || defaultChartData;
  const activityData = rawActivityData.map(item => ({
    name: item.name,
    applications: item.applications, // Always show applications
    views: item.views || 0 // Always show views, even if 0
  }));
  const totalApps = activityData.reduce((sum, item) => sum + (item.applications || 0), 0);
  const totalViews = activityData.reduce((sum, item) => sum + (item.views || 0), 0);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center bg-light" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const renderBadge = (status) => {
    const s = status.toUpperCase();
    if (s === 'APPLIED' || s === 'NEW') {
      return (
        <span className="d-flex align-items-center gap-2 px-3 py-1 border rounded-pill shadow-sm" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', color: '#2563eb', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.3px' }}>
          <span className="rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: '#3b82f6' }}></span>
          APPLIED
        </span>
      );
    }
    if (s === 'SHORTLISTED') {
      return (
        <span className="d-flex align-items-center gap-2 px-3 py-1 border rounded-pill shadow-sm" style={{ backgroundColor: '#faf5ff', borderColor: '#e9d5ff', color: '#9333ea', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.3px' }}>
          <span className="rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: '#a855f7' }}></span>
          SHORTLISTED
        </span>
      );
    }
    if (s === 'ACCEPTED') {
      return (
        <span className="d-flex align-items-center gap-2 px-3 py-1 border rounded-pill shadow-sm" style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', color: '#16a34a', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.3px' }}>
          <span className="rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: '#22c55e' }}></span>
          ACCEPTED
        </span>
      );
    }
    if (s === 'REJECTED' || s === 'WITHDRAWN') {
      return (
        <span className="d-flex align-items-center gap-2 px-3 py-1 border rounded-pill shadow-sm" style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#dc2626', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.3px' }}>
          <span className="rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: '#ef4444' }}></span>
          {s}
        </span>
      );
    }
    // Default (Withdrawn, Under Review, etc.)
    return (
      <span className="d-flex align-items-center gap-2 px-3 py-1 border rounded-pill shadow-sm" style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#475569', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.3px' }}>
        <span className="rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: '#64748b' }}></span>
        {s}
      </span>
    );
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      toast.warning('Please enter a search term first.');
      return;
    }
    navigate('/student/internships', { state: { search: searchQuery.trim() } });
  };

  return (
    <>
      <div className="dashboard-container pb-5 mt-3">
        {/* Page Header */}
        <div className="container">
          <div className="page-header d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-4 mb-4">
            <div>
              <h1 className="fw-bolder mb-2" style={{ color: '#0f172a', letterSpacing: '-1px', fontSize: '2.5rem' }}>Welcome back, {user.name}</h1>
              <p className="fs-5 mb-0" style={{ color: '#64748b', fontWeight: '500' }}>{user.role} at <span style={{ color: '#1e293b', fontWeight: '600' }}>{user.university}</span></p>
            </div>
            {/* Enhanced Search Bar */}
            <form onSubmit={handleSearch} className="search-input-group mt-3 mt-lg-0">
              <input type="text" placeholder="Search internships, companies, skills..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              <button type="submit" className="btn btn-primary search-btn">
                <i className="bi bi-search"></i>
              </button>
            </form>
          </div>
        </div>

        <div className="container">
          {/* Stats Grid */}
          <div className="row g-4 mb-4">
            {stats.map(stat => (
              <div key={stat.id} className="col-12 col-sm-6 col-xl-3">
                <div className="saas-card stat-widget h-100 p-3 d-flex flex-column justify-content-center">
                  <div className="d-flex align-items-center gap-3">
                    <div className={`stat-icon ${stat.colorClass}`}>
                      <i className={`bi ${stat.icon}`}></i>
                    </div>
                    <div className="d-flex flex-column">
                      <div className="d-flex align-items-center gap-2">
                        <div className="stat-value">{stat.value}</div>
                        <div className="stat-label mb-0">{stat.title}</div>
                      </div>
                      <div style={{ fontSize: '0.8rem', marginTop: '0.1rem' }}>
                        <span className={`fw-bold ${stat.trendColor} me-1`}>{stat.trend}</span>
                        <span className="text-muted">{stat.trendText}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-4">
            {/* Main Content (Left Column) */}
            <div className="col-lg-8 d-flex flex-column gap-4">

              {/* Application Activity Bar Chart */}
              <div className="saas-card">
                <div className="saas-card-header d-flex justify-content-between align-items-center">
                  <h4 className="saas-card-title mb-0">Application Activity</h4>
                  <div className="d-flex flex-wrap align-items-center gap-3">
                    <div className="d-flex gap-3 align-items-center text-muted fw-medium" style={{ fontSize: '13px' }}>
                      <div className="d-flex align-items-center gap-2">
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2563eb' }}></span>
                        Applications
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }}></span>
                        Profile Views
                      </div>
                    </div>
                    <select 
                      className="form-select form-select-sm shadow-none cursor-pointer" 
                      style={{ width: '145px' }}
                      value={timeframe}
                      onChange={(e) => setTimeframe(e.target.value)}
                    >
                      <option value="7">Last 7 days</option>
                      <option value="30">Last 30 days</option>
                      <option value="90">Last 3 Months</option>
                      <option value="180">Last 6 Months</option>
                    </select>
                  </div>
                </div>
                <div className="p-4">
                  <div style={{ height: '280px', width: '100%' }}>
                    <ResponsiveContainer>
                      <AreaChart
                        data={activityData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12, fill: '#6b7280' }}
                          dy={10}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12, fill: '#6b7280' }}
                          allowDecimals={false}
                        />
                        <Tooltip
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                          itemStyle={{ fontWeight: 600 }}
                          labelStyle={{ color: '#6b7280', fontSize: '0.85rem' }}
                        />
                        <Area
                          type="monotoneX"
                          dataKey="applications"
                          name="Applications"
                          stroke="#2563eb"
                          strokeWidth={4}
                          fillOpacity={1}
                          fill="url(#colorApps)"
                          dot={{ r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }}
                          activeDot={{ r: 6 }}
                        />
                        <Area
                          type="monotoneX"
                          dataKey="views"
                          name="Profile Views"
                          stroke="#10b981"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorViews)"
                          dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                          activeDot={{ r: 6 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent Applications */}
              <div className="saas-card">
                <div className="saas-card-header">
                  <h4 className="saas-card-title">Recent Applications</h4>
                  <Link to="/student/applications" className="btn btn-sm btn-outline-primary rounded-pill d-flex align-items-center gap-1 transition-all" style={{ fontSize: '0.75rem' }}>View All <i className="bi bi-chevron-right"></i></Link>
                </div>
                <div className="list-group list-group-flush rounded-bottom overflow-hidden">
                  {recentApplications.length > 0 ? (
                    recentApplications.map(app => (
                      <div key={app.id} className="d-flex align-items-center justify-content-between py-4 border-bottom bg-white hover-bg-light transition-all cursor-pointer px-4">
                        <div className="d-flex align-items-center gap-3">
                          {app.logo && app.logo.length > 2 && app.logo !== 'null' && app.logo !== 'undefined' ? (
                            <>
                              <img 
                                src={app.logo.startsWith('http') ? app.logo : `http://localhost:5001/${app.logo.replace(/\\/g, '/').replace(/^\//, '')}`} 
                                alt={app.company} 
                                style={{width: '52px', height: '52px', borderRadius: '12px', objectFit: 'cover', border: '1px solid #e5e7eb'}} 
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                              <div style={{width: '52px', height: '52px', borderRadius: '12px', border: '1px solid #e5e7eb', display: 'none', alignItems: 'center', justifyContent: 'center', color: '#2563eb', fontWeight: '700', fontSize: '1.4rem', backgroundColor: '#fff'}}>
                                {app.company.charAt(0).toUpperCase()}
                              </div>
                            </>
                          ) : (
                            <div style={{width: '52px', height: '52px', borderRadius: '12px', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', fontWeight: '700', fontSize: '1.4rem', backgroundColor: '#fff'}}>{app.logo || app.company.charAt(0).toUpperCase()}</div>
                          )}
                          <div>
                            <h5 className="mb-1" style={{ fontSize: '1.05rem', fontWeight: '700', color: '#111827' }}>{app.role}</h5>
                            <p className="mb-0" style={{ fontSize: '0.875rem', color: '#6b7280' }}>{app.company} &bull; Applied {app.date.replace(/, \d{4}/, ', 2026')}</p>
                          </div>
                        </div>
                        <div>
                          {renderBadge(app.status)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-muted py-5">No recent applications found.</div>
                  )}
                </div>
              </div>

              {/* Recommended Internships */}
              <div className="saas-card">
                <div className="saas-card-header">
                  <h4 className="saas-card-title">Recommended Internships</h4>
                  <Link to="/student/internships" state={{ activeTab: 'Recommended' }} className="btn btn-sm btn-outline-primary rounded-pill d-flex align-items-center gap-1 transition-all" style={{ fontSize: '0.75rem' }}>View All <i className="bi bi-chevron-right"></i></Link>
                </div>
                <div className="list-group list-group-flush rounded-bottom overflow-hidden">
                  {recommendedJobs.length > 0 ? (
                    recommendedJobs.map(job => (
                      <div key={job.id} className="list-item d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 px-4 py-4 border-bottom bg-white hover-bg-light transition-all">
                        <div className="d-flex align-items-start gap-3">
                          {job.logo && job.logo.length > 2 && job.logo !== 'null' && job.logo !== 'undefined' ? (
                            <>
                              <img 
                                src={job.logo.startsWith('http') ? job.logo : `http://localhost:5001/${job.logo.replace(/\\/g, '/').replace(/^\//, '')}`} 
                                alt={job.company} 
                                className="flex-shrink-0 mt-1"
                                style={{width: '52px', height: '52px', borderRadius: '12px', objectFit: 'cover', border: '1px solid #e5e7eb'}} 
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                              <div className="flex-shrink-0 mt-1" style={{width: '52px', height: '52px', borderRadius: '12px', border: '1px solid #e5e7eb', display: 'none', alignItems: 'center', justifyContent: 'center', color: '#2563eb', fontWeight: '700', fontSize: '1.4rem', backgroundColor: '#fff'}}>
                                {job.company.charAt(0).toUpperCase()}
                              </div>
                            </>
                          ) : (
                            <div className="flex-shrink-0 mt-1" style={{width: '52px', height: '52px', borderRadius: '12px', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', fontWeight: '700', fontSize: '1.4rem', backgroundColor: '#fff'}}>{job.logo || job.company.charAt(0).toUpperCase()}</div>
                          )}
                          <div>
                            <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
                              <h5 className="text-h6 mb-0">{job.role}</h5>
                              {job.matchReason && (
                                <span className="badge bg-primary bg-opacity-10 text-primary border border-primary rounded-pill px-2 py-0 d-flex align-items-center" style={{ fontSize: '0.7rem', fontWeight: '600', height: '20px' }}>
                                  <i className="bi bi-lightbulb-fill me-1"></i> {job.matchReason}
                                </span>
                              )}
                            </div>
                            <p className="text-sm-muted mb-1">{job.company} &bull; {job.location}</p>
                            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                              <span className="badge bg-light text-dark border d-flex align-items-center gap-1 py-1 px-2 fw-medium"><i className="bi bi-cash text-secondary"></i> {job.stipend}</span>
                              <span className="badge bg-light text-dark border d-flex align-items-center gap-1 py-1 px-2 fw-medium"><i className="bi bi-laptop text-secondary"></i> {job.workMode}</span>
                              {job.applicationDeadline && (
                                <span className="badge bg-light text-danger border d-flex align-items-center gap-1 py-1 px-2 fw-medium">
                                  <i className="bi bi-clock text-danger"></i> Deadline: {new Date(job.applicationDeadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="d-flex gap-2 mt-2 mt-sm-0 flex-shrink-0">
                          <Link to={`/internships/${job.id}`} className="btn bg-primary bg-opacity-10 text-primary px-4 py-2 fw-medium text-decoration-none d-flex align-items-center justify-content-center gap-2 transition-all hover-shadow" style={{ fontSize: '0.875rem', borderRadius: '8px', minWidth: '125px', border: 'none' }}>
                            <i className="bi bi-eye"></i> View Details
                          </Link>
                          {job.isApplied ? (
                            <button disabled className="btn btn-secondary px-4 py-2 fw-medium d-flex align-items-center justify-content-center gap-2 transition-all" style={{ fontSize: '0.875rem', borderRadius: '8px', border: '1px solid transparent', backgroundColor: '#94a3b8', color: '#fff', minWidth: '125px' }}>
                              <i className="bi bi-check2-circle"></i> Applied
                            </button>
                          ) : (
                            <Link to={`/internships/${job.id}`} className="btn btn-primary px-4 py-2 fw-medium text-decoration-none d-flex align-items-center justify-content-center gap-2 shadow-sm transition-all hover-shadow-lg" style={{ fontSize: '0.875rem', backgroundColor: '#2563eb', border: '1px solid transparent', borderRadius: '8px', minWidth: '125px' }}>
                              <i className="bi bi-send-fill"></i> Apply
                            </Link>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-muted py-5">No recommended internships right now.</div>
                  )}
                </div>
              </div>

            </div>

            {/* Sidebar (Right Column) */}
            <div className="col-lg-4 d-flex flex-column gap-4">

              {/* Profile Completion Widget */}
              <div className="saas-card border border-primary border-opacity-25 bg-primary bg-opacity-10 shadow-none">
                <div className="p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center company-avatar-lg">
                      <i className="bi bi-person fs-4"></i>
                    </div>
                    <div>
                      <h5 className="fw-bold text-primary mb-0">Student Profile</h5>
                      <span className="text-muted company-text-sm">{user.completion}% Completed</span>
                    </div>
                  </div>
                  <div className="progress mb-3 bg-white company-progress-track">
                    <div className="progress-bar bg-primary company-progress-bar" role="progressbar" style={{ width: `${user.completion}%` }} aria-valuenow={user.completion} aria-valuemin="0" aria-valuemax="100"></div>
                  </div>
                  <p className="text-dark mb-4 company-profile-text">
                    Add your resume and skills to unlock premium internship recommendations.
                  </p>
                  <Link to="/student/profile" className="btn btn-primary w-100 rounded-pill fw-medium company-btn-text text-decoration-none">
                    Complete Profile
                  </Link>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="saas-card">
                <div className="saas-card-header">
                  <h4 className="saas-card-title">Recent Activity</h4>
                </div>
                <div className="list-group list-group-flush rounded-bottom overflow-hidden">
                  {notifications.slice(0, 3).map(notif => {
                    const style = getNotificationStyle(notif.message, notif.type);
                    return (
                      <div key={notif._id} className="list-item d-flex align-items-center gap-3 px-4 py-3 border-bottom hover-bg-light transition-all">
                        <div className={`activity-marker flex-shrink-0 ${style.colorClass}`}>
                          <i className={`bi ${style.icon}`}></i>
                        </div>
                        <div className="flex-grow-1">
                          <p className="mb-0" style={{ fontSize: '0.9rem', lineHeight: '1.45', color: '#0f172a', fontWeight: '400' }}>
                            {notif.message}
                          </p>
                          <p className="mb-0 mt-1" style={{ fontSize: '0.8rem', color: '#3b82f6' }}>{formatTimeAgo(notif.createdAt)}</p>
                        </div>
                      </div>
                    );
                  })}
                  {notifications.length === 0 && (
                    <div className="list-item d-flex align-items-center gap-3 px-4 py-3 border-bottom hover-bg-light transition-all">
                      <div className="activity-marker flex-shrink-0 text-muted bg-light">
                        <i className="bi bi-info-circle"></i>
                      </div>
                      <div>
                        <p className="text-h6 mb-0 text-muted" style={{ fontSize: '0.875rem' }}>No recent activity yet.</p>
                      </div>
                    </div>
                  )}
                  {notifications.length > 3 && (
                    <div className="p-3 border-top border-light text-center">
                      <button 
                        onClick={() => {
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          setTimeout(() => {
                            const bellToggle = document.getElementById('navbarBellDropdown');
                            if (bellToggle && !bellToggle.classList.contains('show')) {
                              bellToggle.click();
                            }
                          }, 300);
                        }} 
                        className="btn btn-sm btn-outline-primary rounded-pill d-flex align-items-center justify-content-center gap-1 transition-all w-100"
                      >
                        View all notifications <i className="bi bi-chevron-right"></i>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Upcoming Deadlines */}
              <div className="saas-card">
                <div className="saas-card-header">
                  <h4 className="saas-card-title">Upcoming Deadlines</h4>
                </div>
                <div className="list-group list-group-flush rounded-bottom overflow-hidden">
                  {displayedDeadlines.length > 0 ? (
                    displayedDeadlines.map(deadline => (
                      <div key={deadline.id} className="list-item d-flex align-items-center justify-content-between px-4 py-3 border-bottom hover-bg-light transition-all">
                        <div>
                          <h6 className="text-h6 text-truncate mb-0" style={{ maxWidth: '199px', fontSize: '0.9rem' }}>{deadline.role}</h6>
                          <p className="text-sm-muted mt-1 mb-0" style={{ fontSize: '0.77rem' }}>{deadline.company}</p>
                        </div>
                        <div className="deadline-block flex-shrink-0 text-end">
                          <span className="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 rounded-pill px-2 py-1" style={{ fontSize: '0.75rem', fontWeight: '600' }}>
                            <i className="bi bi-clock"></i> {deadline.daysLeft === 0 ? 'Today' : `${deadline.daysLeft} Days Left`}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="list-item text-center text-muted">No upcoming deadlines.</div>
                  )}
                  {upcomingDeadlines.length > 3 && (
                    <div className="p-3 border-top border-light text-center">
                      <button 
                        onClick={() => setShowAllDeadlines(!showAllDeadlines)}
                        className="btn btn-sm btn-outline-primary rounded-pill d-flex align-items-center justify-content-center gap-1 transition-all w-100"
                      >
                        {showAllDeadlines ? "Show less" : "View all deadlines"} 
                        <i className={`bi ${showAllDeadlines ? 'bi-chevron-up' : 'bi-chevron-right'}`}></i>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="saas-card">
                <div className="saas-card-header">
                  <h4 className="saas-card-title">Quick Actions</h4>
                </div>
                <div className="list-group list-group-flush rounded-bottom overflow-hidden">
                  <Link to="/student/profile" className="list-group-item list-group-item-action d-flex align-items-center gap-3 py-3 border-0 border-bottom text-decoration-none text-dark">
                    <div className="activity-marker flex-shrink-0 bg-primary bg-opacity-10 text-primary">
                      <i className="bi bi-file-earmark-person"></i>
                    </div>
                    <div className="text-start">
                      <h6 className="text-h6 mb-0" style={{ fontSize: '0.875rem' }}>Update Resume</h6>
                      <p className="text-sm-muted mt-1 mb-0" style={{ fontSize: '0.75rem' }}>{quickActions.resumeUpdatedText}</p>
                    </div>
                  </Link>
                  <Link to="/student/internships" className="list-group-item list-group-item-action d-flex align-items-center gap-3 py-3 border-0 border-bottom text-decoration-none text-dark">
                    <div className="activity-marker flex-shrink-0 bg-purple bg-opacity-10" style={{ color: '#6f42c1' }}>
                      <i className="bi bi-search"></i>
                    </div>
                    <div className="text-start">
                      <h6 className="text-h6 mb-0" style={{ fontSize: '0.875rem' }}>Find Internships</h6>
                      <p className="text-sm-muted mt-1 mb-0" style={{ fontSize: '0.75rem' }}>{quickActions.newMatchesText}</p>
                    </div>
                  </Link>
                  <Link to="/student/contact" className="list-group-item list-group-item-action d-flex align-items-center gap-3 py-3 border-0 text-decoration-none text-dark">
                    <div className="activity-marker flex-shrink-0 bg-info bg-opacity-10 text-info">
                      <i className="bi bi-headset"></i>
                    </div>
                    <div className="text-start">
                      <h6 className="text-h6 mb-0" style={{ fontSize: '0.875rem' }}>Help & Support</h6>
                      <p className="text-sm-muted mt-1 mb-0" style={{ fontSize: '0.75rem' }}>Get assistance from InternHub</p>
                    </div>
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default StudentDashboard;
