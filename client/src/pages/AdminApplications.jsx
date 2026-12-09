import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const AdminApplications = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    all: 0,
    applied: 0,
    underReview: 0,
    shortlisted: 0,
    interview: 0,
    accepted: 0,
    rejected: 0,
    withdrawn: 0
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [companyFilter, setCompanyFilter] = useState('All');
  const [sortBy, setSortBy] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Status Change Modal State
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [appToDelete, setAppToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch applications from backend
  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5001/api/admin/applications?limit=all', {
        headers: { 'x-auth-token': token }
      });
      if (res.data.success) {
        setApplications(res.data.data || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to load applications from server.');
    } finally {
      setLoading(false);
    }
  };

  const uniqueStatuses = useMemo(() => {
    const statuses = applications.map(a => a.status).filter(Boolean);
    const unique = [...new Set(statuses)];
    const statusOrder = ['Applied', 'Under Review', 'Interview', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn', 'Completed'];
    return unique.sort((a, b) => {
      const indexA = statusOrder.indexOf(a);
      const indexB = statusOrder.indexOf(b);
      return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
    });
  }, [applications]);

  const uniqueCompanies = useMemo(() => {
    const companies = applications.map(a => a.internship?.companyName || a.company?.companyName).filter(Boolean);
    return [...new Set(companies)].sort();
  }, [applications]);

  const getInitials = (firstName, lastName) => {
    const f = firstName ? firstName.charAt(0).toUpperCase() : '';
    const l = lastName ? lastName.charAt(0).toUpperCase() : '';
    return `${f}${l}` || 'S';
  };

  const renderStatusBadge = (status) => {
    let config = { bg: '#f1f5f9', border: '#e2e8f0', text: '#64748b', dot: '#94a3b8', label: (status || 'UNKNOWN').toUpperCase() };
    
    if (status === 'Applied' || status === 'New') {
      config = { bg: '#eff6ff', border: '#bfdbfe', text: '#2563eb', dot: '#3b82f6', label: 'APPLIED' };
    } else if (status === 'Under Review') {
      config = { bg: '#fffbeb', border: '#fde68a', text: '#d97706', dot: '#f59e0b', label: 'UNDER REVIEW' };
    } else if (status === 'Shortlisted') {
      config = { bg: '#e0e7ff', border: '#c7d2fe', text: '#4f46e5', dot: '#6366f1', label: 'SHORTLISTED' };
    } else if (['Accepted', 'Task Assigned', 'Task Submitted', 'Confirmed Joining', 'Internship In Progress', 'Completed'].includes(status)) {
      config = { bg: '#ecfdf5', border: '#a7f3d0', text: '#059669', dot: '#10b981', label: status.toUpperCase() };
    } else if (status === 'Rejected' || status === 'Withdrawn' || status === 'Closed') {
      config = { bg: '#fef2f2', border: '#fecaca', text: '#dc2626', dot: '#ef4444', label: status.toUpperCase() };
    }

    return (
      <div 
        className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill transition-all" 
        style={{ 
          backgroundColor: config.bg, 
          border: `1px solid ${config.border}`, 
          color: config.text, 
          fontSize: '0.75rem', 
          fontWeight: 700, 
          letterSpacing: '0.5px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.02)' 
        }}
      >
        <span className="d-inline-block rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: config.dot, boxShadow: `0 0 6px ${config.dot}` }}></span>
        {config.label}
      </div>
    );
  };

  // Status Change Handler
  const openStatusModal = (e, app) => {
    e.stopPropagation();
    setSelectedApp(app);
    setNewStatus(app.status || 'Applied');
    setAdminNotes(app.notes || '');
    setShowStatusModal(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedApp || !newStatus) return;
    try {
      setIsUpdatingStatus(true);
      const token = localStorage.getItem('token');
      const res = await axios.put(
        `http://localhost:5001/api/admin/applications/${selectedApp._id}/status`,
        { status: newStatus, adminNotes },
        { headers: { 'x-auth-token': token } }
      );
      if (res.data.success) {
        toast.success(`Application status updated to "${newStatus}"`);
        setApplications(prev => prev.map(a => a._id === selectedApp._id ? { ...a, status: newStatus, notes: adminNotes } : a));
        setShowStatusModal(false);
      }
    } catch (err) {
      console.error('Failed to update application status:', err);
      toast.error(err.response?.data?.message || 'Failed to update application status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Delete Handler
  const openDeleteModal = (e, app) => {
    e.stopPropagation();
    setAppToDelete(app);
    setShowDeleteModal(true);
  };

  const handleDeleteApplication = async () => {
    if (!appToDelete) return;
    try {
      setIsDeleting(true);
      const token = localStorage.getItem('token');
      const res = await axios.delete(
        `http://localhost:5001/api/admin/applications/${appToDelete._id}`,
        { headers: { 'x-auth-token': token } }
      );
      if (res.data.success) {
        toast.success('Application deleted successfully');
        setApplications(prev => prev.filter(a => a._id !== appToDelete._id));
        setShowDeleteModal(false);
      }
    } catch (err) {
      console.error('Failed to delete application:', err);
      toast.error(err.response?.data?.message || 'Failed to delete application');
    } finally {
      setIsDeleting(false);
    }
  };

  // Export CSV Handler
  const handleExportCSV = () => {
    if (applications.length === 0) {
      toast.info('No applications available to export.');
      return;
    }

    const headers = ['Applicant Name', 'Email', 'College', 'Internship Role', 'Company Name', 'Applied Date', 'Status'];
    const rows = applications.map(app => [
      `"${app.student?.fullName || `${app.student?.firstName || ''} ${app.student?.lastName || ''}`.trim()}"`,
      `"${app.student?.email || ''}"`,
      `"${app.student?.collegeName || ''}"`,
      `"${app.internship?.title || ''}"`,
      `"${app.internship?.companyName || app.company?.companyName || ''}"`,
      `"${app.createdAt ? new Date(app.createdAt).toISOString().split('T')[0] : ''}"`,
      `"${app.status || 'Applied'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `InternHub_Applications_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Applications exported successfully.');
  };

  // Filter Logic
  let filteredApplications = applications.filter(a => {
    const studentName = `${a.student?.firstName || ''} ${a.student?.lastName || ''}`.toLowerCase();
    const studentEmail = (a.student?.email || '').toLowerCase();
    const companyName = (a.internship?.companyName || a.company?.companyName || '').toLowerCase();
    const internshipTitle = (a.internship?.title || '').toLowerCase();
    
    const searchLower = search.toLowerCase().trim();
    const matchSearch = !searchLower || 
                        studentName.includes(searchLower) || 
                        studentEmail.includes(searchLower) ||
                        companyName.includes(searchLower) || 
                        internshipTitle.includes(searchLower);
    
    const matchStatus = statusFilter === 'All' || a.status === statusFilter;
    const matchCompany = companyFilter === 'All' || 
                         (a.internship?.companyName === companyFilter || a.company?.companyName === companyFilter);

    return matchSearch && matchStatus && matchCompany;
  });

  const getSortDate = (app) => new Date(app.appliedAt || app.createdAt || 0).getTime();

  if (sortBy === 'Newest First') {
    filteredApplications.sort((a, b) => getSortDate(b) - getSortDate(a));
  } else if (sortBy === 'Oldest First') {
    filteredApplications.sort((a, b) => getSortDate(a) - getSortDate(b));
  }

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentApplications = filteredApplications.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage);

  return (
    <div className="d-flex flex-column h-100 animate-fade-in pb-5">
      
      {/* Header Section */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
        <div>
          <h2 className="fw-bolder mb-1 mt-4 text-dark">Applications Overview</h2>
          <p className="text-secondary mb-0">Monitor, filter, and manage all student applications across all companies.</p>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white p-4 rounded-4 shadow-sm border border-light mb-4">
        <div className="row g-3">
          <div className="col-12 col-lg-5">
            <div className="input-group bg-light rounded-3 border focus-ring-primary transition-all overflow-hidden">
              <span className="input-group-text bg-transparent border-0 text-muted pe-1 ps-3">
                <i className="bi bi-search"></i>
              </span>
              <input 
                type="text" 
                className="form-control border-0 shadow-none bg-transparent ps-2 py-2" 
                placeholder="Search by student, email, company, or role..." 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                style={{ fontSize: '0.95rem' }}
              />
            </div>
          </div>
          <div className="col-6 col-lg-2">
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Status ({applications.length})</option>
              {['Applied', 'Under Review', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn', 'Completed', 'Closed'].map(status => (
                <option key={status} value={status}>
                  {status} ({applications.filter(a => a.status === status).length})
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-lg-2">
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={companyFilter}
              onChange={(e) => { setCompanyFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Companies</option>
              {uniqueCompanies.map(company => (
                <option key={company} value={company}>{company}</option>
              ))}
            </select>
          </div>
          <div className="col-6 col-lg-3">
            <select 
              className="form-select bg-light text-secondary border rounded-3 py-2 cursor-pointer transition-all shadow-none w-100"
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Applications</option>
              <option value="Newest First">Newest First</option>
              <option value="Oldest First">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-4 shadow-sm border border-light overflow-hidden mb-4">
        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-secondary fw-medium">Loading applications from server...</p>
          </div>
        ) : filteredApplications.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0" style={{ minWidth: '1000px' }}>
              <thead className="bg-light">
                <tr>
                  <th className="text-uppercase text-secondary fw-bold border-bottom px-4 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>APPLICANT</th>
                  <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>INTERNSHIP & COMPANY</th>
                  <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>APPLIED DATE</th>
                  <th className="text-uppercase text-secondary fw-bold border-bottom px-3 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>STATUS</th>
                  <th className="text-uppercase text-secondary fw-bold border-bottom px-4 py-3 text-center" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody className="border-top-0">
                {currentApplications.map((app) => {
                  const studentName = app.student?.fullName || `${app.student?.firstName || ''} ${app.student?.lastName || ''}`.trim() || 'Unknown Student';
                  const companyName = app.internship?.companyName || app.company?.companyName || 'Unknown Company';
                  
                  return (
                    <tr 
                      key={app._id} 
                      onClick={() => navigate(`/admin/applications/${app._id}`)}
                      className="transition-all hover-bg-light cursor-pointer group"
                    >
                      <td className="px-4 py-4 border-bottom-light">
                        <div className="d-flex align-items-center gap-3">
                          <div className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm overflow-hidden flex-shrink-0" 
                               style={{ width: '56px', height: '56px', fontSize: '1.25rem', background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)' }}>
                            {app.student?.avatar ? (
                              <img 
                                src={`http://localhost:5001${app.student.avatar.startsWith('/') ? app.student.avatar : '/' + app.student.avatar}`.replace(/\\/g, '/')} 
                                alt={studentName} 
                                className="w-100 h-100 object-fit-cover"
                                onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                              />
                            ) : null}
                            <div className="w-100 h-100 align-items-center justify-content-center" style={{ display: app.student?.avatar ? 'none' : 'flex' }}>
                              {getInitials(app.student?.firstName, app.student?.lastName)}
                            </div>
                          </div>
                          <div>
                            <h6 className="mb-0 fw-bold text-dark">{studentName}</h6>
                            <span className="text-secondary d-block mt-1" style={{ fontSize: '0.85rem' }}>{app.student?.email || 'No email'}</span>
                            {app.student?.collegeName && (
                              <span className="text-secondary d-block mt-1 fw-medium" style={{ fontSize: '0.85rem' }}>{app.student.collegeName}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4 border-bottom-light">
                        <div className="fw-medium text-dark" style={{ fontSize: '0.95rem' }}>{app.internship?.title || 'Unknown Role'}</div>
                        <div className="text-secondary mt-1" style={{ fontSize: '0.85rem' }}>
                          <i className="bi bi-building"></i> {companyName}
                        </div>
                      </td>
                      <td className="px-3 py-4 border-bottom-light text-nowrap">
                        <span className="text-secondary fw-medium" style={{ fontSize: '0.85rem' }}>
                          {app.createdAt ? new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(app.createdAt)) : 'N/A'}
                        </span>
                      </td>
                      <td className="px-3 py-4 border-bottom-light">
                        {renderStatusBadge(app.status)}
                      </td>
                      <td className="px-4 py-4 border-bottom-light text-center">
                        <div className="d-flex align-items-center justify-content-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <button 
                            onClick={() => navigate(`/admin/applications/${app._id}`, { state: { backText: 'Back to Applications', backLink: '/admin/dashboard?tab=Applications' } })}
                            className="btn btn-sm btn-primary fw-semibold rounded-pill px-3 py-1 shadow-sm transition-all text-white d-inline-flex align-items-center gap-1"
                          >
                            <i className="bi bi-eye"></i> View
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="d-flex flex-column align-items-center justify-content-center flex-grow-1 py-5 text-center px-3">
            <div className="bg-light rounded-circle d-flex align-items-center justify-content-center mb-4" style={{ width: '80px', height: '80px' }}>
              <i className="bi bi-inbox fs-1 text-secondary opacity-50"></i>
            </div>
            <h4 className="fw-bold text-dark mb-2">No applications found</h4>
            <p className="text-secondary mb-0 max-w-md">We couldn't find any applications matching your current criteria.</p>
            {(search || statusFilter !== 'All' || companyFilter !== 'All') && (
              <button 
                onClick={() => { setSearch(''); setStatusFilter('All'); setCompanyFilter('All'); }}
                className="btn btn-primary rounded-pill px-4 py-2 mt-4 fw-medium shadow-sm"
              >
                Clear All Filters
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white border-top p-3 px-4 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
            <div className="text-secondary fw-medium" style={{ fontSize: '0.9rem' }}>
              Showing <span className="text-dark fw-bold">{indexOfFirstItem + 1}</span> to <span className="text-dark fw-bold">{Math.min(indexOfLastItem, filteredApplications.length)}</span> of <span className="text-dark fw-bold">{filteredApplications.length}</span> applications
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

      {/* Status Change Modal */}
      {showStatusModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow">
              <div className="modal-header border-bottom px-4 py-3 bg-light">
                <h5 className="modal-title fw-bold text-dark">
                  <i className="bi bi-pencil-square text-primary me-2"></i>
                  Update Application Status
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowStatusModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                <p className="text-secondary small mb-3">
                  Change status for applicant <strong>{selectedApp?.student?.fullName || `${selectedApp?.student?.firstName || ''} ${selectedApp?.student?.lastName || ''}`}</strong> for role <strong>{selectedApp?.internship?.title}</strong>.
                </p>
                <div className="mb-3">
                  <label className="form-label fw-semibold text-dark small">New Status</label>
                  <select 
                    className="form-select rounded-3 py-2"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    <option value="Applied">Applied</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Interview">Interview</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Withdrawn">Withdrawn</option>
                    <option value="Task Assigned">Task Assigned</option>
                    <option value="Internship In Progress">Internship In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold text-dark small">Admin Remarks / Notes (Optional)</label>
                  <textarea 
                    className="form-control rounded-3"
                    rows="3"
                    placeholder="Enter any internal notes or review comments..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer border-top px-4 py-3 bg-light">
                <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowStatusModal(false)} disabled={isUpdatingStatus}>
                  Cancel
                </button>
                <button type="button" className="btn btn-primary rounded-pill px-4" onClick={handleUpdateStatus} disabled={isUpdatingStatus}>
                  {isUpdatingStatus ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow">
              <div className="modal-header border-bottom px-4 py-3 bg-danger bg-opacity-10">
                <h5 className="modal-title fw-bold text-danger">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  Delete Application
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowDeleteModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                <p className="text-dark mb-2">Are you sure you want to delete this application?</p>
                <p className="text-secondary small mb-0">
                  This will permanently delete the application for <strong>{appToDelete?.student?.fullName || `${appToDelete?.student?.firstName || ''} ${appToDelete?.student?.lastName || ''}`}</strong> and cleanup any associated tasks and joining records.
                </p>
              </div>
              <div className="modal-footer border-top px-4 py-3 bg-light">
                <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowDeleteModal(false)} disabled={isDeleting}>
                  Cancel
                </button>
                <button type="button" className="btn btn-danger rounded-pill px-4" onClick={handleDeleteApplication} disabled={isDeleting}>
                  {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminApplications;
