import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/admin.css';

const ActivityHistory = () => {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // When filters change, reset page to 1
  useEffect(() => {
    setPage(1);
    fetchHistory(true);
  }, [search, typeFilter, dateFilter]);

  // When page changes (Load More), fetch appending data
  useEffect(() => {
    if (page > 1) {
      fetchHistory(false);
    }
  }, [page]);

  const fetchHistory = async (reset = false) => {
    if (reset) setLoading(true);
    else setLoadingMore(true);

    try {
      const token = localStorage.getItem('token');
      
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (typeFilter !== 'All') queryParams.append('type', typeFilter);
      if (dateFilter !== 'All') queryParams.append('date', dateFilter);
      queryParams.append('page', reset ? 1 : page);
      queryParams.append('limit', 20);

      const res = await fetch(`http://localhost:5001/api/admin/activity-history?${queryParams.toString()}`, {
        headers: {
          'x-auth-token': token
        }
      });
      const data = await res.json();
      
      if (data.success) {
        if (reset) {
          setActivities(data.data);
        } else {
          setActivities(prev => [...prev, ...data.data]);
        }
        
        setHasMore(data.pagination.page < data.pagination.totalPages);
      }
    } catch (error) {
      console.error("Failed to fetch activity history", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleActivityClick = (activity) => {
    const navState = { state: { backText: 'Back to Activity History', backLink: '/admin/activity-history' } };
    
    if (activity.type === 'STUDENT_REGISTER') {
      navigate(`/admin/student-profile/${activity.relatedId}`, navState);
    } else if (activity.type === 'COMPANY_REGISTER') {
      navigate(`/admin/company-profile/${activity.relatedId}`, navState);
    } else if (activity.type === 'INTERNSHIP_POSTED' || activity.type === 'INTERNSHIP_COMPLETED') {
      navigate(`/admin/internships/${activity.relatedId}`, navState);
    } else if (activity.type === 'APPLICATION_SUBMITTED') {
      navigate(`/admin/applications/${activity.relatedId}`, navState);
    }
  };

  // Group activities by date
  const groupActivities = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const grouped = {
      Today: [],
      Yesterday: [],
      Earlier: []
    };

    activities.forEach(activity => {
      const activityDate = new Date(activity.date);
      activityDate.setHours(0, 0, 0, 0);

      if (activityDate.getTime() === today.getTime()) {
        grouped.Today.push(activity);
      } else if (activityDate.getTime() === yesterday.getTime()) {
        grouped.Yesterday.push(activity);
      } else {
        grouped.Earlier.push(activity);
      }
    });

    return grouped;
  };

  const groupedData = groupActivities();

  const getTimeString = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    
    if (diffMins < 1) return 'Just now';
    if (diffHours >= 24) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="container-fluid p-4 p-md-5 bg-light flex-grow-1" style={{ minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      
      {/* Header and Back */}
      <div className="d-flex flex-column mb-4" style={{ maxWidth: '900px', margin: '0 auto' }}>
        <button onClick={() => navigate('/admin/dashboard')} className="btn btn-link text-decoration-none text-muted p-0 hover-text-dark mb-4 d-inline-flex align-items-center fw-medium" style={{ width: 'fit-content' }}>
          <i className="bi bi-arrow-left me-2"></i> Back to Dashboard
        </button>
        <h3 className="fw-bold mb-1 text-dark">Platform Activity</h3>
        <p className="text-secondary mb-0">Track and monitor recent activities across the platform.</p>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Professional Filters */}
        <div className="row g-3 mb-5 align-items-center">
          <div className="col-12 col-md-6">
            <div className="input-group bg-white rounded-3 shadow-sm border focus-ring-primary transition-all">
              <span className="input-group-text bg-transparent border-0 text-muted pe-1 py-2 ps-3">
                <i className="bi bi-search"></i>
              </span>
              <input 
                type="text" 
                className="form-control border-0 shadow-none ps-2 py-2" 
                placeholder="Search activities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ fontSize: '0.95rem' }}
              />
            </div>
          </div>
          <div className="col-6 col-md-3">
            <select 
              className="form-select bg-white text-secondary shadow-sm border border-light-subtle rounded-3 py-2 cursor-pointer transition-all hover-border-primary" 
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              style={{ fontSize: '0.95rem' }}
            >
              <option value="All">All Events</option>
              <option value="STUDENT_REGISTER">Student Registrations</option>
              <option value="COMPANY_REGISTER">Company Registrations</option>
              <option value="INTERNSHIP_POSTED">Internships Posted</option>
              <option value="APPLICATION_SUBMITTED">Applications</option>
            </select>
          </div>
          <div className="col-6 col-md-3">
            <select 
              className="form-select bg-white text-secondary shadow-sm border border-light-subtle rounded-3 py-2 cursor-pointer transition-all hover-border-primary" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              style={{ fontSize: '0.95rem' }}
            >
              <option value="All">All Time</option>
              <option value="Today">Today</option>
              <option value="Yesterday">Yesterday</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
            </select>
          </div>
        </div>

        {/* Timeline List */}
        <div className="bg-white border rounded-3 p-4 p-md-5 mb-5 shadow-sm">
          <div className="w-100">
            {loading ? (
               <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status" style={{ width: '2rem', height: '2rem' }}>
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-3 text-muted fw-medium">Loading history...</p>
               </div>
            ) : activities.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <div className="d-inline-flex align-items-center justify-content-center bg-light rounded-circle mb-3" style={{ width: '80px', height: '80px' }}>
                  <i className="bi bi-clock-history fs-1 text-secondary opacity-50"></i>
                </div>
                <h5 className="fw-bold text-dark">No activities found</h5>
                <p className="mb-0">Try adjusting your search or filters to see more results.</p>
              </div>
            ) : (
              <div className="d-flex flex-column">
                {['Today', 'Yesterday', 'Earlier'].map(group => (
                  groupedData[group].length > 0 && (
                    <div key={group} className="mb-5 position-relative">
                      
                      {/* Section Header */}
                      <div className="d-flex align-items-center gap-3 mb-4">
                        <h6 className="fw-bolder text-uppercase tracking-wider mb-0 text-secondary" style={{ fontSize: '0.8rem', letterSpacing: '1px' }}>
                          {group}
                        </h6>
                        <div className="flex-grow-1 bg-light" style={{ height: '2px' }}></div>
                      </div>
                      
                      {/* Timeline Items */}
                      <div className="d-flex flex-column ms-2 ms-md-4">
                        {groupedData[group].map((activity, index) => {
                          const isLast = index === groupedData[group].length - 1;
                          return (
                            <div key={activity._id} className="d-flex position-relative group-item" style={{ marginBottom: '1.5rem' }}>
                              
                              {/* Timeline Line */}
                              {!isLast && (
                                <div className="position-absolute bg-light" style={{ width: '2px', top: '40px', bottom: '-24px', left: '19px', zIndex: 1 }}></div>
                              )}

                              {/* Icon */}
                              <div className={`rounded-circle bg-${activity.color} bg-opacity-10 text-${activity.color} d-flex align-items-center justify-content-center z-2 flex-shrink-0 border border-white`} 
                                style={{ width: '40px', height: '40px', borderWidth: '4px !important' }}>
                                <i className={`bi ${activity.icon} fs-6`}></i>
                              </div>
                              
                              {/* Content Card */}
                              <div 
                                className="w-100 ms-3 p-3 px-4 rounded-4 border border-light-subtle bg-white cursor-pointer transition-all d-flex align-items-center"
                                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.015)' }}
                                onClick={(e) => {
                                  handleActivityClick(activity);
                                }}
                                onMouseEnter={(e) => { 
                                  e.currentTarget.style.backgroundColor = '#f8f9fa'; 
                                  const arrow = e.currentTarget.querySelector('.chevron-arrow');
                                  if(arrow) {
                                    arrow.classList.remove('text-secondary', 'opacity-50');
                                    arrow.classList.add('text-primary');
                                    arrow.style.transform = 'translateX(4px)';
                                  }
                                }}
                                onMouseLeave={(e) => { 
                                  e.currentTarget.style.backgroundColor = '#fff'; 
                                  const arrow = e.currentTarget.querySelector('.chevron-arrow');
                                  if(arrow) {
                                    arrow.classList.remove('text-primary');
                                    arrow.classList.add('text-secondary', 'opacity-50');
                                    arrow.style.transform = 'translateX(0)';
                                  }
                                }}
                              >
                                <div className="flex-grow-1 pe-2">
                                  <div className="d-flex justify-content-between align-items-start mb-1 gap-3">
                                    <h6 className="fw-bold text-dark mb-0" style={{ fontSize: '1.05rem' }}>{activity.text}</h6>
                                    <span className="text-secondary fw-medium flex-shrink-0 text-end" style={{ fontSize: '0.8rem', letterSpacing: '0.3px', whiteSpace: 'nowrap' }}>
                                      {getTimeString(activity.date)}
                                    </span>
                                  </div>
                                  {activity.description && (
                                    <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', paddingRight: '1rem' }}>{activity.description}</p>
                                  )}
                                </div>
                                <div className="chevron-arrow text-secondary opacity-50 flex-shrink-0 ms-1 transition-all" style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <i className="bi bi-chevron-right fs-5"></i>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )
                ))}

                {/* Load More Button */}
                {hasMore && (
                  <div className="text-center mt-2">
                    <button 
                      onClick={() => setPage(p => p + 1)}
                      disabled={loadingMore}
                      className="btn btn-outline-primary rounded-pill px-5 py-2 fw-medium shadow-sm transition-all"
                    >
                      {loadingMore ? (
                        <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Loading...</>
                      ) : (
                        'View More History'
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityHistory;
