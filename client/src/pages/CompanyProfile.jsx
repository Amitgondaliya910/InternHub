import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getCompanyProfileByIdAPI } from '../services/api';
import axios from 'axios';
import { createPortal } from 'react-dom';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import StudentNavbar from '../components/StudentNavbar';
import CompanyNavbar from '../components/CompanyNavbar';
import AdminNavbar from '../components/AdminNavbar';

const CompanyProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Admin Block State
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockReasonInput, setBlockReasonInput] = useState('');
  const [isBlocking, setIsBlocking] = useState(false);

  useEffect(() => {
    const fetchCompany = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await getCompanyProfileByIdAPI(id, token);
        if (res.success) {
          setProfile(res.data);
        }
      } catch (err) {
        console.error("Error fetching company details:", err);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchCompany();
    }
  }, [id]);

  const executeToggleStatus = async (reason) => {
    setIsBlocking(true);
    try {
      const token = localStorage.getItem('token');
      const payload = reason ? { blockReason: reason } : {};
      const res = await axios.put(`http://localhost:5001/api/admin/companies/${id}/status`, payload, {
        headers: { 'x-auth-token': token }
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setShowBlockModal(false);
        // Refresh profile data
        const updatedRes = await getCompanyProfileByIdAPI(id, token);
        if (updatedRes.success) setProfile(updatedRes.data);
      }
    } catch (err) {
      console.error('Error updating status:', err);
      toast.error('Failed to update status.');
    } finally {
      setIsBlocking(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'C';
    return name.substring(0, 2).toUpperCase();
  };
  
  const getLogoUrl = (path) => {
    if (!path) return null;
    return `http://localhost:5001${path.startsWith('/') ? path : '/' + path}`.replace(/\\/g, '/');
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center bg-light" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center bg-light" style={{ minHeight: '100vh' }}>
        <h3 className="text-muted mb-4 fw-bold">Company Profile Not Found</h3>
        <p className="text-secondary mb-4">The company you are looking for does not exist or has not completed their profile.</p>
        <button onClick={() => navigate(-1)} className="btn btn-primary px-4 py-2 fw-semibold rounded-pill shadow-sm">
          Go Back
        </button>
      </div>
    );
  }

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const userRole = user?.role;

  let NavbarComponent = null;
  if (!location.pathname.startsWith('/admin')) {
    NavbarComponent = <Navbar />;
    if (userRole === 'student') NavbarComponent = <StudentNavbar />;
    else if (userRole === 'company') NavbarComponent = <CompanyNavbar />;
    else if (userRole === 'admin') NavbarComponent = <AdminNavbar />;
  }

  return (
    <>
      {NavbarComponent}
      <div style={{ backgroundColor: '#f4f7f9', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
        <div className="container pt-4 pb-5">
        <div className="mx-auto" style={{ maxWidth: '900px' }}>
          
          {/* Back Button */}
          <div className="mb-4" style={{ marginTop: '1.4rem' }}>
            <button 
              onClick={() => {
                if (location.state?.backLink) {
                  navigate(location.state.backLink);
                } else {
                  navigate(-1);
                }
              }} 
              className="btn btn-link text-decoration-none text-secondary d-inline-flex align-items-center p-0 hover-text-primary fw-medium" 
              style={{ transition: 'all 0.2s', fontSize: '1rem' }}
            >
              <i className="bi bi-arrow-left me-2"></i> {location.state?.backText || 'Back to My Applications'}
            </button>
          </div>
          
          {/* Main Card */}
          <div className="card border-0 rounded-4 overflow-hidden shadow-sm bg-white">
          
          {/* Banner */}
          <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #3b82f6 50%, #0ea5e9 100%)', height: '160px', width: '100%' }}></div>
          
          {/* Header Content */}
          <div className="px-4 px-md-5 pb-5 position-relative">
            
            <div className="d-flex flex-column flex-sm-row gap-4 align-items-sm-end mb-5">
              
              {/* Logo */}
              <div className="position-relative flex-shrink-0" style={{ marginTop: '-65px' }}>
                {profile.logo ? (
                  <img 
                    src={getLogoUrl(profile.logo)} 
                    alt="Company Logo" 
                    className="rounded-4 border border-4 border-white shadow-sm bg-white" 
                    style={{ width: '130px', height: '130px', objectFit: 'contain', padding: '5px' }}
                  />
                ) : (
                  <div 
                    className="rounded-4 border border-4 border-white shadow-sm bg-light d-flex align-items-center justify-content-center text-primary fw-bold"
                    style={{ width: '130px', height: '130px', fontSize: '3rem' }}
                  >
                    {getInitials(profile.companyName)}
                  </div>
                )}
              </div>
              
              {/* Name and Location */}
              <div className="pb-sm-1 flex-grow-1">
                <h1 className="fw-bolder mb-1 text-dark" style={{ fontSize: '2.2rem', letterSpacing: '-0.5px' }}>
                  {profile.companyName}
                </h1>
                <p className="text-secondary mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1.1rem' }}>
                  <i className="bi bi-geo-alt-fill text-muted"></i> 
                  {profile.city}{profile.state ? `, ${profile.state}` : ''}
                </p>
              </div>
            </div>
            
            {/* 4 Detail Boxes */}
            <div className="row g-3 mb-5">
              <div className="col-6 col-md-3">
                <div className="bg-light rounded-3 p-3 h-100 d-flex flex-column justify-content-center">
                  <div className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Industry</div>
                  <div className="fw-bold text-dark d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
                    <i className="bi bi-briefcase text-primary opacity-75"></i>
                    {profile.industry || 'N/A'}
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="bg-light rounded-3 p-3 h-100 d-flex flex-column justify-content-center">
                  <div className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Company Size</div>
                  <div className="fw-bold text-dark d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
                    <i className="bi bi-people text-primary opacity-75"></i>
                    {profile.companySize || 'N/A'}
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="bg-light rounded-3 p-3 h-100 d-flex flex-column justify-content-center">
                  <div className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Founded</div>
                  <div className="fw-bold text-dark d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
                    <i className="bi bi-calendar-event text-primary opacity-75"></i>
                    {profile.foundedYear || 'N/A'}
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="bg-light rounded-3 p-3 h-100 d-flex flex-column justify-content-center">
                  <div className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Location</div>
                  <div className="fw-bold text-dark d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
                    <i className="bi bi-pin-map text-primary opacity-75"></i>
                    {profile.city || 'N/A'}
                  </div>
                </div>
              </div>
            </div>

            {/* About Section */}
            <div className="mb-5">
              <h4 className="fw-bold d-flex align-items-center gap-2 mb-3" style={{ fontSize: '1.2rem', color: '#1e293b' }}>
                <i className="bi bi-info-circle text-primary"></i> About {profile.companyName}
              </h4>
              <div className="text-secondary" style={{ fontSize: '1rem', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>
                {profile.description || 'No description provided by the company.'}
              </div>
            </div>

            {/* Buttons */}
            <div className="d-flex flex-wrap gap-3">
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noopener noreferrer" className="btn btn-dark px-4 py-2 rounded-pill fw-semibold d-inline-flex align-items-center gap-2 shadow-sm">
                  <i className="bi bi-globe"></i> Visit Website
                </a>
              )}
              {profile.linkedin && (
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-outline-dark px-4 py-2 rounded-pill fw-semibold d-inline-flex align-items-center gap-2">
                  <i className="bi bi-linkedin"></i> LinkedIn
                </a>
              )}
            </div>
              {/* ADMIN ACTIONS */}
              {user?.role === 'admin' && (
                <div className="mt-5 d-flex justify-content-end w-100">
                  {profile?.user?.status === 'blocked' ? (
                    <button 
                      onClick={() => executeToggleStatus(null)}
                      className="btn btn-success px-4 py-2 shadow-sm rounded-pill"
                    >
                      {isBlocking ? (
                        <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Activating...</>
                      ) : (
                        <><i className="bi bi-check-circle me-2"></i> Activate Account</>
                      )}
                    </button>
                  ) : (
                    <button 
                      onClick={() => {
                        setBlockReasonInput('');
                        setShowBlockModal(true);
                      }}
                      className="btn btn-danger px-4 py-2 shadow-sm rounded-pill"
                    >
                      <i className="bi bi-slash-circle me-2"></i> Block Account
                    </button>
                  )}
                </div>
              )}

            </div>
          </div>
          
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
                      className="form-control bg-light border-0 shadow-none rounded-3 p-3" 
                      rows="3" 
                      placeholder="e.g., Violation of platform terms..."
                      value={blockReasonInput}
                      onChange={(e) => setBlockReasonInput(e.target.value)}
                      style={{ resize: 'none', transition: 'all 0.2s' }}
                      onFocus={(e) => e.target.classList.add('border', 'border-danger')}
                      onBlur={(e) => e.target.classList.remove('border', 'border-danger')}
                    ></textarea>
                  </div>
                  
                  <div className="d-flex gap-3 mt-4">
                    <button type="button" className="btn btn-light rounded-pill fw-medium flex-grow-1 py-2" onClick={() => setShowBlockModal(false)}>Cancel</button>
                    <button 
                      type="button" 
                      className="btn btn-danger rounded-pill fw-medium flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-2" 
                      onClick={() => executeToggleStatus(blockReasonInput)}
                      disabled={!blockReasonInput.trim() || isBlocking}
                    >
                      {isBlocking ? (
                        <><span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Blocking...</>
                      ) : (
                        <>Block Company</>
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
      </div>
    </>
  );
};

export default CompanyProfile;
