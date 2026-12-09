import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getMyCompanyProfileAPI, getCompanyInternshipsAPI } from '../services/api';
import { toast } from 'react-toastify';
import UpdateCompanyProfile from '../components/UpdateCompanyProfile';

const CompanyViewProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [internships, setInternships] = useState([]);
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      const res = await getMyCompanyProfileAPI(token);
      if (res.success) {
        setProfile(res.data);
      } else {
        toast.error(res.message || "Failed to load company profile.");
      }
      
      const internshipsRes = await getCompanyInternshipsAPI(token);
      if (internshipsRes.success) {
        setInternships(internshipsRes.data);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      toast.error("An error occurred while loading data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [navigate]);

  const getInitials = (name) => {
    if (!name) return 'CO';
    const words = name.trim().split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };
  
  const getLogoUrl = (path) => `http://localhost:5001${path.startsWith('/') ? path : '/' + path}`.replace(/\\/g, '/');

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
      <div className="d-flex flex-column justify-content-center align-items-center bg-light" style={{ minHeight: 'calc(100vh - 76px)' }}>
        <h3 className="text-muted mb-4 fw-bold">Company Profile Not Found</h3>
        <p className="text-secondary mb-4">It looks like you haven't completed your company profile yet.</p>
        <Link to="/complete-company-profile" className="btn btn-primary px-4 py-2 fw-semibold rounded-pill shadow-sm">
          Complete Profile Now
        </Link>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#f4f7f9', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      <div className="container py-4 py-md-5">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            
            {/* Back to Dashboard Button */}
            <div className="mb-4">
              <Link to="/company/dashboard" className="btn btn-link text-decoration-none text-secondary d-inline-flex align-items-center p-0 hover-text-primary fw-medium" style={{ transition: 'all 0.2s', fontSize: '0.95rem' }}>
                <i className="bi bi-arrow-left me-2"></i> Back to Dashboard
              </Link>
            </div>
            
            {/* MAIN PROFILE CARD */}
            <div className="card border-0 rounded-4 overflow-hidden mb-5 bg-white position-relative" style={{ boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.08)' }}>
              
              {/* --- HEADER SECTION --- */}
              <div className="position-relative">
                {/* Stunning Gradient Banner */}
                <div style={{ 
                  background: 'linear-gradient(135deg, #1e293b 0%, #3b82f6 50%, #0ea5e9 100%)', 
                  height: '180px', 
                  width: '100%' 
                }}></div>
                
                {/* Edit Button Positioned at Top Right */}
                <div className="position-absolute d-none d-sm-block" style={{ top: '24px', right: '32px' }}>
                  {/* Edit Button Positioned at Top Right */}
                  <button onClick={() => setShowUpdateModal(true)} className="btn bg-white px-4 py-2 rounded-pill fw-semibold shadow-sm d-flex align-items-center gap-2" style={{ color: '#1e3a8a', fontSize: '0.95rem', border: '1px solid #e0e7ff', transition: 'all 0.2s' }}>
                    <i className="bi bi-pencil-square text-primary fs-5"></i> Edit Profile
                  </button>
                </div>

                <div className="container-fluid px-4 px-md-5 position-relative">
                  <div className="d-flex flex-column flex-sm-row gap-4 mb-4">
                    
                    {/* Logo */}
                    <div className="position-relative" style={{ marginTop: '-75px' }}>
                      {profile.logo ? (
                        <img 
                          src={getLogoUrl(profile.logo)} 
                          alt="Company Logo" 
                          className="rounded-4 border border-4 border-white shadow bg-white" 
                          style={{ width: '150px', height: '150px', objectFit: 'contain', zIndex: 2 }}
                        />
                      ) : (
                        <div 
                          className="rounded-4 border border-4 border-white shadow bg-white d-flex align-items-center justify-content-center text-primary fw-bold"
                          style={{ width: '150px', height: '150px', fontSize: '3rem', zIndex: 2, backgroundColor: '#eff6ff' }}
                        >
                          {getInitials(profile.companyName)}
                        </div>
                      )}
                      {profile.verified && (
                        <div className="position-absolute bg-success text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '36px', height: '36px', bottom: '12px', right: '-12px', zIndex: 3, border: '3px solid white' }} title="Verified Company">
                          <i className="bi bi-check-lg fs-5"></i>
                        </div>
                      )}
                    </div>
                    
                    {/* Company Name & Basic Info */}
                    <div className="pt-sm-3 flex-grow-1">
                      <h1 className="fw-bolder mb-1 text-dark" style={{ fontSize: '2rem', letterSpacing: '-0.5px' }}>
                        {profile.companyName}
                      </h1>
                      <p className="text-secondary mb-2 d-flex align-items-center gap-2" style={{ fontSize: '1.05rem' }}>
                        <i className="bi bi-geo-alt-fill text-muted"></i> 
                        {profile.city}, {profile.state}
                      </p>
                      
                      {/* Mobile Edit Button */}
                      <button onClick={() => setShowUpdateModal(true)} className="btn bg-light px-4 py-2 mt-2 rounded-pill fw-semibold shadow-sm d-flex align-items-center justify-content-center gap-2 w-100 d-sm-none" style={{ color: '#1e3a8a', border: '1px solid #e2e8f0' }}>
                        <i className="bi bi-pencil-square text-primary fs-5"></i> Edit Profile
                      </button>
                    </div>

                    {/* Quick Stats/Badges */}
                    <div className="d-none d-lg-flex flex-column gap-2 pt-sm-3">
                      <span className="badge bg-primary bg-opacity-10 text-primary py-2 px-3 rounded-pill fw-medium border border-primary border-opacity-25 shadow-sm d-flex align-items-center gap-2">
                        <i className="bi bi-building fs-6"></i> {profile.industry}
                      </span>
                      <span className="badge bg-secondary bg-opacity-10 text-secondary py-2 px-3 rounded-pill fw-medium border border-secondary border-opacity-25 shadow-sm d-flex align-items-center gap-2">
                        <i className="bi bi-people-fill fs-6"></i> {profile.companySize?.includes('Employee') ? profile.companySize : `${profile.companySize} Employees`}
                      </span>
                    </div>

                  </div>
                </div>
              </div>

              <hr className="m-0 border-light" />

              {/* --- BODY SECTION --- */}
              <div className="p-4 p-md-5">
                <div className="row g-5">
                  
                  {/* Left Column (Main Content) */}
                  <div className="col-lg-7 col-xl-8">
                    <section className="mb-5">
                      <h4 className="fw-bold mb-4 d-flex align-items-center gap-2 text-dark" style={{ fontSize: '1.3rem' }}>
                        <i className="bi bi-info-square-fill text-primary"></i> About Company
                      </h4>
                      <div className="bg-light p-4 rounded-4 border border-light">
                        {profile.description ? (
                          <p className="mb-0 text-secondary" style={{ lineHeight: '1.7', whiteSpace: 'pre-wrap', fontSize: '1.05rem' }}>
                            {profile.description}
                          </p>
                        ) : (
                          <p className="mb-0 text-muted fst-italic">No description provided yet.</p>
                        )}
                      </div>
                    </section>

                    <section className="mb-5">
                      <h4 className="fw-bold mb-4 d-flex align-items-center gap-2 text-dark" style={{ fontSize: '1.3rem' }}>
                        <i className="bi bi-bar-chart-fill text-primary"></i> Company Overview
                      </h4>
                      <div className="row g-4">
                        <div className="col-sm-6 col-md-4">
                          <div className="d-flex align-items-start gap-3">
                            <div className="bg-light text-secondary rounded p-2 mt-1">
                              <i className="bi bi-building fs-5"></i>
                            </div>
                            <div>
                              <span className="d-block text-muted small fw-semibold mb-1 text-uppercase" style={{ letterSpacing: '0.5px' }}>Industry</span>
                              <span className="text-dark fw-medium fs-6">{profile.industry}</span>
                            </div>
                          </div>
                        </div>
                        <div className="col-sm-6 col-md-4">
                          <div className="d-flex align-items-start gap-3">
                            <div className="bg-light text-secondary rounded p-2 mt-1">
                              <i className="bi bi-people-fill fs-5"></i>
                            </div>
                            <div>
                              <span className="d-block text-muted small fw-semibold mb-1 text-uppercase" style={{ letterSpacing: '0.5px' }}>Company Size</span>
                              <span className="text-dark fw-medium fs-6">{profile.companySize?.includes('Employee') ? profile.companySize : `${profile.companySize} Employees`}</span>
                            </div>
                          </div>
                        </div>
                        <div className="col-sm-6 col-md-4">
                          <div className="d-flex align-items-start gap-3">
                            <div className="bg-light text-secondary rounded p-2 mt-1">
                              <i className="bi bi-calendar-event fs-5"></i>
                            </div>
                            <div>
                              <span className="d-block text-muted small fw-semibold mb-1 text-uppercase" style={{ letterSpacing: '0.5px' }}>Founded</span>
                              <span className="text-dark fw-medium fs-6">{profile.foundedYear || 'Not specified'}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    <section className="mb-4">
                       <h4 className="fw-bold mb-4 d-flex align-items-center gap-2 text-dark" style={{ fontSize: '1.3rem' }}>
                        <i className="bi bi-diagram-3-fill text-primary"></i> Contact Person
                      </h4>
                      <div className="d-flex align-items-center gap-3 p-3 bg-white rounded-4 border shadow-sm">
                         <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '56px', height: '56px' }}>
                           <i className="bi bi-person-badge fs-3"></i>
                         </div>
                         <div>
                            <h5 className="mb-1 fw-bold text-dark">{profile.hrName}</h5>
                            <p className="mb-0 text-muted small">Human Resources / Hiring Manager</p>
                         </div>
                      </div>
                    </section>
                  </div>

                  {/* Right Column (Sidebar Details) */}
                  <div className="col-lg-5 col-xl-4">
                    <div className="bg-white rounded-4 p-4 border shadow-sm">
                      <h5 className="fw-bold mb-4 border-bottom pb-3 text-dark">Contact Info</h5>
                      
                      <ul className="list-unstyled mb-0 d-flex flex-column gap-4">

                        <li className="d-flex align-items-start gap-3">
                          <div className="bg-light text-secondary rounded p-2 mt-1">
                            <i className="bi bi-envelope-fill fs-5"></i>
                          </div>
                          <div>
                            <span className="d-block text-muted small fw-semibold mb-1 text-uppercase" style={{ letterSpacing: '0.5px' }}>Email</span>
                            <a href={`mailto:${profile.user?.email}`} className="text-decoration-none text-primary fw-medium" style={{ wordBreak: 'break-all' }}>
                              {profile.user?.email}
                            </a>
                          </div>
                        </li>

                        <li className="d-flex align-items-start gap-3">
                          <div className="bg-light text-secondary rounded p-2 mt-1">
                            <i className="bi bi-telephone-fill fs-5"></i>
                          </div>
                          <div>
                            <span className="d-block text-muted small fw-semibold mb-1 text-uppercase" style={{ letterSpacing: '0.5px' }}>Phone</span>
                            <span className="text-dark fw-medium fs-6">{profile.mobile}</span>
                          </div>
                        </li>

                        {profile.website && (
                          <li className="d-flex align-items-start gap-3">
                            <div className="bg-light text-secondary rounded p-2 mt-1">
                              <i className="bi bi-globe fs-5"></i>
                            </div>
                            <div>
                              <span className="d-block text-muted small fw-semibold mb-1 text-uppercase" style={{ letterSpacing: '0.5px' }}>Website</span>
                              <a href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} target="_blank" rel="noopener noreferrer" className="text-decoration-none text-primary fw-medium d-inline-flex align-items-center gap-1" style={{ wordBreak: 'break-all' }}>
                                {profile.website.replace(/^https?:\/\//, '')} <i className="bi bi-box-arrow-up-right small"></i>
                              </a>
                            </div>
                          </li>
                        )}

                        {profile.linkedin && (
                          <li className="d-flex align-items-start gap-3">
                            <div className="bg-light text-secondary rounded p-2 mt-1">
                              <i className="bi bi-linkedin fs-5"></i>
                            </div>
                            <div>
                              <span className="d-block text-muted small fw-semibold mb-1 text-uppercase" style={{ letterSpacing: '0.5px' }}>LinkedIn</span>
                              <a href={profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`} target="_blank" rel="noopener noreferrer" className="text-decoration-none text-primary fw-medium d-inline-flex align-items-center gap-1" style={{ wordBreak: 'break-all' }}>
                                View Profile <i className="bi bi-box-arrow-up-right small"></i>
                              </a>
                            </div>
                          </li>
                        )}

                      </ul>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      <UpdateCompanyProfile 
        show={showUpdateModal} 
        onHide={() => setShowUpdateModal(false)} 
        profile={profile} 
        onUpdateSuccess={fetchProfile} 
      />
    </div>
    );
};

export default CompanyViewProfile;
