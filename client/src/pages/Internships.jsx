import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getPublicInternshipsAPI } from '../services/api';
import '../styles/Internships.css';

const timeAgo = (date) => {
  if (!date) return 'recently';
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
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
};

const Internships = () => {
  const isLoggedIn = !!localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const userRole = userStr ? JSON.parse(userStr).role : null;

  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [targetInternshipId, setTargetInternshipId] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Redirect logged-in students to their dedicated, personalized internships page
  useEffect(() => {
    if (isLoggedIn && userRole === 'student') {
      navigate('/student/internships', { replace: true, state: location.state });
    }
  }, [isLoggedIn, userRole, navigate, location.state]);

  // Initialize state synchronously from location.state if it exists
  const initialSearchKeyword = location.state?.searchKeyword || '';
  const initialSearchLocation = location.state?.searchLocation || '';

  const [searchTerm, setSearchTerm] = useState(initialSearchKeyword);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(initialSearchKeyword);
  const [sortBy, setSortBy] = useState('All');
  const [filters, setFilters] = useState({
    location: initialSearchLocation,
    remote: false,
    workTypes: [],
    category: '',
    stipends: [],
    durations: [],
    experiences: []
  });

  // Handle initialization from location state (search from HeroSection)
  useEffect(() => {
    if (location.state && (location.state.searchKeyword || location.state.searchLocation)) {
      // Clear state so it doesn't persist on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleCheckboxChange = (type, value) => {
    setFilters(prev => {
      const arr = prev[type];
      if (arr.includes(value)) {
        return { ...prev, [type]: arr.filter(v => v !== value) };
      } else {
        return { ...prev, [type]: [...arr, value] };
      }
    });
  };

  const handleClearFilters = () => {
    setFilters({
      location: '',
      remote: false,
      workTypes: [],
      category: '',
      stipends: [],
      durations: [],
      experiences: []
    });
    setSearchTerm('');
    setSortBy('All');
  };

  const handleActionClick = (id) => {
    if (isLoggedIn && userRole === 'student') {
      navigate(`/internships/${id}`, { state: { from: 'public' } });
    } else {
      setTargetInternshipId(id);
      setShowAuthModal(true);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const params = {
          search: debouncedSearchTerm,
          location: filters.location,
          remote: filters.remote,
          workTypes: filters.workTypes.join(','),
          category: filters.category,
          stipends: filters.stipends.join(','),
          durations: filters.durations.join(','),
          experiences: filters.experiences.join(','),
          sortBy: sortBy
        };
        const res = await getPublicInternshipsAPI(params);
        if (res.success) {
          setInternships(res.data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [debouncedSearchTerm, filters, sortBy]);

  return (
    <div className="internships-page-wrapper pt-4 pt-md-5">
      <div className="container">
        
        {/* Page Header */}
        <div className="mb-5">
          <h1 className="fw-bold text-dark mb-2">Explore Internships</h1>
          <p className="text-muted fs-5">Find the perfect opportunity to kickstart your career.</p>
          <div className="alert alert-primary border-0 shadow-sm mt-3 d-flex align-items-center" role="alert">
            <i className="bi bi-info-circle-fill me-3 fs-4"></i>
            <div>
              <strong>Join InternHub!</strong> <Link to="/login" className="alert-link">Log in</Link> or <Link to="/signup/student" className="alert-link">create a student account</Link> to apply for these internships and save your favorites.
            </div>
          </div>
        </div>

        <div className="row g-4">
          
          {/* Left Sidebar - Filters */}
            <div className="col-lg-3">
            <div className="filter-sidebar position-sticky" style={{ top: '2rem' }}>
              <div className="filter-title d-flex justify-content-center align-items-center mb-4" style={{ fontSize: '1.1rem' }}>
                <i className="bi bi-funnel me-2 text-primary"></i> Filters
              </div>

              <div className="filter-section">
                <div className="filter-section-title text-uppercase d-flex justify-content-between align-items-center" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', color: '#64748b', cursor: 'pointer' }} data-bs-toggle="collapse" data-bs-target="#collapseLocation">
                  Location
                  <i className="bi bi-chevron-down small"></i>
                </div>
                <div className="collapse show mt-3" id="collapseLocation">
                  <div className="mb-3 position-relative">
                    <i className="bi bi-search position-absolute text-muted" style={{ left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.85rem' }}></i>
                    <input type="text" className="form-control form-control-sm border-1 shadow-none" placeholder="Search city.." style={{ paddingLeft: '30px', borderRadius: '8px', fontSize: '0.85rem', paddingTop: '0.4rem', paddingBottom: '0.4rem' }} value={filters.location} onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))} />
                  </div>
                </div>
              </div>

              <div className="filter-section">
                <div className="filter-section-title text-uppercase d-flex justify-content-between align-items-center" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', color: '#64748b', cursor: 'pointer' }} data-bs-toggle="collapse" data-bs-target="#collapseWorkType">
                  Work Type
                  <i className="bi bi-chevron-down small"></i>
                </div>
                <div className="collapse show mt-3" id="collapseWorkType">
                  <div className="d-flex flex-column gap-2">
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.workTypes.includes('Remote') || filters.remote} onChange={(e) => {
                        setFilters(prev => ({ ...prev, remote: e.target.checked }));
                        handleCheckboxChange('workTypes', 'Remote');
                      }} />
                      <span className="filter-label">Remote</span>
                    </label>
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.workTypes.includes('Hybrid')} onChange={() => handleCheckboxChange('workTypes', 'Hybrid')} />
                      <span className="filter-label">Hybrid</span>
                    </label>
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.workTypes.includes('On-site')} onChange={() => handleCheckboxChange('workTypes', 'On-site')} />
                      <span className="filter-label">On-site</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="filter-section">
                <div className="filter-section-title text-uppercase d-flex justify-content-between align-items-center" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', color: '#64748b', cursor: 'pointer' }} data-bs-toggle="collapse" data-bs-target="#collapseEmploymentType">
                  Employment Type
                  <i className="bi bi-chevron-down small"></i>
                </div>
                <div className="collapse show mt-3" id="collapseEmploymentType">
                  <div className="d-flex flex-column gap-2">
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.workTypes.includes('Full Time')} onChange={() => handleCheckboxChange('workTypes', 'Full Time')} />
                      <span className="filter-label">Full Time</span>
                    </label>
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.workTypes.includes('Part Time')} onChange={() => handleCheckboxChange('workTypes', 'Part Time')} />
                      <span className="filter-label">Part Time</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="filter-section">
                <div className="filter-section-title text-uppercase d-flex justify-content-between align-items-center" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', color: '#64748b', cursor: 'pointer' }} data-bs-toggle="collapse" data-bs-target="#collapseCategory">
                  Category
                  <i className="bi bi-chevron-down small"></i>
                </div>
                <div className="collapse show mt-3" id="collapseCategory">
                  <select className="form-select filter-select w-100" value={filters.category} onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}>
                    <option value="">All Categories</option>
                    <option value="Software Engineering">Software Engineering</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Mobile App Development">Mobile App Development</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Artificial Intelligence">AI & Machine Learning</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Digital Marketing">Digital Marketing</option>
                    <option value="Business">Business & Sales</option>
                    <option value="Content Writing">Content Writing</option>
                    <option value="Finance">Finance & Accounting</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="filter-section">
                <div className="filter-section-title text-uppercase d-flex justify-content-between align-items-center" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', color: '#64748b', cursor: 'pointer' }} data-bs-toggle="collapse" data-bs-target="#collapseStipend">
                  Stipend
                  <i className="bi bi-chevron-down small"></i>
                </div>
                <div className="collapse mt-3" id="collapseStipend">
                  <div className="d-flex flex-column gap-2">
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.stipends.includes('Paid Only')} onChange={() => handleCheckboxChange('stipends', 'Paid Only')} />
                      <span className="filter-label">Paid Only</span>
                    </label>
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.stipends.includes('Unpaid Accepted')} onChange={() => handleCheckboxChange('stipends', 'Unpaid Accepted')} />
                      <span className="filter-label">Unpaid Accepted</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="filter-section">
                <div className="filter-section-title text-uppercase d-flex justify-content-between align-items-center" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', color: '#64748b', cursor: 'pointer' }} data-bs-toggle="collapse" data-bs-target="#collapseDuration">
                  Duration
                  <i className="bi bi-chevron-down small"></i>
                </div>
                <div className="collapse mt-3" id="collapseDuration">
                  <div className="d-flex flex-column gap-2">
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.durations.includes('1 Month')} onChange={() => handleCheckboxChange('durations', '1 Month')} />
                      <span className="filter-label">1 Month</span>
                    </label>
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.durations.includes('2 Months')} onChange={() => handleCheckboxChange('durations', '2 Months')} />
                      <span className="filter-label">2 Months</span>
                    </label>
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.durations.includes('3 Months')} onChange={() => handleCheckboxChange('durations', '3 Months')} />
                      <span className="filter-label">3 Months</span>
                    </label>
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.durations.includes('6 Months')} onChange={() => handleCheckboxChange('durations', '6 Months')} />
                      <span className="filter-label">6 Months</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="filter-section">
                <div className="filter-section-title text-uppercase d-flex justify-content-between align-items-center" style={{ fontSize: '0.8rem', letterSpacing: '0.05em', color: '#64748b', cursor: 'pointer' }} data-bs-toggle="collapse" data-bs-target="#collapseExperience">
                  Experience
                  <i className="bi bi-chevron-down small"></i>
                </div>
                <div className="collapse mt-3" id="collapseExperience">
                  <div className="d-flex flex-column gap-2">
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.experiences.includes('Fresher')} onChange={() => handleCheckboxChange('experiences', 'Fresher')} />
                      <span className="filter-label">Fresher</span>
                    </label>
                    <label className="d-flex align-items-center">
                      <input type="checkbox" className="filter-checkbox" checked={filters.experiences.includes('Experienced')} onChange={() => handleCheckboxChange('experiences', 'Experienced')} />
                      <span className="filter-label">Experienced</span>
                    </label>
                  </div>
                </div>
              </div>

              <button className="btn btn-outline-primary w-100 fw-bold mt-2" onClick={handleClearFilters}>Clear Filters</button>
            </div>
          </div>

          {/* Main Content - Search & Grid */}
          <div className="col-lg-9">
            {/* Search Bar & Sort */}
            <div className="d-flex flex-column flex-md-row gap-3 mb-4">
              <div className="search-wrapper flex-grow-1 mb-0">
                <i className="bi bi-search search-icon" style={{ left: '24px', fontSize: '1.25rem' }}></i>
                <input 
                  type="text" 
                  className="search-input w-100" 
                  style={{ paddingLeft: '72px' }}
                  placeholder="Search by title, company or skills..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="sort-wrapper flex-shrink-0" style={{ minWidth: '220px' }}>
                <select 
                  className="form-select h-100 shadow-sm" 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ padding: '1.1rem 1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', color: '#334155', fontWeight: '600', cursor: 'pointer', backgroundColor: '#ffffff' }}
                >
                  <option value="All">Sort By: All</option>
                  <option value="Newest">Newest</option>
                  <option value="Application Deadline">Application Deadline</option>
                  <option value="Company (A-Z)">Company (A-Z)</option>
                </select>
              </div>
            </div>

            {/* Stats Header */}
            <div className="d-flex justify-content-between align-items-center mb-4 p-3 rounded-4" style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.03)' }}>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex align-items-center justify-content-center rounded-3 shadow-sm" style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: 'white' }}>
                  <i className="bi bi-briefcase-fill fs-5"></i>
                </div>
                <div>
                  <h4 className="fw-bolder text-dark mb-0" style={{ letterSpacing: '-0.5px' }}>
                    <span style={{ color: '#2563eb' }}>{internships.length} </span>&nbsp;Internships Found
                  </h4>
                  <p className="text-muted small mb-0 fw-medium">Showing internships matching your filters. </p>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3 text-muted">Loading internships...</p>
              </div>
            ) : internships.length === 0 ? (
              <div className="text-center py-5 mt-4" style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px dashed #cbd5e1' }}>
                <div className="d-flex justify-content-center align-items-center mx-auto rounded-circle mb-4" style={{ width: '80px', height: '80px', backgroundColor: '#f1f5f9' }}>
                  <i className="bi bi-search text-muted" style={{ fontSize: '2rem' }}></i>
                </div>
                <h3 className="fw-bold text-dark mb-2">No Internships Found</h3>
                <p className="text-muted mb-4 px-3" style={{ maxWidth: '400px', margin: '0 auto' }}>
                  We couldn't find any internships matching your current search criteria. Try adjusting your filters or searching with different keywords.
                </p>
                <button className="btn btn-outline-primary fw-semibold rounded-pill px-4" onClick={handleClearFilters}>
                  Clear All Filters
                </button>
              </div>
            ) : (
            
            <div className="row g-4">
              {/* Internships Grid */}
              {internships.map((intern) => {
                
                return (
                <div className="col-md-6" key={intern.id}>
                  <div className="internship-card">
                    
                    {/* Header: Logo & Title */}
                    <div className="d-flex align-items-start gap-3 mb-3 position-relative">
                      {intern.companyLogo ? (
                        <img src={intern.companyLogo} alt={intern.companyName} className="company-logo-img" style={{ width: '52px', height: '52px', objectFit: 'contain', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#fff' }} />
                      ) : (
                        <div className="company-logo-placeholder">
                          {intern.logoLetter}
                        </div>
                      )}
                      <div>
                        <h3 className="card-title">{intern.title}</h3>
                        <div className="company-name">
                          <i className="bi bi-building"></i> {intern.companyName}
                        </div>
                      </div>
                    </div>

                    {/* Meta Info (Location, Type, Stipend) */}
                    <div className="card-meta-list">
                      <div className="card-meta-item w-100 mb-1 d-flex justify-content-between align-items-center">
                         <div className="d-flex align-items-center gap-2">
                           <span className={`badge-custom badge-${intern.workType ? intern.workType.toLowerCase().replace('-', '') : 'remote'}`} style={{textTransform: 'capitalize'}}>
                              {intern.workType || 'Remote'}
                           </span>
                           {intern.internshipType && (
                             <span className="badge-custom" style={{ backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', textTransform: 'capitalize' }}>
                               {intern.internshipType}
                             </span>
                           )}
                           {intern.openings && intern.openings > 10 && (
                             <span className="badge-custom" style={{ backgroundColor: '#fffbeb', color: '#b45309', border: '1px solid #fef3c7' }}>
                              Urgent Hiring
                             </span>
                           )}
                         </div>
                         <span className="text-muted small"><i className="bi bi-clock"></i> {timeAgo(intern.createdAt)}</span>
                      </div>
                      <div className="card-meta-item">
                        <i className="bi bi-geo-alt card-meta-icon"></i> {intern.workType === 'remote' ? 'Remote' : (intern.location || intern.fallbackLocation)}
                      </div>
                      <div className="card-meta-item">
                        <i className="bi bi-cash-stack card-meta-icon"></i> {intern.stipendType === 'unpaid' ? 'Unpaid' : `₹${intern.stipendAmount}/mo`}
                      </div>
                      <div className="card-meta-item">
                        <i className="bi bi-calendar2-event card-meta-icon"></i> {String(intern.duration).replace(/months?/i, '').trim()} months
                      </div>
                    </div>

                    {/* Skills */}
                    <div className="skills-wrapper">
                      {intern.skills && intern.skills.slice(0, 4).map((skill, idx) => (
                        <span key={idx} className="skill-pill">{skill}</span>
                      ))}
                      {intern.skills && intern.skills.length > 4 && (
                        <span className="skill-pill">+{intern.skills.length - 4}</span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="card-actions mt-3">
                      <button 
                        onClick={() => navigate(`/internships/${intern.id}`, { state: { from: 'public' } })}
                        className="btn btn-view text-decoration-none text-center"
                      >
                        View Details <i className="bi bi-arrow-right"></i>
                      </button>
                      {(() => {
                        const isExpired = intern.status === 'Expired' || (intern.applicationDeadline && new Date(intern.applicationDeadline) < new Date());
                        const isClosed = intern.status === 'Closed';
                        const isFull = intern.status === 'Full';
                        
                        if (isClosed) {
                          return (
                            <button className="btn btn-secondary text-center px-4 fw-semibold" disabled style={{ opacity: 0.8, cursor: 'not-allowed' }}>
                              Closed
                            </button>
                          );
                        } else if (isFull) {
                          return (
                            <button className="btn btn-secondary text-center px-4 fw-semibold" disabled style={{ opacity: 0.8, cursor: 'not-allowed' }}>
                              Internship Full
                            </button>
                          );
                        } else if (isExpired) {
                          return (
                            <button className="btn btn-secondary text-center px-4 fw-semibold" disabled style={{ opacity: 0.8, cursor: 'not-allowed' }}>
                              Deadline Passed
                            </button>
                          );
                        } else {
                          return (
                            <button 
                              onClick={() => handleActionClick(intern.id)}
                              className="btn btn-apply text-decoration-none text-center px-4 fw-semibold"
                            >
                              Apply Now
                            </button>
                          );
                        }
                      })()}
                      <button 
                        className="btn-save" 
                        title={isLoggedIn && userRole === 'student' ? "Save Internship" : "Login to Save Internship"} 
                        onClick={() => handleActionClick(intern.id)}
                      >
                        <i className="bi bi-bookmark"></i>
                      </button>
                    </div>

                  </div>
                </div>
              );})}
            </div>
            )}
          </div>
        </div>
      </div>

      {/* Guest Auth Modal */}
      {showAuthModal && (
        <div className="modal-backdrop fade show" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}></div>
      )}
      <div className={`modal fade ${showAuthModal ? 'show d-block' : ''}`} tabIndex="-1" style={{ zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
            <div className="modal-header bg-light border-0 px-4 py-3">
              <h5 className="modal-title fw-bold text-dark"><i className="bi bi-lock-fill text-primary me-2"></i> Student Login Required</h5>
              <button type="button" className="btn-close shadow-none" onClick={() => setShowAuthModal(false)}></button>
            </div>
            <div className="modal-body p-4 p-md-5 text-center">
              <div className="mb-4">
                <i className="bi bi-person-badge text-muted" style={{fontSize: '4rem'}}></i>
              </div>
              <h4 className="fw-bold mb-3">Want to apply or save?</h4>
              <p className="text-muted mb-4 fs-6">You need to have a student account to apply for internships or save them for later.</p>
              
              <div className="d-flex flex-column gap-3">
                <button 
                  className="btn btn-primary py-3 fw-bold fs-6 rounded-3 shadow-sm"
                  onClick={() => navigate(targetInternshipId ? `/login?redirect=/internships/${targetInternshipId}` : `/login`)}
                >
                  Log In to Apply
                </button>
                <button 
                  className="btn btn-outline-dark py-3 fw-bold fs-6 rounded-3"
                  onClick={() => navigate(`/signup/student`)}
                >
                  Create Student Account
                </button>
                <button 
                  className="btn btn-link text-muted text-decoration-none py-2"
                  onClick={() => setShowAuthModal(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Internships;
