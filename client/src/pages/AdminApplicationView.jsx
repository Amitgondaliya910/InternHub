import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../styles/admin.css';

const AdminApplicationView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Status changer state
  const [status, setStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete state
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  const fetchApplicationDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5001/api/admin/applications/${id}`, {
        headers: { 'x-auth-token': token }
      });
      if (res.data.success) {
        setApp(res.data.data);
        setStatus(res.data.data.status || 'Applied');
        setAdminNotes(res.data.data.notes || '');
      }
    } catch (error) {
      console.error("Failed to fetch application details", error);
      toast.error('Failed to load application details');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatusVal) => {
    try {
      setIsUpdating(true);
      const token = localStorage.getItem('token');
      const res = await axios.put(
        `http://localhost:5001/api/admin/applications/${id}/status`,
        { status: newStatusVal || status, adminNotes },
        { headers: { 'x-auth-token': token } }
      );
      if (res.data.success) {
        toast.success(`Application status updated to "${newStatusVal || status}"`);
        setApp(prev => ({ ...prev, status: newStatusVal || status, notes: adminNotes }));
        if (newStatusVal) setStatus(newStatusVal);
      }
    } catch (err) {
      console.error('Error updating status:', err);
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteApplication = async () => {
    try {
      setIsDeleting(true);
      const token = localStorage.getItem('token');
      const res = await axios.delete(
        `http://localhost:5001/api/admin/applications/${id}`,
        { headers: { 'x-auth-token': token } }
      );
      if (res.data.success) {
        toast.success('Application deleted successfully');
        navigate('/admin/dashboard?tab=Applications');
      }
    } catch (err) {
      console.error('Error deleting application:', err);
      toast.error(err.response?.data?.message || 'Failed to delete application');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container-fluid p-4 d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="container-fluid p-5 text-center">
        <h3 className="text-muted fw-bold">Application Not Found</h3>
        <button onClick={() => navigate('/admin/dashboard?tab=Applications')} className="btn btn-outline-secondary mt-3 rounded-pill px-4">
          <i className="bi bi-arrow-left me-2"></i> Go to Applications
        </button>
      </div>
    );
  }

  const { student, internship, studentProfile, companyProfile, tasks, joining, timeline } = app;
  const companyUser = internship?.company;

  const getStatusBadgeConfig = (st) => {
    let config = { bg: '#f1f5f9', border: '#e2e8f0', text: '#64748b', dot: '#94a3b8' };
    if (st === 'Applied' || st === 'New') {
      config = { bg: '#eff6ff', border: '#bfdbfe', text: '#2563eb', dot: '#3b82f6' };
    } else if (st === 'Under Review') {
      config = { bg: '#fffbeb', border: '#fde68a', text: '#d97706', dot: '#f59e0b' };
    } else if (st === 'Interview') {
      config = { bg: '#f3e8ff', border: '#e9d5ff', text: '#9333ea', dot: '#a855f7' };
    } else if (st === 'Shortlisted') {
      config = { bg: '#e0e7ff', border: '#c7d2fe', text: '#4f46e5', dot: '#6366f1' };
    } else if (['Accepted', 'Task Assigned', 'Confirmed Joining', 'Internship In Progress', 'Completed'].includes(st)) {
      config = { bg: '#ecfdf5', border: '#a7f3d0', text: '#059669', dot: '#10b981' };
    } else if (st === 'Rejected' || st === 'Withdrawn') {
      config = { bg: '#fef2f2', border: '#fecaca', text: '#dc2626', dot: '#ef4444' };
    }
    return config;
  };

  const statusConfig = getStatusBadgeConfig(app.status);
  const studentFullName = (studentProfile?.firstName || studentProfile?.lastName) 
    ? `${studentProfile.firstName || ''} ${studentProfile.lastName || ''}`.trim() 
    : 'Unknown Candidate';

  return (
    <div className="container-fluid p-4 p-md-5 bg-light flex-grow-1" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="mx-auto" style={{ maxWidth: '1000px' }}>
        
        {/* Top Header / Back navigation */}
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-4 gap-3">
          <button 
            onClick={() => {
              if (location.state?.backLink) {
                navigate(location.state.backLink);
              } else {
                navigate(-1);
              }
            }} 
            className="btn btn-link text-decoration-none text-muted p-0 hover-text-primary d-inline-flex align-items-center fw-medium transition-all"
            style={{ width: 'fit-content' }}
          >
            <i className="bi bi-arrow-left me-2"></i> {location.state?.backText || 'Back'}
          </button>

        </div>

        {/* Main Application Banner Card */}
        <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden mb-4">
          <div className="p-4 p-md-5 border-bottom bg-white">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-start gap-4">
              
              {/* Applicant Summary */}
              <div className="d-flex align-items-center gap-4">
                {studentProfile?.profilePhoto ? (
                  <img 
                    src={`http://localhost:5001${studentProfile.profilePhoto.startsWith('/') ? studentProfile.profilePhoto : '/' + studentProfile.profilePhoto}`.replace(/\\/g, '/')} 
                    alt={studentFullName} 
                    className="rounded-circle object-fit-cover shadow-sm border"
                    style={{ width: '80px', height: '80px' }}
                  />
                ) : (
                  <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold fs-2 shadow-sm" style={{ width: '80px', height: '80px' }}>
                    {studentProfile?.firstName?.charAt(0) || 'S'}
                  </div>
                )}
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                    <h2 className="fw-bolder mb-0 text-dark">{studentFullName}</h2>
                    <div 
                      className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill" 
                      style={{ 
                        backgroundColor: statusConfig.bg, 
                        border: `1px solid ${statusConfig.border}`, 
                        color: statusConfig.text, 
                        fontSize: '0.75rem', 
                        fontWeight: 700, 
                        letterSpacing: '0.5px' 
                      }}
                    >
                      <span className="d-inline-block rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: statusConfig.dot }}></span>
                      {(app.status || 'APPLIED').toUpperCase()}
                    </div>
                  </div>
                  <p className="text-muted mb-2 fs-5">
                    Applied for <strong className="text-dark">{internship?.title || 'Internship'}</strong> at <strong className="text-dark">{companyProfile?.companyName || 'Company'}</strong>
                  </p>
                  <div className="d-flex flex-wrap gap-3 text-secondary" style={{ fontSize: '0.95rem' }}>
                    <span><i className="bi bi-envelope me-1"></i> {student?.email}</span>
                    {studentProfile?.mobile && <span><i className="bi bi-telephone me-1"></i> {studentProfile.mobile}</span>}
                  </div>
                </div>
              </div>



            </div>
          </div>


        </div>

        {/* Detailed Sections Grid */}
        <div className="row g-4">
          
          {/* Left Column: Applicant & Internship Details */}
          <div className="col-12 col-lg-7">
            
            {/* Applicant Information Card */}
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
              <h5 className="fw-bold text-dark mb-3 d-flex align-items-center">
                <i className="bi bi-person-badge text-primary me-2"></i>
                Applicant Background
              </h5>
              <div className="row g-4">
                <div className="col-sm-6">
                  <span className="text-secondary small fw-medium d-block mb-1">Education / Degree</span>
                  <span className="fw-semibold text-dark fs-6">{studentProfile?.degree || 'N/A'} {studentProfile?.branch ? <span className="text-muted fw-normal fs-6">({studentProfile.branch})</span> : ''}</span>
                </div>
                <div className="col-sm-6">
                  <span className="text-secondary small fw-medium d-block mb-1">College / Institute</span>
                  <span className="fw-semibold text-dark fs-6">{studentProfile?.collegeName || 'N/A'}</span>
                </div>
                <div className="col-sm-6">
                  <span className="text-secondary small fw-medium d-block mb-1">Year of Study / Graduation</span>
                  <span className="fw-semibold text-dark fs-6">{studentProfile?.currentYear || 'N/A'} {studentProfile?.graduationYear ? <span className="text-muted fw-normal fs-6">(Grad: {studentProfile.graduationYear})</span> : ''}</span>
                </div>
                <div className="col-sm-6">
                  <span className="text-secondary small fw-medium d-block mb-1">Location</span>
                  <span className="fw-semibold text-dark fs-6 text-capitalize">
                    {studentProfile?.city && studentProfile?.state ? `${studentProfile.city}, ${studentProfile.state}` : (studentProfile?.city || studentProfile?.state || 'N/A')}
                  </span>
                </div>
              </div>

              {/* Skills */}
              {studentProfile?.skills && studentProfile.skills.length > 0 && (
                <div className="mt-3 pt-3 border-top">
                  <span className="text-secondary small d-block mb-2">Key Skills</span>
                  <div className="d-flex flex-wrap gap-1">
                    {studentProfile.skills.map((skill, i) => (
                      <span key={i} className="badge bg-light text-dark border px-2 py-1 rounded-pill fw-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Resume */}
              {(app.resume || studentProfile?.resume) && (
                <div className="mt-3 pt-3 border-top d-flex justify-content-between align-items-center">
                  <div>
                    <span className="fw-bold text-dark d-block">Resume / CV</span>
                    <small className="text-muted">Uploaded candidate resume document</small>
                  </div>
                  <a 
                    href={`http://localhost:5001${(app.resume || studentProfile.resume).startsWith('/') ? (app.resume || studentProfile.resume) : '/' + (app.resume || studentProfile.resume)}`.replace(/\\/g, '/')}
                    target="_blank" 
                    rel="noreferrer"
                    className="btn btn-light border text-primary fw-medium btn-sm rounded-pill px-3 shadow-sm"
                  >
                    <i className="bi bi-file-earmark-pdf me-1"></i> View Resume
                  </a>
                </div>
              )}
            </div>

            {/* Internship Role Details */}
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
              <h5 className="fw-bold text-dark mb-3 d-flex align-items-center">
                <i className="bi bi-briefcase text-success me-2"></i>
                Internship Details
              </h5>
              <div className="row g-4">
                <div className="col-sm-6">
                  <span className="text-secondary small fw-medium d-block mb-1">Job Title</span>
                  <span className="fw-semibold text-dark fs-6">{internship?.title || 'N/A'}</span>
                </div>
                <div className="col-sm-6">
                  <span className="text-secondary small fw-medium d-block mb-1">Category / Field</span>
                  <span className="fw-semibold text-dark fs-6">{internship?.category || 'N/A'}</span>
                </div>
                <div className="col-sm-6">
                  <span className="text-secondary small fw-medium d-block mb-1">Work Mode</span>
                  <span className="fw-semibold text-dark fs-6 text-capitalize">{internship?.workType || 'Remote'}</span>
                </div>
                <div className="col-sm-6">
                  <span className="text-secondary small fw-medium d-block mb-1">Duration</span>
                  <span className="fw-semibold text-dark fs-6">
                    {internship?.duration ? (internship.duration.toString().toLowerCase().includes('month') ? internship.duration : `${internship.duration} Month${internship.duration > 1 ? 's' : ''}`) : '3 Months'}
                  </span>
                </div>
                <div className="col-sm-6">
                  <span className="text-secondary small fw-medium d-block mb-1">Stipend</span>
                  <span className="fw-semibold text-dark fs-6 text-capitalize">
                    {internship?.stipendType?.toLowerCase() === 'paid' 
                      ? `₹${internship?.stipendAmount?.toLocaleString('en-IN') || 0}/month` 
                      : (internship?.stipendType?.toLowerCase() === 'performance' ? 'Performance Based' : (internship?.stipendType || 'Unpaid'))}
                  </span>
                </div>
                <div className="col-sm-6">
                  <span className="text-secondary small fw-medium d-block mb-1">Openings</span>
                  <span className="fw-semibold text-dark fs-6">{internship?.openings || 1} Positions</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Timeline, Recruiter Notes & Meta */}
          <div className="col-12 col-lg-5">
            
            {/* Application Timeline Card */}
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
              <h5 className="fw-bold text-dark mb-3 d-flex align-items-center">
                <i className="bi bi-clock-history text-info me-2"></i>
                Application Timeline
              </h5>
              <div className="timeline-list">
                {timeline && timeline.length > 0 ? (
                  timeline.map((item, idx) => (
                    <div key={idx} className="d-flex gap-3 mb-3 position-relative">
                      <div className="d-flex flex-column align-items-center">
                        <span className={`rounded-circle p-1 d-flex align-items-center justify-content-center ${item.status === 'completed' ? 'bg-success text-white' : 'bg-secondary bg-opacity-25 text-secondary'}`} style={{ width: '22px', height: '22px', fontSize: '0.65rem' }}>
                          <i className={`bi ${item.status === 'completed' ? 'bi-check' : 'bi-circle'}`}></i>
                        </span>
                        {idx < timeline.length - 1 && <div className="border-start flex-grow-1 my-1" style={{ width: '2px' }}></div>}
                      </div>
                      <div className="pb-2">
                        <p className="mb-1 fw-bolder text-dark fs-6">{item.title}</p>
                        <small className="text-secondary d-block mb-1">{item.date ? new Date(item.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : ''}</small>
                        {item.description && <small className="text-muted">{item.description}</small>}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-secondary small mb-0">No timeline events recorded.</p>
                )}
              </div>
            </div>


            {/* Reference ID Meta */}
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
              <span className="text-secondary small d-block mb-1">Application Reference ID</span>
              <code className="text-dark bg-light px-2 py-1 rounded d-block user-select-all mb-2 small text-break">
                {app._id}
              </code>
              <span className="text-secondary small d-block">Submitted On</span>
              <span className="fw-medium text-dark small">
                {app.createdAt ? new Date(app.createdAt).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' }) : 'N/A'}
              </span>
            </div>

          </div>

        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow">
              <div className="modal-header border-bottom px-4 py-3 bg-danger bg-opacity-10">
                <h5 className="modal-title fw-bold text-danger">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  Delete Application
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowDeleteConfirm(false)}></button>
              </div>
              <div className="modal-body p-4">
                <p className="text-dark mb-2">Are you sure you want to permanently delete this application?</p>
                <p className="text-secondary small mb-0">
                  This will remove the application record from InternHub and decrement the applicant count on the internship.
                </p>
              </div>
              <div className="modal-footer border-top px-4 py-3 bg-light">
                <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting}>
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

export default AdminApplicationView;
