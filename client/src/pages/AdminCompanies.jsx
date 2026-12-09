import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const AdminCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  const uniqueIndustries = useMemo(() => {
    const industries = companies.map(c => c.industry).filter(i => i && i !== 'N/A');
    return [...new Set(industries)].sort();
  }, [companies]);

  const uniqueLocations = useMemo(() => {
    const locations = companies.map(c => c.location).filter(l => l && l !== 'N/A');
    return [...new Set(locations)].sort();
  }, [companies]);

  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('All');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');  //always get token from local storage
      const res = await axios.get('http://localhost:5001/api/admin/companies', { 
        headers: { 'x-auth-token': token } 
      });
      if (res.data.success) {
        setCompanies(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
      toast.error('Failed to load companies.');
    } finally {
      setLoading(false);
    }
  };

  const [showBlockModal, setShowBlockModal] = useState(false);
  const [selectedUserForBlock, setSelectedUserForBlock] = useState(null);
  const [blockReasonInput, setBlockReasonInput] = useState('');
  const [blockError, setBlockError] = useState('');
  const [isBlocking, setIsBlocking] = useState(false);

  const initiateToggleStatus = (id, currentStatus) => {
    if (currentStatus === 'Active') {
      setSelectedUserForBlock(id);
      setBlockReasonInput('');
      setBlockError('');
      setShowBlockModal(true);
    } else {
      executeToggleStatus(id, null);
    }
  };

  const executeToggleStatus = async (id, reason) => {
    setIsBlocking(true);
    try {
      const token = localStorage.getItem('token');
      const payload = reason ? { blockReason: reason } : {};
      const res = await axios.put(`http://localhost:5001/api/admin/companies/${id}/status`, payload, { 
        headers: { 'x-auth-token': token } 
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setCompanies(companies.map(c => c._id === id ? { ...c, status: res.data.status } : c));
        setShowBlockModal(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status.');
    } finally {
      setIsBlocking(false);
    }
  };



  const getInitials = (name) => {
    if (!name) return 'C';
    return name.substring(0, 2).toUpperCase();
  };

  const getLogoUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5001${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const renderStatusBadge = (status) => {
    let config = { bg: '#f1f5f9', border: '#e2e8f0', text: '#64748b', dot: '#94a3b8', label: (status || 'UNKNOWN').toUpperCase() };
    
    if (status === 'Active') {
      config = { bg: '#ecfdf5', border: '#a7f3d0', text: '#059669', dot: '#10b981', label: 'ACTIVE' };
    } else if (status === 'Blocked' || status === 'Suspended') {
      config = { bg: '#fef2f2', border: '#fecaca', text: '#dc2626', dot: '#ef4444', label: 'BLOCKED' };
    }

    return (
      <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill transition-all" 
           style={{ backgroundColor: config.bg, border: `1px solid ${config.border}`, color: config.text, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.5px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
        <span className="d-inline-block rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: config.dot, boxShadow: `0 0 6px ${config.dot}` }}></span>
        {config.label}
      </div>
    );
  };

  // Filter and Sort Logic
  let filteredCompanies = companies.filter(c => {
    const matchSearch = c.companyName.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase());
    const matchIndustry = industryFilter === 'All' || c.industry === industryFilter;
    const matchLocation = locationFilter === 'All' || c.location.includes(locationFilter);
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchSearch && matchIndustry && matchLocation && matchStatus;
  });

  const getSortDate = (c) => new Date(c.joinedDate || c.createdAt || 0).getTime();

  if (sortBy === 'Newest') {
    filteredCompanies.sort((a, b) => getSortDate(b) - getSortDate(a));
  } else if (sortBy === 'Oldest') {
    filteredCompanies.sort((a, b) => getSortDate(a) - getSortDate(b));
  }

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCompanies.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCompanies.length / itemsPerPage);

  return (
    <div className="d-flex flex-column h-100 animate-fade-in pb-5">
      {/* Header Section */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
        <div>
          <h2 className="fw-bolder mb-1 mt-4 text-dark">Registered Companies</h2>
          <p className="text-secondary mb-0">Manage and monitor all companies on the platform.</p>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white p-4 rounded-4 shadow-sm border border-light mb-4">
        <div className="d-flex flex-wrap gap-3">
          {/* Search */}
          <div className="flex-grow-1" style={{ minWidth: '200px' }}>
            <div className="input-group bg-light rounded-3 border focus-ring-primary transition-all overflow-hidden">
              <span className="input-group-text bg-transparent border-0 text-muted pe-1 ps-3">
                <i className="bi bi-search"></i>
              </span>
              <input 
                type="text" 
                className="form-control border-0 shadow-none bg-transparent ps-2 py-2" 
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          {/* Industry Filter */}
          <div className="flex-grow-1" style={{ minWidth: '180px' }}>
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
            >
              <option value="All">All Industries</option>
              {uniqueIndustries.map(ind => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>

          {/* Location Filter */}
          <div className="flex-grow-1" style={{ minWidth: '160px' }}>
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            >
              <option value="All">All Locations</option>
              {uniqueLocations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex-grow-1" style={{ minWidth: '140px' }}>
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            > 
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex-grow-1" style={{ minWidth: '140px' }}>
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ minWidth: '120px', fontSize: '0.9rem', boxShadow: 'none', outline: 'none' }}
            >
              <option value="All">All</option>
              <option value="Newest">Newest First</option>
              <option value="Oldest">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Companies Table */}
      <div className="bg-white rounded-4 shadow-sm border border-light overflow-hidden mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="bg-light">
              <tr>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Company</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Industry</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Location</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3 text-center" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Internships</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3 text-center" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Applications</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Status</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Joined</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3 text-center" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Actions</th>
              </tr>
            </thead>
            <tbody className="border-top-0">
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </td>
                </tr>
              ) : currentItems.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-secondary">
                    No companies found matching your criteria.
                  </td>
                </tr>
              ) : currentItems.map(company => (
                <tr key={company._id} className="transition-all hover-bg-light align-middle" style={{ transition: 'background-color 0.2s ease' }}>
                  {/* Company Info */}
                  <td className="px-3 py-4 border-bottom-light">
                    <div className="d-flex align-items-center gap-3">
                      <div className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex justify-content-center align-items-center flex-shrink-0 fw-bold border border-primary border-opacity-10 overflow-hidden" style={{ width: '56px', height: '56px', fontSize: '1.4rem' }}>
                        {company.logo ? (
                          <>
                            <img 
                              src={getLogoUrl(company.logo)} 
                              alt={company.companyName} 
                              className="w-100 h-100 object-fit-cover" 
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }} 
                            />
                            <div className="w-100 h-100 align-items-center justify-content-center" style={{ display: 'none' }}>
                              {getInitials(company.companyName)}
                            </div>
                          </>
                        ) : (
                          getInitials(company.companyName)
                        )}
                      </div>
                      <div>
                        <h6 className="fw-bold text-dark mb-1" style={{ fontSize: '1rem', letterSpacing: '-0.2px' }}>{company.companyName}</h6>
                        <span className="text-secondary" style={{ fontSize: '0.85rem' }}>
                          {company.email}
                        </span>
                      </div>
                    </div>
                  </td>
                  
                  {/* Industry */}
                  <td className="px-3 py-4 border-bottom-light">
                    <span className="text-dark fw-medium" style={{ fontSize: '0.85rem' }}>{company.industry}</span>
                  </td>
                  
                  {/* Location */}
                  <td className="px-3 py-4 border-bottom-light">
                    <span className="text-dark fw-medium" style={{ fontSize: '0.85rem' }}>
                      {company.location}
                    </span>
                  </td>
                  
                  {/* Internships */}
                  <td className="px-3 py-4 border-bottom-light text-center">
                    <span className="text-dark fw-bold" style={{ fontSize: '0.9rem' }}>
                      {company.totalInternships}
                    </span>
                  </td>
                  
                  {/* Applications */}
                  <td className="px-3 py-4 border-bottom-light text-center">
                    <span className="text-dark fw-bold" style={{ fontSize: '0.9rem' }}>
                      {company.totalApplications}
                    </span>
                  </td>
                  
                  {/* Status */}
                  <td className="px-3 py-4 border-bottom-light">
                    {renderStatusBadge(company.status)}
                  </td>
                  
                  {/* Joined Date */}
                  <td className="px-3 py-4 border-bottom-light text-nowrap">
                    <span className="text-secondary fw-medium" style={{ fontSize: '0.85rem' }}>
                      {new Date(company.joinedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </td>
                  
                  {/* Action */}
                  <td className="px-3 py-4 border-bottom-light text-center">
                    <div className="d-flex align-items-center justify-content-center gap-2">
                      <Link 
                        to={`/admin/company-profile/${company._id}`} 
                        state={{ backText: 'Back to Companies', backLink: '/admin/dashboard?tab=Companies' }}
                        className="btn btn-sm btn-primary fw-semibold rounded-pill px-3 py-1 shadow-sm transition-all text-white d-inline-flex align-items-center gap-1"
                      >
                        <i className="bi bi-eye"></i> View
                      </Link>
                      <div className="dropdown">
                        <button className="btn btn-sm bg-light text-secondary rounded-circle border-0 shadow-none hover-bg-secondary hover-text-white transition-all d-flex align-items-center justify-content-center" type="button" data-bs-toggle="dropdown" aria-expanded="false" style={{ width: '32px', height: '32px' }}>
                          <i className="bi bi-three-dots-vertical"></i>
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 mt-2 rounded-4 py-2" style={{ fontSize: '0.95rem', minWidth: '200px' }}>
                          <li>
                            <Link 
                              to={`/admin/company-profile/${company._id}`} 
                              state={{ backText: 'Back to Companies', backLink: '/admin/dashboard?tab=Companies' }}
                              className="dropdown-item py-2 px-3 d-flex align-items-center gap-3 text-secondary hover-bg-light transition-all"
                            >
                              <i className="bi bi-eye fs-5 text-primary"></i> <span className="fw-medium">View Full Profile</span>
                            </Link>
                          </li>
                          <li>
                            <button onClick={() => initiateToggleStatus(company._id, company.status)} className="dropdown-item py-2 px-3 d-flex align-items-center gap-3 text-secondary hover-bg-light transition-all">
                              {company.status === 'Active' ? (
                                <><i className="bi bi-slash-circle fs-5 text-warning"></i> <span className="fw-medium">Block Account</span></>
                              ) : (
                                <><i className="bi bi-play-circle fs-5 text-success"></i> <span className="fw-medium">Activate Account</span></>
                              )}
                            </button>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes pulseActive {
            0% { box-shadow: 0 0 0 0 rgba(25, 135, 84, 0.7); }
            70% { box-shadow: 0 0 0 6px rgba(25, 135, 84, 0); }
            100% { box-shadow: 0 0 0 0 rgba(25, 135, 84, 0); }
          }
          .status-pulse-active {
            animation: pulseActive 2s infinite;
          }

        `}} />
        
        {/* Pagination Header & Controls */}
        {totalPages > 1 && (
          <div className="bg-white border-top p-3 px-4 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
            <div className="text-secondary fw-medium" style={{ fontSize: '0.9rem' }}>
              Showing <span className="text-dark fw-bold">{indexOfFirstItem + 1}</span> to <span className="text-dark fw-bold">{Math.min(indexOfLastItem, companies.length)}</span> of <span className="text-dark fw-bold">{companies.length}</span> companies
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
      {/* Block Reason Modal */}
      {showBlockModal && createPortal(
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 9998, position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}></div>
          <div className="modal fade show d-flex align-items-center justify-content-center" tabIndex="-1" style={{ zIndex: 9999, position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh' }} role="dialog">
            <div className="modal-dialog m-0" style={{ maxWidth: '500px', width: '100%' }}>
              <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                <div className="modal-header border-bottom-0 pb-0 d-flex justify-content-end">
                  <button type="button" className="btn-close" onClick={() => setShowBlockModal(false)}></button>
                </div>
                <div className="modal-body px-4 pt-1 pb-4 text-center">
                  <div className="mx-auto mb-3 d-flex align-items-center justify-content-center bg-danger bg-opacity-10 text-danger rounded-circle" style={{ width: '64px', height: '64px' }}>
                    <i className="bi bi-slash-circle-fill fs-2"></i>
                  </div>
                  <h4 className="fw-bold text-dark mb-2">Block Company</h4>
                  <p className="text-secondary mb-4 mx-auto px-2" style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>
                    Please provide a reason for blocking this company. They will see this message upon login.
                  </p>
                  
                  <div className="text-start mb-4">
                    <label className="form-label fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>Reason <span className="text-danger">*</span></label>
                    <textarea 
                      className={`form-control bg-light shadow-none rounded-3 p-3 ${blockError ? 'border border-danger' : 'border-0'}`}
                      rows="3" 
                      placeholder="e.g., Violation of platform terms..."
                      value={blockReasonInput}
                      onChange={(e) => { setBlockReasonInput(e.target.value); setBlockError(''); }}
                      style={{ resize: 'none', transition: 'all 0.2s' }}
                      onFocus={(e) => !blockError && e.target.classList.add('border', 'border-primary')}
                      onBlur={(e) => e.target.classList.remove('border', 'border-primary')}
                    ></textarea>
                    {blockError && (
                      <div className="text-danger mt-2 d-flex align-items-center" style={{ fontSize: '0.85rem' }}>
                        <i className="bi bi-exclamation-circle-fill me-2"></i>
                        {blockError}
                      </div>
                    )}
                  </div>
                  
                  <div className="d-flex gap-3 mt-4">
                    <button type="button" className="btn btn-light rounded-pill fw-medium flex-grow-1 py-2" onClick={() => setShowBlockModal(false)}>Cancel</button>
                    <button 
                      type="button" 
                      className="btn btn-danger rounded-pill fw-medium flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-2" 
                      onClick={() => {
                        if (!blockReasonInput.trim()) {
                          setBlockError('Please provide a reason for blocking.');
                        } else {
                          executeToggleStatus(selectedUserForBlock, blockReasonInput);
                        }
                      }}
                      disabled={isBlocking}
                    >
                      {isBlocking ? (
                        <><span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Blocking...</>
                      ) : (
                        <>Block Account</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>,
        document.body
      )}
    </div>
  );
};

export default AdminCompanies;
