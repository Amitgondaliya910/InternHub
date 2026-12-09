import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getPublicInternshipsAPI, getSavedInternshipsAPI, getAppliedInternshipsAPI, getRecommendedInternshipsAPI, toggleSaveInternshipAPI, applyForInternshipAPI } from '../services/api';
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
  
const StudentInternships = () => {
  const location = useLocation();

  const initialState = (() => {
    const saved = sessionStorage.getItem('studentInternshipsState');
    let parsed = null;
    if (saved) {
      try { parsed = JSON.parse(saved); } catch(e) {}
    }

    const defaultState = {
      searchTerm: '', activeTab: 'All', sortBy: 'All',
      filters: { location: '', remote: false, workTypes: [], category: '', stipends: [], durations: [], experiences: [] }
    };

    if (!parsed) return defaultState;

    const isSameHistoryEntry = parsed.lastProcessedKey === location.key;
    const isReturningFromDetails = location.state?.preserveFilters === true;

    // Persist filters if user is using Browser Back or clicked "Back to Internships"
    if (isSameHistoryEntry || isReturningFromDetails) {
      return parsed;
    }

    // Otherwise, this is a fresh search session (e.g., clicked Navbar link or Home category)
    // We should reset filters.
    if (location.state?.search || location.state?.activeTab) {
      return {
        ...defaultState,
        searchTerm: location.state.search || '',
        activeTab: location.state.activeTab || 'All',
      };
    }

    return defaultState;
  })();

  const [searchTerm, setSearchTerm] = useState(initialState.searchTerm);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(initialState.searchTerm);
  const [sortBy, setSortBy] = useState(initialState.sortBy);
  const [activeTab, setActiveTab] = useState(initialState.activeTab);
  const navigate = useNavigate();

  const [internships, setInternships] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [appliedMap, setAppliedMap] = useState({});
  const [recommendedIds, setRecommendedIds] = useState([]);
  const [recommendedScores, setRecommendedScores] = useState({});
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState(initialState.filters);

  // Sync to session storage
  useEffect(() => {
    sessionStorage.setItem('studentInternshipsState', JSON.stringify({
      searchTerm, 
      sortBy, 
      activeTab, 
      filters,
      lastProcessedKey: location.key
    }));
  }, [searchTerm, sortBy, activeTab, filters, location.key]);

  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;

  // Handle in-page navigation (e.g., clicking Navbar link while already on the page)
  useEffect(() => {
    const saved = sessionStorage.getItem('studentInternshipsState');
    let parsed = null;
    if (saved) {
      try { parsed = JSON.parse(saved); } catch(e) {}
    }
    
    if (parsed?.lastProcessedKey !== location.key) {
      const isReturningFromDetails = location.state?.preserveFilters === true;
      if (!isReturningFromDetails) {
        // Reset to default or apply new state from location
        setSearchTerm(location.state?.search || '');
        setDebouncedSearchTerm(location.state?.search || '');
        setActiveTab(location.state?.activeTab || 'All');
        setSortBy('All');
        setFilters({ location: '', remote: false, workTypes: [], category: '', stipends: [], durations: [], experiences: [] });
      }
    }
  }, [location.key, location.state]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    },300);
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const params = {
          search: debouncedSearchTerm.trim(),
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

        if (isLoggedIn) {
          const [savedRes, appliedRes, recommendedRes] = await Promise.all([
            getSavedInternshipsAPI(token),
            getAppliedInternshipsAPI(token),
            getRecommendedInternshipsAPI(token)
          ]);
          
          if (savedRes.success) setSavedIds(savedRes.data);
          
          if (appliedRes.success) {
            const map = {};
            appliedRes.data.forEach(app => {
              map[app.internshipId] = app.status;
            });
            setAppliedMap(map);
          }
          
          if (recommendedRes.success) {
            setRecommendedIds(recommendedRes.data.map(r => r.id));
            const scoreMap = {};
            recommendedRes.data.forEach(r => scoreMap[r.id] = r.score);
            setRecommendedScores(scoreMap);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isLoggedIn, token, debouncedSearchTerm, filters, sortBy]);

  const handleSaveClick = async (e, internshipId) => {
    e.preventDefault();
    if (!isLoggedIn) {
      toast.info("Please login to save internships");
      navigate('/login');
      return;
    } 
    
    // Optimistic Update
    const isCurrentlySaved = savedIds.includes(internshipId);
    if (isCurrentlySaved) {
      setSavedIds(savedIds.filter(id => id !== internshipId));
    } else {
      setSavedIds([...savedIds, internshipId]);
    }
    
    try {
      const res = await toggleSaveInternshipAPI(internshipId, token);
      if (res.success) {
        if (res.isSaved) {
          toast.success("Internship saved!");
        } else {
          toast.success("Internship removed from saved.");
        }
      } else {
        // Revert on API failure
        if (isCurrentlySaved) {
          setSavedIds(prev => [...prev, internshipId]);
        } else {
          setSavedIds(prev => prev.filter(id => id !== internshipId));
        }
        toast.error("Failed to save internship");
      }
    } catch (error) {
      // Revert on exception
      if (isCurrentlySaved) {
        setSavedIds(prev => [...prev, internshipId]);
      } else {
        setSavedIds(prev => prev.filter(id => id !== internshipId));
      }
      toast.error("Failed to save internship");
    }
  };

  const handleApplyClick = async (e, intern) => {
    e.preventDefault();
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    // 1. Profile Completion Check
    const userStr = localStorage.getItem('user');
    let profileCompleted = false;
    if (userStr) {
      const user = JSON.parse(userStr);
      profileCompleted = user.profileCompleted;
    }
    if (!profileCompleted) {
      toast.error('Please complete your profile first before applying.');
      return;
    }

    // 2. Deadline Check
    if (intern.applicationDeadline) {
      if (new Date(intern.applicationDeadline) < new Date()) {
        toast.error("Application deadline has passed for this internship.");
        return;
      }
    }
    
    try {
      const res = await applyForInternshipAPI(intern.id, token);
      if (res.success) {
        setAppliedMap(prev => ({ ...prev, [intern.id]: 'Applied' }));
        toast.success("Application submitted successfully!");
      } else {
        toast.error(res.message || "Failed to apply for internship");
      }
    } catch (error) {
      toast.error(error.message || "An error occurred while applying");
    }
  };

  let filteredInternships = internships.filter(i => {
    const isSaved = savedIds.includes(i.id);
    const isApplied = !!appliedMap[i.id];
    const isRecommended = recommendedIds.includes(i.id);
    
    if (!isLoggedIn) return true;
    if (activeTab === 'Recommended') return isRecommended;
    if (activeTab === 'Saved') return isSaved;
    return true;
  });

  if (activeTab === 'Recommended') {
    filteredInternships.sort((a, b) => (recommendedScores[b.id] || 0) - (recommendedScores[a.id] || 0));
  }

  return (
    <div className="internships-page-wrapper pb-5 mt-5">
      <div className="container">
        
        {/* Page Header */}
        <div className="mb-5">
          <h1 className="fw-bolder mb-2" style={{ color: '#0f172a', letterSpacing: '-1px', fontSize: '2.5rem' }}>Explore Internships</h1>
          <p className="text-secondary fs-5 mb-0">Find the perfect opportunity to kickstart your career.</p>
          {!isLoggedIn ? (
            <div className="alert alert-primary border-0 shadow-sm mt-3 d-flex align-items-center" role="alert">
              <i className="bi bi-info-circle-fill me-3 fs-4"></i>
              <span>Log in or create a student account to apply for internships and save your favorites.</span>
            </div>
          ) : (
            <div className="mt-4">
              {/* Quick Stats for Student */}
              <div className="row g-3 mb-4">
                <div className="col-md-4">
                  <div className="p-3 bg-white rounded-4 border border-light shadow-sm d-flex align-items-center gap-3 transition-all" style={{ cursor: 'default' }}>
                    <div className="bg-info bg-opacity-10 text-info rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                      <i className="bi bi-briefcase-fill fs-5"></i>
                    </div>
                    <div>
                      <h4 className="mb-0 fw-bold">{internships.length}</h4>
                      <span className="text-muted small fw-medium">Available</span>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 bg-white rounded-4 border border-light shadow-sm d-flex align-items-center gap-3 transition-all" style={{ cursor: 'default' }}>
                    <div className="bg-success bg-opacity-10 text-success rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                      <i className="bi bi-send-fill fs-5"></i>
                    </div>
                    <div>
                      <h4 className="mb-0 fw-bold">{Object.keys(appliedMap).length}</h4>
                      <span className="text-muted small fw-medium">Applied</span>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 bg-white rounded-4 border border-light shadow-sm d-flex align-items-center gap-3 transition-all" style={{ cursor: 'default' }}>
                    <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                      <i className="bi bi-star-fill fs-5"></i>
                    </div>
                    <div>
                      <h4 className="mb-0 fw-bold">{recommendedIds.length}</h4>
                      <span className="text-muted small fw-medium">Recommended</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="d-flex gap-2 overflow-auto py-2 px-1 mb-2" style={{ whiteSpace: 'nowrap' }}>
                {['All', 'Recommended', 'Saved'].map(tab => (
                  <button 
                    key={tab}
                    className={`btn rounded-pill px-4 py-2 fw-semibold ${activeTab === tab ? 'btn-primary shadow-sm border-0' : 'bg-white text-secondary border border-secondary-subtle'}`}
                    onClick={() => setActiveTab(tab)}
                    style={{ transition: 'all 0.2s', fontSize: '0.9rem' }}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          )}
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
                    <input 
                      type="text" 
                      className="form-control form-control-sm border-1 shadow-none" 
                      placeholder="Search city.." 
                      style={{ paddingLeft: '30px', borderRadius: '8px', fontSize: '0.85rem', paddingTop: '0.4rem', paddingBottom: '0.4rem' }} 
                      value={filters.location} 
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^[a-zA-Z\s]*$/.test(val)) {
                          setFilters(prev => ({ ...prev, location: val }));
                        }
                      }} 
                    />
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
                    <span style={{ color: '#2563eb' }}>{filteredInternships.length} </span>&nbsp;Internships Found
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
            ) : filteredInternships.length === 0 ? (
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
              {filteredInternships.map((intern) => {
                const isSaved = savedIds.includes(intern.id);
                const appliedStatus = appliedMap[intern.id];
                const isRecommended = recommendedIds.includes(intern.id);
                
                return (
                <div className="col-md-6" key={intern.id}>
                  <div className="internship-card">
                    
                    {/* Header: Logo & Title */}
                    <div className="d-flex align-items-start gap-3 mb-3 position-relative">
                      {isLoggedIn && isRecommended && (
                        <span className="badge position-absolute top-0 end-0 rounded-pill px-2 py-1" style={{ fontSize: '0.65rem', backgroundColor: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' }}>
                          <i className="bi bi-star-fill me-1"></i> Recommended
                        </span>
                      )}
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
                    <div className="card-actions">
                      <Link 
                        to={`/internships/${intern.id}`}
                        state={{ from: 'student' }}
                        className="btn btn-view text-decoration-none text-center"
                      >
                        View Details <i className="bi bi-arrow-right"></i>
                      </Link>
                      
                      {appliedStatus || appliedMap[intern.id] ? (
                        <button 
                          className="btn btn-success text-center px-4"
                          disabled
                          style={{ opacity: 0.8, cursor: 'not-allowed' }}
                        >
                          Applied <i className="bi bi-check-lg fw-bold"></i>
                        </button>
                      ) : intern.status === 'Closed' ? (
                        <button className="btn btn-secondary text-center px-4" disabled style={{ opacity: 0.8, cursor: 'not-allowed' }}>
                          Closed
                        </button>
                      ) : intern.status === 'Full' ? (
                        <button className="btn btn-secondary text-center px-4" disabled style={{ opacity: 0.8, cursor: 'not-allowed' }}>
                          Internship Full
                        </button>
                      ) : (intern.status === 'Expired' || (intern.applicationDeadline && new Date(intern.applicationDeadline) < new Date())) ? (
                        <button className="btn btn-secondary text-center px-4" disabled style={{ opacity: 0.8, cursor: 'not-allowed' }}>
                          Deadline Passed
                        </button>
                      ) : (
                        <button 
                          onClick={(e) => handleApplyClick(e, intern)}
                          className="btn btn-apply text-center px-4"
                        >
                          Apply Now
                        </button>
                      )}
                      
                      <button 
                        className={`btn-save ${isSaved ? "saved" : ""}`} 
                        title={isSaved ? "Saved Internship" : "Save Internship"} 
                        onClick={(e) => handleSaveClick(e, intern.id)}
                      >
                        <i className={isSaved ? "bi bi-bookmark-fill" : "bi bi-bookmark"}></i>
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
    </div>
  );
};

export default StudentInternships;
