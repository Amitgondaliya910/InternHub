import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getMyProfileAPI } from '../services/api';
import { toast } from 'react-toastify';
import UpdateStudentProfileModal from './UpdateStudentProfile';

const StudentViewProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      const res = await getMyProfileAPI(token);
      if (res.success) {
        setProfile(res.data);
      } else {
        toast.error(res.message || "Failed to load profile.");
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      toast.error("An error occurred while loading your profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [navigate]);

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

  if (!profile) {
    return (
      <>
        <div className="d-flex flex-column justify-content-center align-items-center bg-light" style={{ minHeight: 'calc(100vh - 76px)' }}>
          <h3 className="text-muted mb-4 fw-bold">Profile Not Found</h3>
          <p className="text-secondary mb-4">It looks like you haven't completed your profile yet.</p>
          <button onClick={() => setShowUpdateModal(true)} className="btn btn-primary px-4 py-2 fw-semibold rounded-pill shadow-sm">
            Complete Profile Now
          </button>
        </div>
        {showUpdateModal && (
          <UpdateStudentProfileModal 
            show={showUpdateModal} 
            onClose={() => setShowUpdateModal(false)} 
            onUpdateSuccess={fetchProfile} 
          />
        )}
      </>
    );
  }

  return (
    <div style={{ backgroundColor: '#f4f7f9', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            
            {/* Back to Dashboard Button */}
            <div className="mb-3">
              <Link to="/student/dashboard" className="btn btn-link text-decoration-none text-secondary d-inline-flex align-items-center p-0 hover-text-primary fw-medium" style={{ transition: 'all 0.2s', fontSize: '0.95rem' }}>
                <i className="bi bi-arrow-left me-2"></i> Back to Dashboard
              </Link>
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
                
                {/* Edit Button Positioned at Top Right */}
                <div className="position-absolute d-none d-sm-block" style={{ top: '24px', right: '32px' }}>
                  <button onClick={() => setShowUpdateModal(true)} className="btn bg-white px-4 py-2 rounded-pill fw-semibold shadow-sm d-flex align-items-center gap-2 edit-btn-blue-active" style={{ color: '#1e3a8a', fontSize: '0.95rem', border: '1px solid #e0e7ff' }}>
                    <i className="bi bi-pencil-square text-primary fs-5"></i> Edit Profile
                  </button>
                </div>
                {/* Mobile Edit Button */}
                <div className="d-sm-none position-absolute" style={{ top: '16px', right: '16px' }}>
                  <button onClick={() => setShowUpdateModal(true)} className="btn bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm edit-btn-blue-active" style={{ width: '40px', height: '40px', border: '1px solid #e0e7ff' }}>
                    <i className="bi bi-pencil-square text-primary fs-5 m-0"></i>
                  </button>
                </div>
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
          .edit-btn-blue-active {
            transition: all 0.15s ease-in-out;
          }
          .edit-btn-blue-active:active {
            background-color: #eff6ff !important;
            border-color: #93c5fd !important;
            transform: scale(0.96);
          }
          .hover-text-primary:hover {
            color: #2563eb !important;
          }
          `
        }} />
      </div>
      
      {showUpdateModal && (
        <UpdateStudentProfileModal 
          show={showUpdateModal} 
          onClose={() => setShowUpdateModal(false)} 
          onUpdateSuccess={fetchProfile} 
        />
      )}
    </div>
  );
};

export default StudentViewProfile;
