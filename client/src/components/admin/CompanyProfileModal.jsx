import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getCompanyProfileByIdAPI } from '../../services/api';

const CompanyProfileModal = ({ show, onHide, companyId }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!show || !companyId) return;

    const fetchCompany = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await getCompanyProfileByIdAPI(companyId, token);
        if (res.success) {
          setProfile(res.data);
        } else {
          setError("Failed to load company profile.");
        }
      } catch (err) {
        console.error("Error fetching company details:", err);
        setError("Failed to load company profile.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchCompany();
  }, [show, companyId]);

  const getInitials = (name) => {
    if (!name) return 'C';
    return name.substring(0, 2).toUpperCase();
  };
  
  const getLogoUrl = (path) => {
    if (!path) return null;
    return `http://localhost:5001${path.startsWith('/') ? path : '/' + path}`.replace(/\\/g, '/');
  };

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
                  {/* Banner */}
                  <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #3b82f6 50%, #0ea5e9 100%)', height: '140px', width: '100%' }}></div>
                </div>
                
                <div className="px-4 px-md-5 pb-4 bg-white">
                  <div className="d-flex flex-column flex-sm-row gap-4 align-items-sm-end mb-4">
                    {/* Logo */}
                    <div className="position-relative flex-shrink-0" style={{ marginTop: '-50px' }}>
                      {profile.logo ? (
                        <img 
                          src={getLogoUrl(profile.logo)} 
                          alt="Company Logo" 
                          className="rounded-4 border border-4 border-white shadow-sm bg-white" 
                          style={{ width: '110px', height: '110px', objectFit: 'contain', padding: '5px' }}
                        />
                      ) : (
                        <div 
                          className="rounded-4 border border-4 border-white shadow-sm bg-light d-flex align-items-center justify-content-center text-primary fw-bold"
                          style={{ width: '110px', height: '110px', fontSize: '2.5rem' }}
                        >
                          {getInitials(profile.companyName)}
                        </div>
                      )}
                    </div>
                    
                    {/* Name and Location */}
                    <div className="pb-sm-1 flex-grow-1">
                      <h2 className="fw-bolder mb-1 text-dark" style={{ letterSpacing: '-0.5px' }}>
                        {profile.companyName}
                      </h2>
                      <p className="text-secondary mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
                        <i className="bi bi-geo-alt-fill text-muted"></i> 
                        {profile.city}{profile.state ? `, ${profile.state}` : ''}
                      </p>
                    </div>
                  </div>

                  {/* 4 Detail Boxes */}
                  <div className="row g-3">
                    <div className="col-6 col-md-3">
                      <div className="bg-light rounded-3 p-3 h-100 d-flex flex-column justify-content-center">
                        <div className="text-muted mb-1" style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Industry</div>
                        <div className="fw-bold text-dark d-flex align-items-center gap-2" style={{ fontSize: '0.95rem' }}>
                          <i className="bi bi-briefcase text-primary opacity-75"></i>
                          <span className="text-truncate">{profile.industry || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="bg-light rounded-3 p-3 h-100 d-flex flex-column justify-content-center">
                        <div className="text-muted mb-1" style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Size</div>
                        <div className="fw-bold text-dark d-flex align-items-center gap-2" style={{ fontSize: '0.95rem' }}>
                          <i className="bi bi-people text-primary opacity-75"></i>
                          <span className="text-truncate">{profile.companySize || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="bg-light rounded-3 p-3 h-100 d-flex flex-column justify-content-center">
                        <div className="text-muted mb-1" style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Founded</div>
                        <div className="fw-bold text-dark d-flex align-items-center gap-2" style={{ fontSize: '0.95rem' }}>
                          <i className="bi bi-calendar-event text-primary opacity-75"></i>
                          <span>{profile.foundedYear || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="bg-light rounded-3 p-3 h-100 d-flex flex-column justify-content-center">
                        <div className="text-muted mb-1" style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Website</div>
                        <div className="fw-bold text-dark d-flex align-items-center gap-2" style={{ fontSize: '0.95rem' }}>
                          <i className="bi bi-globe text-primary opacity-75"></i>
                          {profile.website ? (
                            <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-decoration-none text-truncate d-block">Link</a>
                          ) : (
                            <span>N/A</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <hr className="m-0 border-opacity-25" style={{ borderColor: '#cbd5e1' }} />

                <div className="px-4 px-md-5 py-4 bg-white">
                  {/* Description Section */}
                  {profile.description && (
                    <div className="mb-4">
                      <h6 className="fw-bold mb-2 text-uppercase text-muted" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>About Company</h6>
                      <p className="mb-0 text-dark" style={{ lineHeight: '1.6', fontSize: '0.95rem', whiteSpace: 'pre-wrap' }}>
                        {profile.description}
                      </p>
                    </div>
                  )}

                  {/* Contact Section */}
                  <div className="mb-4">
                    <h6 className="fw-bold mb-3 text-uppercase text-muted" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>Contact Information</h6>
                    <div className="p-3 border rounded-3 bg-light">
                      <div className="d-flex align-items-center mb-2">
                        <i className="bi bi-envelope-fill text-muted me-3 fs-5"></i>
                        <div>
                          <p className="mb-0 text-dark fw-medium" style={{ fontSize: '0.95rem' }}>{profile.user?.email || "N/A"}</p>
                        </div>
                      </div>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-telephone-fill text-muted me-3 fs-5"></i>
                        <div>
                          <p className="mb-0 text-dark fw-medium" style={{ fontSize: '0.95rem' }}>{profile.mobile || "N/A"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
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

export default CompanyProfileModal;
