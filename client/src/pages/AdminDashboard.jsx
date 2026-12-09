import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AdminNavbar from '../components/AdminNavbar';
import AdminCompanies from './AdminCompanies';
import AdminStudents from './AdminStudents';
import AdminInternships from './AdminInternships';
import AdminContactUs from './AdminContactUs';
import AdminApplications from './AdminApplications';
import AdminAnalytics from './AdminAnalytics';
import axios from 'axios';
import '../styles/admin.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const activeTab = searchParams.get('tab') || 'Dashboard';
  
  const setActiveTab = (tabName) => {
    setSearchParams({ tab: tabName });
  };

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5001/api/admin/dashboard?period=month`, {
          headers: {
            'x-auth-token': token
          }
        });
        if (res.data.success) {
          setDashboardData(res.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch admin dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const menuItems = [
    { name: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { name: 'Analytics', icon: 'bi-graph-up' },
    { name: 'Companies', icon: 'bi-building' },
    { name: 'Students', icon: 'bi-people-fill' },
    { name: 'Internships', icon: 'bi-briefcase-fill' },
    { name: 'Applications', icon: 'bi-file-earmark-text-fill' },
    { name: 'Contact Messages', icon: 'bi-envelope' }
  ];

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="d-flex flex-column flex-grow-1 bg-light">
      <div className="d-flex flex-grow-1 p-0 align-items-start">
        {/* Collapsible Left-Attached Sidebar */}
        <div 
          className="bg-white border-end d-none d-md-flex flex-column py-4 shadow-sm transition-all"
          style={{ 
            width: isSidebarOpen ? '280px' : '90px',
            minWidth: isSidebarOpen ? '280px' : '90px',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'sticky',
            top: '72px', // Approx height of navbar
            height: 'calc(100vh - 72px)',
            zIndex: 100
          }}
        >
          {/* Header & Toggle Button */}
          <div className={`d-flex ${isSidebarOpen ? 'justify-content-between px-4' : 'justify-content-center px-0'} align-items-center mb-4`}>
            {isSidebarOpen && (
              <span className="text-secondary text-uppercase fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Admin Menu</span>
            )}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="btn d-flex align-items-center justify-content-center p-0 rounded-3 transition-all bg-white hover-bg-light"
              style={{ width: '32px', height: '32px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
              title="Toggle Sidebar"
            >
              <i className={`bi ${isSidebarOpen ? 'bi-chevron-left' : 'bi-chevron-right'} text-secondary fs-6`}></i>
            </button>
          </div>
            
          {/* Navigation Links */}
          <div className="d-flex flex-column px-3 pt-2 gap-1 flex-grow-1 overflow-auto overflow-x-hidden" style={{ scrollbarWidth: 'none' }}>
            {menuItems.map(item => {
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => setActiveTab(item.name)}
                  className={`btn d-flex align-items-center ${isSidebarOpen ? 'justify-content-start px-3' : 'justify-content-center px-0'} py-2 mb-1 rounded-3 transition-all border-0 ${isActive ? 'bg-primary bg-opacity-10 text-primary fw-semibold' : 'bg-transparent text-secondary hover-bg-light fw-medium'}`}
                  title={!isSidebarOpen ? item.name : ''}
                  style={{ fontSize: '0.95rem' }}
                >
                  <i className={`bi ${item.icon} fs-5 ${isActive ? 'text-primary' : 'text-secondary opacity-75'}`}></i>
                  {isSidebarOpen && <span className="ms-3">{item.name}</span>}
                </button>
              );
            })}
          </div>

          {/* Sidebar Footer */}
          <div className="mt-auto px-3 py-3 border-top transition-all text-center" style={{ backgroundColor: '#f8fafc' }}>
            {isSidebarOpen ? (
              <div className="d-flex justify-content-center align-items-center" style={{ height: '38px' }}>
                <p className="text-secondary mb-0 fw-bold d-flex align-items-center gap-2" style={{ fontSize: '0.95rem', letterSpacing: '0.3px' }}>
                  <i className="bi bi-c-circle"></i> {new Date().getFullYear()} InternHub
                </p>
              </div>
            ) : (
              <div className="d-flex justify-content-center align-items-center" style={{ height: '38px' }}>
                <i className="bi bi-c-circle text-secondary fs-5" title={`© ${new Date().getFullYear()} InternHub`}></i>
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-grow-1 overflow-auto d-flex flex-column bg-light">
          
          {/* Main Content Area */}
          <main className="flex-grow-1 overflow-hidden px-3 px-md-4 py-4 py-md-4" style={{ minWidth: 0 }}>
          {activeTab === 'Dashboard' && (
            <>
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
                <div>
                  <h2 className="fw-bolder mb-1 mt-4 text-dark">Dashboard Overview</h2>
                  <p className="text-secondary mb-0">Welcome back, Admin! Here's what's happening today.</p>
                </div>
              </div>

              {/* Stats Cards */}
              {loading ? (
                <div className="d-flex justify-content-center my-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="row g-4 mb-5">
                    {[
                      { 
                        title: 'Total Students', 
                        value: dashboardData?.stats?.students?.total || 0, 
                        icon: 'bi-mortarboard', 
                        color: 'primary', 
                        trend: dashboardData?.stats?.students?.trendText || 'No record',
                        status: dashboardData?.stats?.students?.trendStatus || 'neutral'
                      },
                      { 
                        title: 'Total Companies', 
                        value: dashboardData?.stats?.companies?.total || 0, 
                        icon: 'bi-buildings', 
                        color: 'info', 
                        trend: dashboardData?.stats?.companies?.trendText || 'No record',
                        status: dashboardData?.stats?.companies?.trendStatus || 'neutral'
                      },
                      { 
                        title: 'Active Internships', 
                        value: dashboardData?.stats?.internships?.total || 0, 
                        icon: 'bi-briefcase', 
                        color: 'success', 
                        trend: dashboardData?.stats?.internships?.trendText || 'No record',
                        status: dashboardData?.stats?.internships?.trendStatus || 'neutral'
                      },
                      { 
                        title: 'Total Applications', 
                        value: dashboardData?.stats?.applications?.total || 0, 
                        icon: 'bi-file-earmark-text', 
                        color: 'warning', 
                        trend: dashboardData?.stats?.applications?.trendText || 'No record',
                        status: dashboardData?.stats?.applications?.trendStatus || 'neutral'
                      },
                      { 
                        title: 'Completed Internships', 
                        value: dashboardData?.stats?.completedInternships?.total || 0, 
                        icon: 'bi-check-circle', 
                        color: 'secondary', 
                        trend: dashboardData?.stats?.completedInternships?.trendText || 'No record',
                        status: dashboardData?.stats?.completedInternships?.trendStatus || 'neutral'
                      },
                    ].map((stat, idx) => (
                      <div className="col-12 col-sm-6 col-md-4 col-xl" key={idx}>
                        <div className="bg-white p-4 rounded-4 shadow-sm border border-light h-100 transition-all hover-lift cursor-pointer d-flex flex-column justify-content-between">
                          <div>
                            <div className={`bg-${stat.color} bg-opacity-10 text-${stat.color} rounded-3 d-flex align-items-center justify-content-center border border-${stat.color} border-opacity-25 mb-3`} style={{ width: '48px', height: '48px' }}>
                              <i className={`bi ${stat.icon} fs-4`}></i>
                            </div>
                            
                            <div className="d-flex align-items-center gap-3 mb-1">
                              <h3 className="fw-bolder mb-0 text-dark">{stat.value}</h3>
                            </div>
                            
                            <p className="text-secondary mb-0 fw-medium" style={{ fontSize: '0.95rem' }}>{stat.title}</p>
                          </div>
                          
                          <div className="mt-4 pt-3 border-top border-light d-flex align-items-center gap-2">
                            {stat.trend !== 'No record' && (
                              <span className={`badge ${stat.status === 'positive' ? 'bg-success text-success' : stat.status === 'negative' ? 'bg-danger text-danger' : 'bg-secondary text-secondary'} bg-opacity-10 rounded-pill px-2 py-1 d-flex align-items-center`} style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                                {stat.status === 'positive' && <><i className="bi bi-arrow-up-right me-1"></i>{stat.trend}</>}
                                {stat.status === 'negative' && <><i className="bi bi-arrow-down-right me-1"></i>{stat.trend}</>}
                                {stat.status === 'neutral' && <>0%</>}
                              </span>
                            )}
                            <span className="text-secondary fw-medium" style={{ fontSize: '0.8rem' }}>
                              {dashboardData?.stats?.periodLabel || 'vs previous period'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Recent Activity */}
                  <div className="row">
                    <div className="col-12">
                      <div className="bg-white p-4 p-md-5 rounded-4 shadow-sm border border-light">
                        <div className="d-flex justify-content-between align-items-center mb-5">
                          <h4 className="fw-bolder mb-0 text-dark">Recent Activity</h4>
                          <button 
                            onClick={() => navigate('/admin/activity-history')}
                            className="btn btn-light rounded-pill px-4 fw-medium text-secondary hover-bg-light border shadow-sm">View All History</button>
                        </div>
                        
                        <div className="d-flex flex-column gap-4">
                          {dashboardData?.recentActivity?.length > 0 ? (
                            dashboardData.recentActivity.map((activity, index) => {
                              // Calculate relative time
                              const activityDate = new Date(activity.date);
                              const now = new Date();
                              const diffMs = now - activityDate;
                              const diffMins = Math.floor(diffMs / 60000);
                              const diffHours = Math.floor(diffMins / 60);
                              const diffDays = Math.floor(diffHours / 24);
                              
                              let timeStr = 'Just now';
                              if (diffDays > 0) timeStr = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
                              else if (diffHours > 0) timeStr = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
                              else if (diffMins > 0) timeStr = `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;

                              const handleActivityClick = () => {
                                // Navigate based on type to admin routes
                                const navState = { state: { backText: 'Back to Dashboard', backLink: '/admin/dashboard' } };
                                
                                if (activity.type === 'STUDENT_REGISTER') {
                                  navigate(`/admin/student-profile/${activity.relatedId}`, navState);
                                } else if (activity.type === 'COMPANY_REGISTER') {
                                  navigate(`/admin/company-profile/${activity.relatedId}`, navState);
                                } else if (activity.type === 'INTERNSHIP_POSTED' || activity.type === 'INTERNSHIP_COMPLETED') {
                                  navigate(`/admin/internships/${activity.relatedId}`, navState);
                                } else if (activity.type === 'APPLICATION_SUBMITTED') {
                                  navigate(`/admin/applications/${activity.relatedId}`, navState);
                                } else {
                                  console.log('Unknown activity type clicked', activity);
                                }
                              };

                              return (
                                <div 
                                  key={index} 
                                  onClick={handleActivityClick}
                                  className="d-flex align-items-start gap-4 p-3 rounded-4 transition-all hover-bg-light border border-transparent hover-border-light cursor-pointer"
                                >
                                  <div className={`bg-${activity.color} bg-opacity-10 text-${activity.color} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0`} style={{ width: '48px', height: '48px' }}>
                                    <i className={`bi ${activity.icon} fs-5`}></i>
                                  </div>
                                  <div className="flex-grow-1 pt-1">
                                    <h6 className="fw-bold mb-1 text-dark">{activity.text}</h6>
                                    <p className="text-secondary mb-0 fw-medium small">
                                      <i className="bi bi-clock me-1"></i> {timeStr}
                                    </p>
                                  </div>
                                  <div className="pt-2 d-none d-sm-block">
                                    <button className="btn btn-sm btn-light rounded-circle shadow-none text-muted">
                                      <i className="bi bi-chevron-right"></i>
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div className="text-center text-muted my-4">No recent activity.</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {activeTab === 'Companies' && <AdminCompanies />}
          {activeTab === 'Students' && <AdminStudents />}
          {activeTab === 'Internships' && <AdminInternships />}
          {activeTab === 'Applications' && <AdminApplications />}
          {activeTab === 'Analytics' && <AdminAnalytics />}
          {activeTab === 'Contact Messages' && <AdminContactUs />}
          
        </main>
      </div>
        
      </div>
      </div>
  );
  
};

export default AdminDashboard;