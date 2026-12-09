import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const AdminInternships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5001/api/admin/internships', {
        headers: { 'x-auth-token': token }
      });
      if (res.data.success) {
        setInternships(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching internships:', error);
      toast.error('Failed to load internships.');
    } finally {
      setLoading(false);
    }
  };

  const uniqueCategories = useMemo(() => {
    const categories = internships.map(i => i.category).filter(c => c);
    return [...new Set(categories)].sort();
  }, [internships]);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [workModeFilter, setWorkModeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('All');

  const uniqueWorkModes = useMemo(() => {
    const modes = internships.map(i => i.workType).filter(m => m);
    return [...new Set(modes)].sort();
  }, [internships]);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const getInitials = (name) => {
    if (!name) return 'C';
    return name.substring(0, 2).toUpperCase();
  };

  const renderStatusBadge = (status) => {
    let config = { bg: '#f1f5f9', border: '#e2e8f0', text: '#64748b', dot: '#94a3b8', label: (status || 'UNKNOWN').toUpperCase() };
    
    if (status === 'Posted' || status === 'Active') {
      config = { bg: '#ecfdf5', border: '#a7f3d0', text: '#059669', dot: '#10b981', label: 'POSTED' };
    } else if (status === 'Full') {
      config = { bg: '#fffbeb', border: '#fde68a', text: '#d97706', dot: '#f59e0b', label: 'FULL' };
    } else if (status === 'Closed') {
      config = { bg: '#fef2f2', border: '#fecaca', text: '#dc2626', dot: '#ef4444', label: 'CLOSED' };
    } else if (status === 'Expired') {
      config = { bg: '#f8fafc', border: '#cbd5e1', text: '#475569', dot: '#64748b', label: 'EXPIRED' };
    } else if (status === 'Completed') {
      config = { bg: '#eff6ff', border: '#bfdbfe', text: '#2563eb', dot: '#3b82f6', label: 'COMPLETED' };
    }

    return (
      <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill transition-all" 
           style={{ backgroundColor: config.bg, border: `1px solid ${config.border}`, color: config.text, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.5px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
        <span className="d-inline-block rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: config.dot, boxShadow: `0 0 6px ${config.dot}` }}></span>
        {config.label}
      </div>
    );
  };

  // Filter Logic
  let filteredInternships = internships.filter(i => {
    const matchSearch = i.title.toLowerCase().includes(search.toLowerCase()) || 
                        i.companyName.toLowerCase().includes(search.toLowerCase());
    
    const matchCategory = categoryFilter === 'All' || i.category === categoryFilter;
    const matchStatus = statusFilter === 'All' || i.status === statusFilter;
    const matchWorkMode = workModeFilter === 'All' || i.workType === workModeFilter;

    return matchSearch && matchCategory && matchStatus && matchWorkMode;
  });

  const getSortDate = (i) => new Date(i.postedDate || i.createdAt || 0).getTime();

  if (sortBy === 'Newest First') {
    filteredInternships.sort((a, b) => getSortDate(b) - getSortDate(a));
  } else if (sortBy === 'Oldest First') {
    filteredInternships.sort((a, b) => getSortDate(a) - getSortDate(b));
  }

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentInternships = filteredInternships.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredInternships.length / itemsPerPage);

  return (
    <div className="d-flex flex-column h-100 animate-fade-in pb-5">
      
      {/* Header Section */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
        <div>
          <h2 className="fw-bolder mb-1 mt-4 text-dark">Internships Directory</h2>
          <p className="text-secondary mb-0">Manage and monitor all internships posted on the platform.</p>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white p-4 rounded-4 shadow-sm border border-light mb-4">
        <div className="row g-3">
          {/* Search */}
          <div className="col-12 col-lg-4">
            <div className="input-group bg-light rounded-3 border focus-ring-primary transition-all overflow-hidden">
              <span className="input-group-text bg-transparent border-0 text-muted pe-1 ps-3">
                <i className="bi bi-search"></i>
              </span>
              <input 
                type="text" 
                className="form-control border-0 shadow-none bg-transparent ps-2 py-2" 
                placeholder="Search by title or company..." 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                style={{ fontSize: '0.95rem' }}
              />
            </div>
          </div>
          
          {/* Category Filter */}
          <div className="col-6 col-lg-2">
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
              style={{ fontSize: '0.9rem' }}
            >
              <option value="All">All Categories</option>
              {uniqueCategories.map((cat, idx) => (
                <option key={idx} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Work Mode Filter */}
          <div className="col-6 col-lg-2">
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={workModeFilter}
              onChange={(e) => { setWorkModeFilter(e.target.value); setCurrentPage(1); }}
              style={{ fontSize: '0.9rem' }}
            >
              <option value="All">All Work Modes</option>
              {uniqueWorkModes.map((mode, idx) => (
                <option key={idx} value={mode}>{mode}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="col-6 col-lg-2">
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              style={{ fontSize: '0.9rem' }}
            >
              <option value="All">All Status</option>
              <option value="Posted">Posted</option>
              <option value="Full">Full</option>
              <option value="Expired">Expired</option>
              <option value="Closed">Closed</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Sort By Filter */}
          <div className="col-6 col-lg-2">
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
              style={{ fontSize: '0.9rem' }}
            >
              <option value="All">All (Default)</option>
              <option value="Newest First">Newest First</option>
              <option value="Oldest First">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-4 shadow-sm border border-light overflow-hidden mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0" style={{ minWidth: '1100px' }}>
            <thead className="bg-light">
              <tr>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-4 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>INTERNSHIP</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>COMPANY</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>APPLICANTS</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>STATUS</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>POSTED</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-4 py-3 text-center" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>ACTIONS</th>
              </tr>
            </thead>
            {/* Table Body */}
            <tbody className="border-top-0">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <div className="mt-2 text-secondary">Loading internships...</div>
                  </td>
                </tr>
              ) : currentInternships.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-secondary">
                    <i className="bi bi-inbox fs-1 d-block mb-3 text-muted"></i>
                    <h6 className="fw-bold mb-1">No Internships Found</h6>
                    <p className="mb-0 small">Try adjusting your search or filters.</p>
                  </td>
                </tr>
              ) : currentInternships.map((internship) => (
                <tr key={internship._id} className="position-relative transition-all hover-bg-light group">
                  {/* Internship Info */}
                  <td className="px-4 py-4 border-bottom-light">
                    <div>
                      <h6 className="mb-1 fw-bold text-dark">{internship.title}</h6>
                      <div className="d-flex align-items-center gap-2 text-secondary" style={{ fontSize: '0.85rem' }}>
                        <span><i className="bi bi-briefcase me-1"></i>{internship.internshipType}</span>
                        <span>&bull;</span>
                        <span><i className="bi bi-laptop me-1"></i>{internship.workType}</span>
                      </div>
                    </div>
                  </td>
                  
                  {/* Company Info */}
                  <td className="px-3 py-4 border-bottom-light">
                    <div>
                      <div className="fw-bold text-dark" style={{ fontSize: '0.95rem' }}>{internship.companyName}</div>
                      <div className="text-secondary mt-1 text-truncate" style={{ fontSize: '0.85rem', maxWidth: '150px' }}>
                        <i className="bi bi-geo-alt me-1"></i>{internship.location}
                      </div>
                    </div>
                  </td>
                  
                  {/* Applicants */}
                  <td className="px-3 py-4 border-bottom-light">
                    <div className="d-inline-flex align-items-center gap-2 px-3 py-1 bg-light border rounded-pill">
                      <i className="bi bi-people-fill text-primary"></i>
                      <span className="fw-bold text-dark">{internship.applicantsCount}</span>
                    </div>
                  </td>
                  
                  {/* Status */}
                  <td className="px-3 py-4 border-bottom-light">
                    {renderStatusBadge(internship.status)}
                  </td>
                  
                  {/* Posted Date */}
                  <td className="px-3 py-4 border-bottom-light text-nowrap">
                    <span className="text-secondary fw-medium" style={{ fontSize: '0.85rem' }}>
                      {new Date(internship.postedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </td>
                  
                  {/* Actions */}
                  <td className="px-4 py-4 border-bottom-light text-center">
                    <div className="d-flex align-items-center justify-content-center gap-2">
                      <Link 
                        to={`/admin/internships/${internship._id}`} 
                        state={{ backText: 'Back to Internships', backLink: '/admin/dashboard?tab=Internships' }}
                        className="btn btn-sm btn-primary fw-semibold rounded-pill px-3 py-1 shadow-sm transition-all text-white d-inline-flex align-items-center gap-1"
                      >
                        <i className="bi bi-eye"></i> View
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        

        
        {/* CSS Overrides */}
        <style dangerouslySetInnerHTML={{__html: `
          .dropdown-item.text-danger:hover, .dropdown-item.text-danger:active {
            background-color: #f8d7da !important;
            color: #dc3545 !important;
          }
          .dropdown-item.text-secondary:hover, .dropdown-item.text-secondary:active {
            background-color: #f8f9fa !important;
            color: #6c757d !important;
          }
        `}} />
        {/* Pagination Controls */}
        {totalPages > 0 && (
          <div className="bg-white border-top p-3 px-4 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
            <div className="text-secondary fw-medium" style={{ fontSize: '0.9rem' }}>
              Showing <span className="text-dark fw-bold">{indexOfFirstItem + 1}</span> to <span className="text-dark fw-bold">{Math.min(indexOfLastItem, filteredInternships.length)}</span> of <span className="text-dark fw-bold">{filteredInternships.length}</span> internships
            </div>
            <div className="d-flex gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="btn btn-light rounded-3 px-3 py-2 fw-medium border shadow-sm hover-bg-light transition-all disabled-opacity"
              >
                Previous
              </button>
              <div className="d-flex gap-1 d-none d-md-flex">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`btn rounded-3 ${currentPage === i + 1 ? 'btn-primary shadow-sm' : 'btn-light border text-secondary hover-bg-light'} transition-all fw-medium`}
                    style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="btn btn-light rounded-3 px-3 py-2 fw-medium border shadow-sm hover-bg-light transition-all disabled-opacity"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminInternships;
