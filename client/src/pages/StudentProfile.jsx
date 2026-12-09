import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { createPortal } from 'react-dom';
import { toast } from 'react-toastify';

const StudentProfile = () => {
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
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5001/api/student/profile/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setProfile(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Failed to load student profile.");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  const executeToggleStatus = async (reason) => {
    setIsBlocking(true);
    try {
      const token = localStorage.getItem('token');
      const payload = reason ? { blockReason: reason } : {};
      // Determine if we are unblocking (no reason provided) or blocking
      // Since we don't have current status strictly accessible, we rely on the modal for blocking
      const res = await axios.put(`http://localhost:5001/api/admin/students/${id}/status`, payload, {
        headers: { 'x-auth-token': token }
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setShowBlockModal(false);
        // Refresh profile state directly if status is returned, or refetch
        if (res.data.status) {
          setProfile(prev => ({
            ...prev,
            user: { ...prev.user, status: res.data.status }
          }));
        } else {
          // Alternatively refetch entire profile
          const updatedRes = await axios.get(`http://localhost:5001/api/students/profile/${id}`);
          if (updatedRes.data.success) {
            setProfile(updatedRes.data.data);
          }
        }
      }
    } catch (err) {
      console.error('Error updating status:', err);
      toast.error('Failed to update status.');
    } finally {
      setIsBlocking(false);
    }
  };

  const getInitials = (f) => `${f?.charAt(0) || ''}`.toUpperCase();
  const getPhotoUrl = (path) => `http://localhost:5001${path.startsWith('/') ? path : '/' + path}`.replace(/\\/g, '/');

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center bg-light" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
        <h3 className="text-danger mb-3">{error || "Profile not found"}</h3>
        <button className="btn btn-outline-primary" onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const backText = location.state?.backText || "Back";

  return (
    <>
      <div style={{ backgroundColor: '#f4f7f9', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      
      <div className="container pt-4 pb-4">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            
            <div className="mb-3">
              <button 
                className="btn btn-link text-decoration-none text-secondary d-flex align-items-center p-0 hover-text-primary transition-all" 
                onClick={() => {
                  if (location.state?.backLink) {
                    navigate(location.state.backLink);
                  } else {
                    navigate(-1);
                  }
                }}
                style={{ fontWeight: 600, fontSize: '1rem' }}
              >
                <div className="mb-2">
                  <i className="bi bi-arrow-left me-2"></i> {backText}
                </div>              
              </button>
            </div>

            {/* MAIN PROFILE CARD */}
            <div className="card border-0 rounded-4 overflow-hidden mb-4 bg-white position-relative" style={{ boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.08)' }}>
              
              {/* --- HEADER SECTION --- */}
              <div className="position-relative">
                {/* Stunning Gradient Banner */}
                <div style={{ 
                  background: 'linear-gradient(135deg, #0f172a 0%, #2563eb 50%, #06b6d4 100%)', 
                  height: '140px', 
                  width: '100%' 
                }}></div>
              </div>
              
              <div className="px-4 px-md-5 pb-3">
                {/* Avatar */}
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-3" style={{ marginTop: '-60px', marginBottom: '16px' }}>
                  <div 
                    className="rounded-circle shadow-sm d-flex justify-content-center align-items-center bg-white position-relative overflow-hidden"
                    style={{ width: '120px', height: '120px', fontSize: '2.5rem', fontWeight: '800', color: '#2563eb', border: '5px solid #ffffff' }}
                  >
                    {profile.profilePhoto ? (
                      <img src={getPhotoUrl(profile.profilePhoto)} alt="Profile" className="w-100 h-100 object-fit-cover" />
                    ) : getInitials(profile.firstName)}
                  </div>
                  
                  {profile.profileCompletion >= 90 && (
                    <div className="mb-2 d-none d-sm-block">
                      <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 border border-success border-opacity-25 shadow-sm fw-bold" style={{fontSize: '0.85rem'}}>
                        <i className="bi bi-patch-check-fill me-1"></i> Verified Student
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Name & Headline */}
                <div className="mb-3">
                  <h1 className="fw-bolder text-dark mb-1" style={{ letterSpacing: '-1px', fontSize: '2.2rem', color: '#0f172a' }}>
                    {profile.firstName} {profile.lastName}
                  </h1>
                  
                  <p className="text-secondary mb-3" style={{ fontSize: '1.1rem' }}>
                    {profile.degree} in {profile.branch} <span className="mx-2 text-muted">&bull;</span> <span className="text-dark">{profile.collegeName}</span>
                  </p>
                  
                  {/* Horizontal Specs (Modern Outline Icons) */}
                  <div className="d-flex flex-column gap-2 mb-3">
                    <div className="d-flex flex-wrap gap-4 text-secondary align-items-center" style={{ fontSize: '1rem' }}>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-geo-alt fs-5 text-muted"></i>
                        <span>{profile.city}, {profile.state}</span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-mortarboard fs-5 text-muted"></i>
                        <span>{profile.currentYear} (Class of {profile.graduationYear})</span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-briefcase fs-5 text-muted"></i>
                        <span>{profile.experience === 'Fresher' ? 'Fresher' : profile.experience}</span>
                      </div>
                    </div>
                    
                    <div className="d-flex flex-wrap gap-4 text-secondary align-items-center" style={{ fontSize: '1rem' }}>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-telephone fs-5 text-muted"></i>
                        <span>{profile.mobile}</span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-envelope fs-5 text-muted"></i>
                        <span>{profile.user?.email || "N/A"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-pill border border-primary border-opacity-25 shadow-sm" style={{fontSize: '0.9rem', fontWeight: '500'}}>
                      ✨ Open to Internship
                    </span>
                  </div>
                </div>

              </div>

              <hr className="m-0 border-opacity-25" style={{ borderColor: '#cbd5e1' }} />

              {/* --- SECTIONS --- */}
              <div className="px-4 px-md-5 py-4 bg-white">
                
                {/* About Section */}
                {profile.bio && (
                  <div className="mb-4">
                    <h5 className="fw-bold mb-2" style={{ color: '#0f172a', letterSpacing: '-0.3px', fontSize: '1.2rem' }}>
                      About
                    </h5>
                    <p className="mb-0" style={{ lineHeight: '1.6', fontSize: '1rem', color: '#475569', whiteSpace: 'pre-wrap' }}>
                      {profile.bio}
                    </p>
                  </div>
                )}

                {/* Education Section */}
                <div className="mb-4">
                  <h5 className="fw-bold mb-3" style={{ color: '#0f172a', letterSpacing: '-0.3px', fontSize: '1.2rem' }}>
                    Education
                  </h5>
                  <div className="row g-3">
                    <div className="col-sm-6">
                      <div className="p-3 rounded-4 border premium-card-hover h-100" style={{ borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}>
                        <p className="text-uppercase fw-bold text-muted mb-1" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>Institution</p>
                        <p className="fw-bold mb-0 fs-6" style={{ color: '#0f172a' }}>{profile.collegeName}</p>
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="p-3 rounded-4 border premium-card-hover h-100" style={{ borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}>
                        <p className="text-uppercase fw-bold text-muted mb-1" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>Degree</p>
                        <p className="fw-bold mb-0 fs-6" style={{ color: '#0f172a' }}>{profile.degree}</p>
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="p-3 rounded-4 border premium-card-hover h-100" style={{ borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}>
                        <p className="text-uppercase fw-bold text-muted mb-1" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>Branch</p>
                        <p className="fw-bold mb-0 fs-6" style={{ color: '#0f172a' }}>{profile.branch}</p>
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="p-3 rounded-4 border premium-card-hover h-100" style={{ borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}>
                        <p className="text-uppercase fw-bold text-muted mb-1" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>Timeline</p>
                        <p className="fw-bold mb-0 fs-6" style={{ color: '#0f172a' }}>{profile.currentYear} <span className="fw-normal text-secondary fs-6 ms-1">(Class of {profile.graduationYear})</span></p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Skills Section - Kept Simple as Requested */}
                <div className="mb-4">
                  <h5 className="fw-bold mb-3" style={{ color: '#0f172a', letterSpacing: '-0.3px', fontSize: '1.2rem' }}>
                    Skills & Technologies
                  </h5>
                  {profile.skills && profile.skills.length > 0 ? (
                    <div className="d-flex flex-wrap gap-2">
                      {profile.skills.map((skill, index) => (
                        <span key={index} className="badge bg-light text-dark border px-3 py-2 rounded-pill fw-medium" style={{ fontSize: '0.9rem' }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted fst-italic mb-0">No skills listed.</p>
                  )}
                </div>

                {/* Experience Section - Simple Star Design as Requested */}
                <div className="mb-4">
                  <h5 className="fw-bold mb-3" style={{ color: '#0f172a', letterSpacing: '-0.3px', fontSize: '1.2rem' }}>
                    Experience
                  </h5>
                  <div className="p-3 rounded-4 bg-light border premium-card-hover" style={{ borderColor: '#e2e8f0', display: 'inline-block', minWidth: '250px' }}>
                    <div className="d-flex align-items-start gap-3">
                      <div className="bg-white rounded-3 shadow-sm d-flex align-items-center justify-content-center text-primary" style={{ width: '42px', height: '42px' }}>
                        <i className="bi bi-star fs-5"></i>
                      </div>
                      <div>
                        <label className="text-muted fw-bold text-uppercase mb-1" style={{fontSize: '11px', letterSpacing: '0.5px'}}>Experience Level</label>
                        <p className="fw-bold text-dark fs-6 mb-0">{profile.experience}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Resume and Connect Section - Premium Unified Design */}
                <div className="mb-2 mt-1">
                  <h5 className="fw-bold mb-3" style={{ color: '#0f172a', letterSpacing: '-0.3px', fontSize: '1.2rem' }}>Links & Resources</h5>
                  <div className="row g-3">
                    
                    {/* Resume Card */}
                    {profile.resume && (
                      <div className="col-12 col-sm-6">
                        <a 
                          href={`http://localhost:5001${profile.resume.startsWith('/') ? profile.resume : '/' + profile.resume}`} 
                          target="_blank" rel="noopener noreferrer" 
                          className="btn bg-white border rounded-4 d-flex align-items-center gap-3 px-4 py-3 premium-card-hover text-decoration-none shadow-sm w-100 h-100"
                          style={{ borderColor: '#e2e8f0', color: '#0f172a' }}
                        >
                          <div className="bg-danger bg-opacity-10 text-danger rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '44px', height: '44px' }}>
                            <i className="bi bi-file-earmark-pdf-fill fs-5"></i>
                          </div>
                          <div className="text-start overflow-hidden">
                            <div className="fw-bold fs-6 mb-1 text-truncate">Resume</div>
                            <div className="text-secondary fw-medium" style={{ fontSize: '0.8rem' }}>View PDF <i className="bi bi-arrow-up-right ms-1"></i></div>
                          </div>
                        </a>
                      </div>
                    )}

                    {/* LinkedIn Card */}
                    {profile.linkedin && (
                      <div className="col-12 col-sm-6">
                        <a 
                          href={profile.linkedin} 
                          target="_blank" rel="noopener noreferrer" 
                          className="btn bg-white border rounded-4 d-flex align-items-center gap-3 px-4 py-3 premium-card-hover text-decoration-none shadow-sm w-100 h-100"
                          style={{ borderColor: '#e2e8f0', color: '#0f172a' }}
                        >
                          <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '44px', height: '44px', backgroundColor: '#e0f2fe', color: '#0284c7' }}>
                            <i className="bi bi-linkedin fs-5"></i>
                          </div>
                          <div className="text-start overflow-hidden">
                            <div className="fw-bold fs-6 mb-1 text-truncate">LinkedIn</div>
                            <div className="text-secondary fw-medium" style={{ fontSize: '0.8rem' }}>View Profile <i className="bi bi-arrow-up-right ms-1"></i></div>
                          </div>
                        </a>
                      </div>
                    )}

                    {/* GitHub Card */}
                    {profile.github && (
                      <div className="col-12 col-sm-6">
                        <a 
                          href={profile.github} 
                          target="_blank" rel="noopener noreferrer" 
                          className="btn bg-white border rounded-4 d-flex align-items-center gap-3 px-4 py-3 premium-card-hover text-decoration-none shadow-sm w-100 h-100"
                          style={{ borderColor: '#e2e8f0', color: '#0f172a' }}
                        >
                          <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '44px', height: '44px', backgroundColor: '#f1f5f9', color: '#0f172a' }}>
                            <i className="bi bi-github fs-5"></i>
                          </div>
                          <div className="text-start overflow-hidden">
                            <div className="fw-bold fs-6 mb-1 text-truncate">GitHub</div>
                            <div className="text-secondary fw-medium" style={{ fontSize: '0.8rem' }}>View Profile <i className="bi bi-arrow-up-right ms-1"></i></div>
                          </div>
                        </a>
                      </div>
                    )}

                    {/* Portfolio Card */}
                    {profile.portfolio && (
                      <div className="col-12 col-sm-6">
                        <a 
                          href={profile.portfolio} 
                          target="_blank" rel="noopener noreferrer" 
                          className="btn bg-white border rounded-4 d-flex align-items-center gap-3 px-4 py-3 premium-card-hover text-decoration-none shadow-sm w-100 h-100"
                          style={{ borderColor: '#e2e8f0', color: '#0f172a' }}
                        >
                          <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '44px', height: '44px', backgroundColor: '#dcfce7', color: '#16a34a' }}>
                            <i className="bi bi-globe fs-5"></i>
                          </div>
                          <div className="text-start overflow-hidden">
                            <div className="fw-bold fs-6 mb-1 text-truncate">Portfolio</div>
                            <div className="text-secondary fw-medium" style={{ fontSize: '0.8rem' }}>View Website <i className="bi bi-arrow-up-right ms-1"></i></div>
                          </div>
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* ADMIN ACTIONS */}
                {user?.role === 'admin' && (
                  <div className="mt-4 d-flex justify-content-end w-100">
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
            </div> {/* END SINGLE PAGE CONTAINER */}

          </div>
        </div>
        
        <style dangerouslySetInnerHTML={{
          __html: `
          .hover-bg-white:hover {
            background-color: #ffffff !important;
            color: #2563eb !important;
          }
          .premium-card-hover {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
          .premium-card-hover:hover {
            background-color: #ffffff !important;
            border-color: #cbd5e1 !important;
            box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);
            transform: translateY(-2px);
          }
          .premium-social-link {
            transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          }
          .premium-social-link:hover {
            transform: translateY(-4px) scale(1.05);
            box-shadow: 0 10px 20px -5px rgba(0, 0, 0, 0.15) !important;
            border-color: transparent !important;
          }
          `
        }} />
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
                        <>Block Student</>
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
    </>  
  );
};

export default StudentProfile;
