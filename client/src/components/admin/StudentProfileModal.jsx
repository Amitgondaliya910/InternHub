import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StudentProfileModal = ({ show, onHide, studentId }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!show || !studentId) return;

    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5001/api/student/profile/${studentId}`, {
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
  }, [show, studentId]);

  const getInitials = (f) => `${f?.charAt(0) || ''}`.toUpperCase();
  const getPhotoUrl = (path) => `http://localhost:5001${path.startsWith('/') ? path : '/' + path}`.replace(/\\/g, '/');

  if (!show) return null;

  return (
    <>
      <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
      <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1050 }} role="dialog">
        <div className="modal-dialog modal-dialog-scrollable modal-lg modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden" style={{ maxHeight: '90vh' }}>
            
            <div className="modal-header border-bottom-0 position-absolute w-100 p-4" style={{ zIndex: 10 }}>
              <button 
                type="button" 
                className="btn-close bg-white rounded-circle p-2 shadow-sm" 
                onClick={onHide}
                style={{ opacity: 0.9 }}
              ></button>
            </div>

            {loading ? (
              <div className="modal-body d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : error || !profile ? (
              <div className="modal-body d-flex flex-column justify-content-center align-items-center bg-light" style={{ minHeight: '400px' }}>
                <h4 className="text-danger mb-3">{error || "Profile not found"}</h4>
                <button className="btn btn-outline-primary rounded-pill px-4" onClick={onHide}>Close</button>
              </div>
            ) : (
              <div className="modal-body p-0" style={{ backgroundColor: '#f8fafc' }}>
                {/* Header Section */}
                <div className="position-relative">
                  {/* Gradient Banner */}
                  <div style={{ 
                    background: 'linear-gradient(135deg, #0f172a 0%, #2563eb 50%, #06b6d4 100%)', 
                    height: '140px', 
                    width: '100%' 
                  }}></div>
                </div>
                
                <div className="px-4 px-md-5 pb-4 bg-white">
                  {/* Avatar */}
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-3" style={{ marginTop: '-50px', marginBottom: '20px' }}>
                    <div 
                      className="rounded-circle shadow-sm d-flex justify-content-center align-items-center bg-white position-relative overflow-hidden"
                      style={{ width: '110px', height: '110px', fontSize: '2.5rem', fontWeight: '800', color: '#2563eb', border: '4px solid #ffffff' }}
                    >
                      {profile.profilePhoto ? (
                        <img src={getPhotoUrl(profile.profilePhoto)} alt="Profile" className="w-100 h-100 object-fit-cover" />
                      ) : getInitials(profile.firstName)}
                    </div>
                    
                    {profile.profileCompletion >= 90 && (
                      <div className="mb-2 d-none d-sm-block">
                        <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 border border-success border-opacity-25 shadow-sm fw-bold">
                          <i className="bi bi-patch-check-fill me-1"></i> Verified Student
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* Name & Headline */}
                  <div className="mb-4">
                    <h2 className="fw-bolder text-dark mb-1" style={{ letterSpacing: '-1px', color: '#0f172a' }}>
                      {profile.firstName} {profile.lastName}
                    </h2>
                    
                    <p className="text-secondary mb-3 fs-5">
                      {profile.degree} in {profile.branch} <span className="mx-1 text-muted">&bull;</span> <span className="text-dark fs-6">{profile.collegeName}</span>
                    </p>
                    
                    <div className="d-flex flex-wrap gap-3 text-secondary align-items-center" style={{ fontSize: '0.95rem' }}>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-geo-alt text-muted"></i>
                        <span>{profile.city}, {profile.state}</span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-envelope text-muted"></i>
                        <span>{profile.user?.email || "N/A"}</span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-telephone text-muted"></i>
                        <span>{profile.mobile}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <hr className="m-0 border-opacity-25" style={{ borderColor: '#cbd5e1' }} />

                <div className="px-4 px-md-5 py-4 bg-white">
                  {/* About Section */}
                  {profile.bio && (
                    <div className="mb-4">
                      <h6 className="fw-bold mb-2 text-uppercase text-muted" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>About</h6>
                      <p className="mb-0 text-dark" style={{ lineHeight: '1.6', fontSize: '0.95rem', whiteSpace: 'pre-wrap' }}>
                        {profile.bio}
                      </p>
                    </div>
                  )}

                  {/* Education Section */}
                  <div className="mb-4">
                    <h6 className="fw-bold mb-3 text-uppercase text-muted" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>Education</h6>
                    <div className="row g-3">
                      <div className="col-sm-6">
                        <div className="p-3 rounded-3 border bg-light h-100">
                          <p className="text-muted mb-1" style={{ fontSize: '0.75rem' }}>Institution</p>
                          <p className="fw-semibold mb-0" style={{ color: '#0f172a', fontSize: '0.9rem' }}>{profile.collegeName}</p>
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <div className="p-3 rounded-3 border bg-light h-100">
                          <p className="text-muted mb-1" style={{ fontSize: '0.75rem' }}>Timeline</p>
                          <p className="fw-semibold mb-0" style={{ color: '#0f172a', fontSize: '0.9rem' }}>{profile.currentYear} <span className="fw-normal text-secondary">(Class of {profile.graduationYear})</span></p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Skills Section */}
                  <div className="mb-4">
                    <h6 className="fw-bold mb-3 text-uppercase text-muted" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>Skills & Technologies</h6>
                    {profile.skills && profile.skills.length > 0 ? (
                      <div className="d-flex flex-wrap gap-2">
                        {profile.skills.map((skill, index) => (
                          <span key={index} className="badge bg-light text-dark border px-3 py-2 rounded-pill fw-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted fst-italic mb-0" style={{ fontSize: '0.9rem' }}>No skills listed.</p>
                    )}
                  </div>

                  {/* Links/Resume Section */}
                  {(profile.resume || profile.portfolioLink || profile.githubLink || profile.linkedinLink) && (
                    <div>
                      <h6 className="fw-bold mb-3 text-uppercase text-muted" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>Links & Documents</h6>
                      <div className="d-flex flex-wrap gap-3">
                        {profile.resume && (
                          <a href={getPhotoUrl(profile.resume)} target="_blank" rel="noopener noreferrer" className="btn btn-primary rounded-pill px-4 d-flex align-items-center gap-2" style={{ fontSize: '0.9rem' }}>
                            <i className="bi bi-file-earmark-pdf-fill"></i> View Resume
                          </a>
                        )}
                        {profile.portfolioLink && (
                          <a href={profile.portfolioLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline-dark rounded-pill px-3 d-flex align-items-center gap-2" style={{ fontSize: '0.9rem' }}>
                            <i className="bi bi-globe"></i> Portfolio
                          </a>
                        )}
                        {profile.githubLink && (
                          <a href={profile.githubLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline-dark rounded-pill px-3 d-flex align-items-center gap-2" style={{ fontSize: '0.9rem' }}>
                            <i className="bi bi-github"></i> GitHub
                          </a>
                        )}
                        {profile.linkedinLink && (
                          <a href={profile.linkedinLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline-dark rounded-pill px-3 d-flex align-items-center gap-2" style={{ fontSize: '0.9rem' }}>
                            <i className="bi bi-linkedin"></i> LinkedIn
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="modal-footer bg-light border-top-0 py-3 px-4">
              <button type="button" className="btn btn-secondary rounded-pill px-4 fw-medium" onClick={onHide}>Close</button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default StudentProfileModal;
