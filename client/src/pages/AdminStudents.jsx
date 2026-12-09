import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5001/api/admin/students', {
        headers: { 'x-auth-token': token }
      });
      if (res.data.success) {
        setStudents(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load students.');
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
      const res = await axios.put(`http://localhost:5001/api/admin/students/${id}/status`, payload, {
        headers: { 'x-auth-token': token }
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setStudents(students.map(s => s._id === id ? { ...s, status: res.data.status } : s));
        setShowBlockModal(false);
      }
    } catch (error) {
      console.error('Error updating student status:', error);
      toast.error('Failed to update student status.');
    } finally {
      setIsBlocking(false);
    }
  };

  const uniqueDegrees = useMemo(() => {
    const degrees = students.map(s => s.degree).filter(d => d);
    return [...new Set(degrees)].sort();
  }, [students]);

  const [search, setSearch] = useState('');
  const [degreeFilter, setDegreeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('All');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const getInitials = (firstName, lastName) => {
    const f = firstName ? firstName.charAt(0).toUpperCase() : '';
    const l = lastName ? lastName.charAt(0).toUpperCase() : '';
    return `${f}${l}` || 'S';
  };

  const getAvatarUrl = (path) => {
    if (!path) return null;
    return `http://localhost:5001${path.startsWith('/') ? path : '/' + path}`.replace(/\\/g, '/');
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

  // Filter Logic
  let filteredStudents = students.filter(s => {
    const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
    const matchSearch = fullName.includes(search.toLowerCase()) || 
                        s.email.toLowerCase().includes(search.toLowerCase()) ||
                        (s.collegeName && s.collegeName.toLowerCase().includes(search.toLowerCase()));
    
    const matchDegree = degreeFilter === 'All' || s.degree === degreeFilter;
    const matchStatus = statusFilter === 'All' || s.status === statusFilter;

    return matchSearch && matchDegree && matchStatus;
  });

  const getSortDate = (s) => new Date(s.joinedDate || s.createdAt || 0).getTime();

  if (sortBy === 'Newest First') {
    filteredStudents.sort((a, b) => getSortDate(b) - getSortDate(a));
  } else if (sortBy === 'Oldest First') {
    filteredStudents.sort((a, b) => getSortDate(a) - getSortDate(b));
  } else if (sortBy === 'Name A-Z') {
    filteredStudents.sort((a, b) => (a.firstName || '').localeCompare(b.firstName || ''));
  }

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

  return (
    <div className="d-flex flex-column h-100 animate-fade-in pb-5">
      
      {/* Header Section */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
        <div>
          <h2 className="fw-bolder mb-1 mt-4 text-dark">Students Directory</h2>
          <p className="text-secondary mb-0">Manage and monitor all students registered on the platform.</p>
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
                placeholder="Search by name, email, or college..." 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                style={{ fontSize: '0.95rem' }}
              />
            </div>
          </div>


          {/* Degree Filter */}
          <div className="col-6 col-lg-3">
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={degreeFilter}
              onChange={(e) => { setDegreeFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Degrees</option>
              {uniqueDegrees.map((deg, idx) => (
                <option key={idx} value={deg}>{deg}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="col-6 col-lg-3">
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="col-6 col-lg-2">
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ fontSize: '0.9rem' }}
            >
              <option value="All">All (Default)</option>
              <option value="Newest First">Newest First</option>
              <option value="Oldest First">Oldest First</option>
              <option value="Name A-Z">Name A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-4 shadow-sm border border-light overflow-hidden mb-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0" style={{ minWidth: '1000px' }}>
            <thead className="bg-light">
              <tr>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-4 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>STUDENT</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>EDUCATION</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>SKILLS</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>STATUS</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>JOINED</th>
                <th className="text-uppercase text-secondary fw-bold border-bottom px-4 py-3 text-center" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>ACTIONS</th>
              </tr>
            </thead>
            {/* Table Body */}
            <tbody className="border-top-0">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <div className="mt-2 text-secondary">Loading students...</div>
                  </td>
                </tr>
              ) : currentStudents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-secondary">
                    <i className="bi bi-inbox fs-1 d-block mb-3 text-muted"></i>
                    <h6 className="fw-bold mb-1">No Students Found</h6>
                    <p className="mb-0 small">Try adjusting your search or filters.</p>
                  </td>
                </tr>
              ) : currentStudents.map((student) => (
                <tr key={student._id} className="position-relative transition-all hover-bg-light group">
                  {/* Student Info */}
                  <td className="px-4 py-4 border-bottom-light">
                    <div className="d-flex align-items-center gap-3">
                      <div className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm overflow-hidden flex-shrink-0" 
                           style={{ width: '56px', height: '56px', fontSize: '1.25rem', background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)' }}>
                        {student.avatar ? (
                          <>
                            <img 
                              src={getAvatarUrl(student.avatar)} 
                              alt={`${student.firstName}'s Profile`} 
                              className="w-100 h-100 object-fit-cover" 
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                            <div className="w-100 h-100 align-items-center justify-content-center" style={{ display: 'none' }}>
                              {getInitials(student.firstName, student.lastName)}
                            </div>
                          </>
                        ) : (
                          getInitials(student.firstName, student.lastName)
                        )}
                      </div>
                      <div>
                        <h6 className="mb-0 fw-bold text-dark">{student.firstName} {student.lastName}</h6>
                        <span className="text-secondary d-block mt-1" style={{ fontSize: '0.85rem' }}>{student.email}</span>
                      </div>
                    </div>
                  </td>
                  
                  {/* Education */}
                  <td className="px-3 py-4 border-bottom-light">
                    <div className="fw-medium text-dark" style={{ fontSize: '0.95rem' }}>{student.collegeName || 'N/A'}</div>
                    <div className="text-secondary mt-1" style={{ fontSize: '0.85rem' }}>
                      {student.degree} {student.branch ? `- ${student.branch}` : ''}
                    </div>
                  </td>
                  
                  {/* Skills */}
                  <td className="px-3 py-4 border-bottom-light" style={{ maxWidth: '200px' }}>
                    <div className="d-flex flex-wrap gap-1">
                      {student.skills && student.skills.length > 0 ? (
                        student.skills.slice(0, 2).map((skill, idx) => (
                          <span key={idx} className="badge bg-light text-dark border fw-medium rounded-pill px-2 py-1" style={{ fontSize: '0.75rem' }}>
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted" style={{ fontSize: '0.85rem' }}>No skills listed</span>
                      )}
                      {student.skills && student.skills.length > 2 && (
                        <span className="badge bg-light text-secondary border fw-medium rounded-pill px-2 py-1" style={{ fontSize: '0.75rem' }}>
                          +{student.skills.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  
                  {/* Status */}
                  <td className="px-3 py-4 border-bottom-light">
                    {renderStatusBadge(student.status)}
                  </td>
                  
                  {/* Joined Date */}
                  <td className="px-3 py-4 border-bottom-light text-nowrap">
                    <span className="text-secondary fw-medium" style={{ fontSize: '0.85rem' }}>
                      {new Date(student.joinedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </td>
                  
                  {/* Actions */}
                  <td className="px-4 py-4 border-bottom-light text-center">
                    <div className="d-flex align-items-center justify-content-center gap-2">
                      <Link to={`/admin/student-profile/${student._id}`} state={{ backText: 'Back to Students', backLink: '/admin/dashboard?tab=Students' }} className="btn btn-sm btn-primary fw-semibold rounded-pill px-3 py-1 shadow-sm transition-all text-white d-inline-flex align-items-center gap-1">
                        <i className="bi bi-eye"></i> View
                      </Link>
                      <div className="dropdown">
                        <button className="btn btn-sm bg-light text-secondary rounded-circle border-0 shadow-none hover-bg-secondary hover-text-white transition-all d-flex align-items-center justify-content-center" type="button" data-bs-toggle="dropdown" aria-expanded="false" style={{ width: '32px', height: '32px' }}>
                          <i className="bi bi-three-dots-vertical"></i>
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 mt-2 rounded-4 py-2" style={{ fontSize: '0.95rem', minWidth: '200px' }}>
                          <li>
                            <Link to={`/admin/student-profile/${student._id}`} state={{ backText: 'Back to Students', backLink: '/admin/dashboard?tab=Students' }} className="dropdown-item py-2 px-3 d-flex align-items-center gap-3 text-secondary hover-bg-light transition-all">
                              <i className="bi bi-eye fs-5 text-primary"></i> <span className="fw-medium">View Full Profile</span>
                            </Link>
                          </li>
                          <li>
                            <button onClick={() => initiateToggleStatus(student._id, student.status)} className="dropdown-item py-2 px-3 d-flex align-items-center gap-3 text-secondary hover-bg-light transition-all">
                              {student.status === 'Active' ? (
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
        

        
        {/* Pagination Controls */}
        {totalPages > 0 && (
          <div className="bg-white border-top p-3 px-4 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
            <div className="text-secondary fw-medium" style={{ fontSize: '0.9rem' }}>
              Showing <span className="text-dark fw-bold">{indexOfFirstItem + 1}</span> to <span className="text-dark fw-bold">{Math.min(indexOfLastItem, filteredStudents.length)}</span> of <span className="text-dark fw-bold">{filteredStudents.length}</span> students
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
                    <i className="bi bi-person-x-fill fs-2"></i>
                  </div>
                  <h4 className="fw-bold text-dark mb-2">Block Student</h4>
                  <p className="text-secondary mb-4 mx-auto px-2" style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>
                    Please provide a reason for blocking this user. They will see this message upon login.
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

export default AdminStudents;
