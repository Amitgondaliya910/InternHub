import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  getInternshipByIdAPI, 
  getSimilarInternshipsAPI, 
  applyForInternshipAPI, 
  toggleSaveInternshipAPI,
  uploadResumeAPI,
  deleteResumeAPI
} from '../services/api';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import StudentNavbar from '../components/StudentNavbar';
import '../styles/InternshipDetails.css';

const formatDate = (dateString) => {
  if (!dateString) return 'Not specified';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const getTimeAgo = (dateString) => {
  if (!dateString) return '';
  const now = new Date();
  const postedDate = new Date(dateString);
  const diffInHours = Math.floor((now - postedDate) / (1000 * 60 * 60));
  
  if (diffInHours < 24) {
    return `${diffInHours} hours ago`;
  } else {
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  }
};

const InternshipDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [internship, setInternship] = useState(null);
  const [companyProfile, setCompanyProfile] = useState(null);
  const [similarInternships, setSimilarInternships] = useState([]);
  
  const [loading, setLoading] = useState(true);
  
  const [isSaved, setIsSaved] = useState(false);
  const [isApplied, setIsApplied] = useState(false);
  const [applying, setApplying] = useState(false);
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [studentResume, setStudentResume] = useState(null);
  const [resumeUpdatedAt, setResumeUpdatedAt] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const fileInputRef = React.useRef(null);

  const isLoggedIn = !!localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const userRole = userStr ? JSON.parse(userStr).role : null;

  useEffect(() => {
    fetchInternshipDetails();
    fetchSimilarInternships();
    window.scrollTo(0, 0);
  }, [id]);

  const handleBack = () => {
    if (location.state?.from === "student") {
      navigate("/student/internships", { state: { preserveFilters: true } });
    } else if (location.state?.from === "public") {
      navigate("/internships", { state: { preserveFilters: true } });
    } else {
      navigate(-1);
    }
  };

  const fetchInternshipDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await getInternshipByIdAPI(id, token || null);
      if (res.success) {
        setInternship(res.data);
        setCompanyProfile(res.data.companyProfile || {});
        setIsSaved(res.data.isSaved || false);
        setIsApplied(res.data.isApplied || false);
        setStudentResume(res.data.studentResume || null);
        setResumeUpdatedAt(res.data.resumeUpdatedAt || null);
      } else {
        toast.error("Failed to load internship details");
        navigate('/internships');
      }
    } catch (err) {
      toast.error("Error loading internship");
      navigate('/internships');
    } finally {
      setLoading(false);
    }
  };

  const fetchSimilarInternships = async () => {
    try {
      const res = await getSimilarInternshipsAPI(id);
      if (res.success) {
        setSimilarInternships(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch similar internships");
    }
  };

  const handleApplyClick = async () => {
    if (!isLoggedIn || userRole !== 'student') {
      setShowAuthModal(true);
      return;
    }
    
    if (isApplied) return;

    // Profile Completion Check
    const userStr = localStorage.getItem('user');
    let profileCompleted = false;
    if (userStr) {
      const user = JSON.parse(userStr);
      profileCompleted = user.profileCompleted;
    }
    
    if (!profileCompleted) {
      toast.error('Please complete your profile first before applying.');
      return;
    }

    // Resume Check
    if (!studentResume) {
      toast.error('Please upload your resume before applying. You can upload it below.');
      return;
    }

    // Deadline Check
    if (internship.applicationDeadline) {
      if (new Date(internship.applicationDeadline) < new Date()) {
        toast.error("Application deadline has passed for this internship.");
        return;
      }
    }

    try {
      setApplying(true);
      const token = localStorage.getItem('token');
      const res = await applyForInternshipAPI(id, token);
      if (res.success) {
        setIsApplied(true);
        toast.success("Application Sent Successfully!");
      } else {
        toast.error(res.message || "Failed to apply for internship");
      }
    } catch (err) {
      toast.error(err.message || "An error occurred while applying");
    } finally {
      setApplying(false);
    }
  };

  const handleSaveClick = async () => {
    if (!isLoggedIn || userRole !== 'student') {
      setShowAuthModal(true);
      return;
    }

    // Optimistic Update
    const previousState = isSaved;
    setIsSaved(!isSaved);

    try {
      const token = localStorage.getItem('token');
      const res = await toggleSaveInternshipAPI(id, token);
      if (res.success) {
        if (res.isSaved) toast.success("Internship saved");
        else toast.success("Internship removed from saved");
      } else {
        setIsSaved(previousState);
        toast.error("Failed to save internship");
      }
    } catch (err) {
      setIsSaved(previousState);
      toast.error("Failed to save internship");
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are allowed');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size should not exceed 5MB');
      return;
    }

    try {
      setUploadingResume(true);
      const formData = new FormData();
      formData.append('resume', file);
      const token = localStorage.getItem('token');
      const res = await uploadResumeAPI(formData, token);
      
      if (res.success) {
        toast.success(res.message);
        setStudentResume(res.resumeUrl);
        setResumeUpdatedAt(new Date().toISOString());
      } else {
        toast.error(res.message || "Failed to upload resume");
      }
    } catch (err) {
      toast.error(err.message || "Error uploading resume");
    } finally {
      setUploadingResume(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleResumeDelete = async () => {
    if (!window.confirm("Are you sure you want to remove your resume?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await deleteResumeAPI(token);
      if (res.success) {
        toast.success(res.message);
        setStudentResume(null);
        setResumeUpdatedAt(null);
      } else {
        toast.error(res.message || "Failed to delete resume");
      }
    } catch (err) {
      toast.error("Error deleting resume");
    }
  };

  if (loading) {
    return (
      <div className="id-page-wrapper">
        {isLoggedIn && userRole === 'student' ? <StudentNavbar /> : <Navbar />}
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!internship) return null;

  const parseText = (text) => {
    if (!text) return [];
    return text.split('\n').filter(line => line.trim().length > 0);
  };
  const respList = parseText(internship.responsibilities);

  let NavbarComponent;
  if (location.state?.from === 'public') {
    NavbarComponent = <Navbar />;
  } else if (location.state?.from === 'student') {
    NavbarComponent = <StudentNavbar />;
  } else {
    NavbarComponent = (isLoggedIn && userRole === 'student') ? <StudentNavbar /> : <Navbar />;
  }

  const locationDisplay = internship.workType === 'remote' ? 'Remote' : (internship.location || `${companyProfile.city || ''}, ${companyProfile.state || ''}`.replace(/^, | , $/g, ''));

  return (
    <div className="id-page-wrapper">
      {NavbarComponent}
      
      <div className="id-container mt-4">
        
        <button onClick={handleBack} className="btn btn-link id-back-link p-0">
          <i className="bi bi-arrow-left"></i> {(location.state?.from === 'student' || location.state?.from === 'public') ? 'Back to Internships' : 'Back to My Applications'}
        </button>

        {/* Unified Page Container */}
        <div className="id-main-page-card">

          {/* Top Header Section (Photo Left) */}
          <div className="id-header-section">
            {companyProfile.logo ? (
              <img className="id-company-logo" src={companyProfile.logo} alt={companyProfile.companyName} />
            ) : (
              <div className="id-logo-placeholder">
                {companyProfile.companyName ? companyProfile.companyName.charAt(0).toUpperCase() : 'C'}
              </div>
            )}
            
            <div className="id-header-content">
              <div className="id-title-area">
                <h1>
                  {internship.title}
                  {internship.status === 'Posted' && (
                    <span className={`id-status-badge ms-3 ${internship.hiringBadge === 'Urgent Hiring' ? 'id-status-urgent' : ''}`}>
                       <span className="dot"></span> {internship.hiringBadge || 'Actively Hiring'}
                    </span>
                  )}
                  {internship.status === 'Closed' && (
                    <span className="id-status-badge id-status-closed ms-3">
                      <span className="dot"></span> Closed
                    </span>
                  )}
                </h1>
              </div>
              <div className="id-company-name">
                <i className="bi bi-building"></i> {companyProfile.companyName || 'Company Name'}
              </div>
            </div>
          </div>

          {/* Info Grid */}
          {/* Info Grid */}
          <div className="id-info-grid mt-4">
            <div className="id-info-item">
              <div className="id-info-icon"><i className="bi bi-geo-alt"></i></div>
              <div className="id-info-text">
                <span className="id-info-label">Location</span>
                <span className="id-info-value">{locationDisplay}</span>
              </div>
            </div>
            <div className="id-info-item">
              <div className="id-info-icon"><i className="bi bi-cash-stack"></i></div>
              <div className="id-info-text">
                <span className="id-info-label">Stipend</span>
                <span className="id-info-value">{internship.stipendType === 'unpaid' ? 'Unpaid' : `₹${internship.stipendAmount}/mo`}</span>
              </div>
            </div>
            <div className="id-info-item">
              <div className="id-info-icon"><i className="bi bi-house-door"></i></div>
              <div className="id-info-text">
                <span className="id-info-label">Work Type</span>
                <span className="id-info-value text-capitalize">{internship.workType || 'Remote'}</span>
                {internship.workType === 'hybrid' && (
                  <span className="text-muted mt-1" style={{ fontSize: '0.8rem', lineHeight: '1.2' }}>
                    {internship.hybridOnsiteDays && internship.hybridRemoteDays 
                      ? `${internship.hybridOnsiteDays} onsite, ${internship.hybridRemoteDays} remote${internship.hybridScheType ? ` (${internship.hybridScheType})` : ''}`
                      : 'Schedule not specified'}
                  </span>
                )}
              </div>
            </div>
            <div className="id-info-item">
              <div className="id-info-icon"><i className="bi bi-hourglass-split"></i></div>
              <div className="id-info-text">
                <span className="id-info-label">Duration</span>
                <span className="id-info-value">{internship.duration ? `${String(internship.duration).replace(/months?/i, '').trim()} Months` : 'N/A'}</span>
              </div>
            </div>
            <div className="id-info-item">
              <div className="id-info-icon"><i className="bi bi-clock"></i></div>
              <div className="id-info-text">
                <span className="id-info-label">Type</span>
                <span className="id-info-value text-capitalize">{internship.internshipType || 'Full-Time'}</span>
              </div>
            </div>
            <div className="id-info-item">
              <div className="id-info-icon"><i className="bi bi-diagram-3"></i></div>
              <div className="id-info-text">
                <span className="id-info-label">Category</span>
                <span className="id-info-value">{internship.category || 'Not specified'}</span>
              </div>
            </div>
            <div className="id-info-item">
              <div className="id-info-icon"><i className="bi bi-briefcase"></i></div>
              <div className="id-info-text">
                <span className="id-info-label">Experience</span>
                <span className="id-info-value">{internship.experience || 'Fresher'}</span>
              </div>
            </div>
            <div className="id-info-item">
              <div className="id-info-icon"><i className="bi bi-people"></i></div>
              <div className="id-info-text">
                <span className="id-info-label">Openings</span>
                <span className="id-info-value">{internship.openings || 'Not specified'}</span>
              </div>
            </div>
            <div className="id-info-item">
              <div className="id-info-icon"><i className="bi bi-calendar-event"></i></div>
              <div className="id-info-text">
                <span className="id-info-label">Apply By</span>
                <span className="id-info-value">{internship.applicationDeadline ? formatDate(internship.applicationDeadline) : 'No Deadline'}</span>
              </div>
            </div>
          </div>



          {/* About Internship */}
          <div>
            <h2 className="id-section-title"><i className="bi bi-file-earmark-text"></i> About Internship</h2>
            <div className="id-text-body mb-4 id-section-content" style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>{internship.aboutInternship}</div>
          </div>

          {respList.length > 0 && (
            <>
              <div className="id-divider"></div>
              <div>
                <h2 className="id-section-title"><i className="bi bi-bullseye"></i> What You'll Work On</h2>
                <div className="id-tasks-container id-section-content">
                  {respList.map((item, index) => {
                    const cleanItem = item.replace(/^[•\-\*]\s*/, '');
                    return (
                      <div key={index} className="id-task-item">
                        <i className="bi bi-arrow-right-short id-task-icon"></i>
                        <div className="id-task-text" style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>{cleanItem}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {internship.skills && internship.skills.length > 0 && (
            <>
              <div className="id-divider"></div>
              <div>
                <h2 className="id-section-title"><i className="bi bi-tools"></i> Required Skills</h2>
                <div className="id-section-content">
                  <div className="id-chip-group">
                    {internship.skills.map((skill, index) => (
                      <span key={index} className="id-skill-chip">{skill}</span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
          
          {/* Eligible Courses */}
          <>
            <div className="id-divider"></div>
            <h2 className="id-section-title"><i className="bi bi-mortarboard"></i> Eligible Courses</h2>
            <div className="id-courses-list mb-4 id-section-content">
              {internship.eligibleCourses && internship.eligibleCourses.length > 0 ? (
                internship.eligibleCourses.map((course, index) => (
                  <div key={index} className="id-course-item"><i className="bi bi-check2-circle text-primary"></i> {course}</div>
                ))
              ) : (
                <div className="id-course-item text-muted"><i className="bi bi-info-circle"></i> Not specified</div>
              )}
            </div>
          </> 

          {internship.perks && internship.perks.length > 0 && (
            <>
              <div className="id-divider"></div>
              <div>
                <h2 className="id-section-title"><i className="bi bi-gift"></i> Perks & Benefits</h2>
                <div className="id-chip-group mb-4 id-section-content">
                  {internship.perks.map((perk, index) => {
                    let icon = "bi-star";
                    const p = perk.toLowerCase();
                    if (p.includes('cert')) icon = "bi-award";
                    if (p.includes('lor') || p.includes('recommendation')) icon = "bi-envelope-paper";
                    if (p.includes('ppo') || p.includes('placement')) icon = "bi-briefcase";
                    if (p.includes('day')) icon = "bi-calendar-event";
                    if (p.includes('bonus') || p.includes('cash') || p.includes('stipend') || p.includes('allowance')) icon = "bi-cash-coin";
                    if (p.includes('mentor') || p.includes('guide')) icon = "bi-person-video3";
                    if (p.includes('remote') || p.includes('home')) icon = "bi-house-door";
                    if (p.includes('flex')) icon = "bi-clock-history";
                    
                    return (
                      <span key={index} className="id-benefit-chip">
                        <i className={`bi ${icon} text-primary`}></i> {perk}
                      </span>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Optional Sections if they exist */}
          {internship.eligibility && (
            <>
              <div className="id-divider"></div>
              <div>
                <h2 className="id-section-title">Eligibility</h2>
                <div className="id-text-body">{internship.eligibility}</div>
              </div>
            </>
          )}

          {internship.preferredQualifications && (
            <>
              <div className="id-divider"></div>
              <div>
                <h2 className="id-section-title">Preferred Qualifications</h2>
                <div className="id-text-body">{internship.preferredQualifications}</div>
              </div>
            </>
          )}

          {internship.whatYouWillLearn && (
            <>
              <div className="id-divider"></div>
              <div>
                <h2 className="id-section-title">What You'll Learn</h2>
                <div className="id-text-body" style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>{internship.whatYouWillLearn}</div>
              </div>
            </>
          )}

          {/* Company Overview */}
          {companyProfile && (
            <>
              <div className="id-divider"></div>
              <div>
                <h2 className="id-section-title">Company Overview</h2>
                
                <div className="id-company-overview-card">
                  {companyProfile.description && (
                    <div className="id-company-overview-text" style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                      {companyProfile.description}
                    </div>
                  )}
                  
                  <div className="id-company-overview-meta">
                    {companyProfile.industry && (
                      <div className="id-overview-tag">
                        <i className="bi bi-briefcase"></i> {companyProfile.industry}
                      </div>
                    )}
                    {companyProfile.companySize && (
                      <div className="id-overview-tag">
                        <i className="bi bi-people"></i> {companyProfile.companySize}
                      </div>
                    )}
                    {companyProfile.website && (
                      <a href={companyProfile.website.startsWith('http') ? companyProfile.website : `https://${companyProfile.website}`} target="_blank" rel="noopener noreferrer" className="id-overview-link">
                        <i className="bi bi-globe"></i> Visit Website
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Application Flow Section */}
          {isLoggedIn && userRole === 'student' && (
            <>
              <div className="id-divider"></div>
              <div className="id-resume-section p-4 rounded-4" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
                <h4 className="fw-bold mb-2" style={{ color: '#1e293b' }}>Application Resume</h4>
                
                {studentResume ? (
                  <>
                    <p className="text-muted mb-3" style={{ fontSize: '0.95rem' }}>Your resume will be shared with the company when you apply.</p>
                    <div className="d-flex align-items-center justify-content-between p-3 rounded-3 flex-wrap gap-3" style={{ backgroundColor: 'white', border: '1px solid #e2e8f0' }}>
                      <div className="d-flex align-items-center gap-3">
                        <div className="d-flex align-items-center justify-content-center rounded-circle" style={{ width: '40px', height: '40px', backgroundColor: '#dcfce7', color: '#16a34a' }}>
                          <i className="bi bi-check-lg" style={{ fontSize: '1.2rem' }}></i>
                        </div>
                        <div>
                          <div className="fw-semibold text-dark d-flex align-items-center gap-2">
                            Resume Uploaded
                            <a href={studentResume.startsWith('http') ? studentResume : `http://localhost:5001/${studentResume.replace(/\\/g, '/')}`} 
                               target="_blank" 
                               rel="noopener noreferrer" 
                               className="text-decoration-none d-inline-flex align-items-center gap-1 text-primary" 
                               style={{ 
                                 fontSize: '0.85rem', 
                                 fontWeight: 500,
                                 marginLeft: '4px'
                               }}>
                              <i className="bi bi-box-arrow-up-right"></i> View
                            </a>
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                            Uploaded on {formatDate(resumeUpdatedAt || new Date())}
                          </div>
                        </div>
                      </div>
                      <div className="d-flex gap-2">
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleResumeUpload} 
                          accept=".pdf" 
                          style={{ display: 'none' }} 
                        />
                        <button 
                          onClick={() => fileInputRef.current?.click()} 
                          className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 px-3 py-1.5"
                          disabled={uploadingResume}
                          style={{borderColor: '#cbd5e1', color: '#475569', fontWeight: 500}}
                        >
                          {uploadingResume ? <span className="spinner-border spinner-border-sm"></span> : <i className="bi bi-arrow-repeat"></i>} Replace
                        </button>
                        <button onClick={handleResumeDelete} className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 px-3 py-1.5" style={{borderColor: '#fca5a5', color: '#ef4444', fontWeight: 500}}>
                          <i className="bi bi-trash"></i> Remove
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-muted mb-3" style={{ fontSize: '0.95rem' }}>A resume is required before applying.</p>
                    <div className="text-center p-4 rounded-3 border-dashed" style={{ backgroundColor: 'white', border: '2px dashed #cbd5e1' }}>
                      <div className="mb-2 text-muted">
                        <i className="bi bi-file-earmark-x" style={{ fontSize: '2rem', opacity: '0.5' }}></i>
                      </div>
                      <h6 className="fw-semibold text-dark mb-1">No resume uploaded</h6>
                      <p className="text-muted mb-3" style={{ fontSize: '0.85rem' }}>Upload a PDF of your resume to apply.</p>
                      
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleResumeUpload} 
                        accept=".pdf" 
                        style={{ display: 'none' }} 
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()} 
                        className="btn btn-primary d-inline-flex align-items-center gap-2"
                        disabled={uploadingResume}
                      >
                        {uploadingResume ? (
                          <><span className="spinner-border spinner-border-sm"></span> Uploading...</>
                        ) : (
                          <><i className="bi bi-upload"></i> Upload Resume</>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="id-action-row d-flex align-items-center gap-3">
            <button onClick={handleSaveClick} className={`id-btn-save ${isSaved ? 'saved' : ''} px-4`} style={{height: '48px', minWidth: '120px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center'}}>
              <i className={`bi ${isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'}`}></i> {isSaved ? 'Saved' : 'Save'}
            </button>
            
            {isLoggedIn && userRole === 'student' ? (() => {
              const isExpired = internship.status === 'Expired' || (internship.applicationDeadline && new Date(internship.applicationDeadline) < new Date());
              const isClosed = internship.status === 'Closed';
              const isFull = internship.status === 'Full';
              return (
              <button 
                onClick={handleApplyClick}
                disabled={isApplied || applying || isClosed || isExpired || isFull || !studentResume}
                className={`id-btn-apply ${isApplied ? 'applied' : ''} ${(!studentResume && !isApplied) || isExpired || isFull ? 'disabled-apply' : ''} flex-grow-1`}
                style={(!studentResume && !isApplied) || isExpired || isFull ? { backgroundColor: '#e2e8f0', color: '#64748b', borderColor: '#e2e8f0', height: '48px' } : { height: '48px' }}
              >
                {applying ? (
                  <><span className="spinner-border spinner-border-sm"></span> Applying...</>
                ) : isApplied ? (
                  <><i className="bi bi-check-circle-fill"></i> Applied Successfully</>
                ) : isClosed ? (
                  'Closed'
                ) : isFull ? (
                  'Internship Full'
                ) : isExpired ? (
                  'Expired'
                ) : !studentResume ? (
                  <><i className="bi bi-lock-fill"></i> Upload Resume to Apply</>
                ) : (
                  'Apply Now'
                )}
              </button>
            );})() : (() => {
              const isExpired = internship.status === 'Expired' || (internship.applicationDeadline && new Date(internship.applicationDeadline) < new Date());
              const isClosed = internship.status === 'Closed';
              const isFull = internship.status === 'Full';
              return (
              <button 
                onClick={handleApplyClick}
                disabled={isClosed || isExpired || isFull}
                className="id-btn-apply flex-grow-1"
                style={isExpired || isFull ? { backgroundColor: '#e2e8f0', color: '#64748b', borderColor: '#e2e8f0', height: '48px' } : { height: '48px' }}
              >
                {isClosed ? 'Closed' : isFull ? 'Internship Full' : isExpired ? 'Expired' : 'Apply Now'}
              </button>
            );})()}
          </div>

          {/* Similar Internships */}
          {similarInternships && similarInternships.length > 0 && (
            <>
              <div className="id-divider"></div>
              <div>
                <h2 className="id-section-title">Similar Internships</h2>
                <div className="d-flex flex-column gap-3 mt-3">
                {similarInternships.slice(0, 3).map(sim => (
                  <Link key={sim._id} to={`/internships/${sim._id}`} className="text-decoration-none">
                    <div className="id-sim-card">
                      
                      {sim.companyLogo ? (
                        <img className="id-sim-logo" src={sim.companyLogo} alt={sim.companyName || 'logo'} />
                      ) : (
                        <div className="id-sim-logo-placeholder">
                          {sim.logoLetter || (sim.companyName ? sim.companyName.charAt(0).toUpperCase() : 'C')}
                        </div>
                      )}
                      
                      <div className="id-sim-content">
                        <div className="id-sim-title">{sim.title}</div>
                        <div className="id-sim-meta">
                          <span><i className="bi bi-building text-primary"></i> {sim.companyName || 'Company'}</span>
                          <span className="text-muted opacity-50">•</span>
                          <span><i className="bi bi-geo-alt text-danger"></i> {sim.location || 'Remote'}</span>
                          {/* Handle Unpaid or amount-based stipend */}
                          {(sim.stipendType || sim.stipendAmount) && (
                            <>
                              <span className="text-muted opacity-50">•</span>
                              <span className="text-success fw-semibold">
                                <i className="bi bi-cash-stack"></i>{' '}
                                {sim.stipendType === 'unpaid' 
                                  ? 'Unpaid' 
                                  : sim.stipendType === 'performance' 
                                    ? 'Performance Based' 
                                    : `₹${sim.stipendAmount}/mo`}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="id-sim-action">
                        <i className="bi bi-arrow-right-circle-fill"></i>
                      </div>

                    </div>
                  </Link>
                ))}
              </div>
              </div>
            </>
          )}

        </div>
      </div>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="modal-backdrop fade show" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}></div>
      )}
      <div className={`modal fade ${showAuthModal ? 'show d-block' : ''}`} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg" style={{borderRadius: '16px'}}>
            
            {/* Modal Header */}
            <div className="modal-header border-0 align-items-center pb-0" style={{ padding: '1.25rem 1.5rem' }}>
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-lock-fill text-primary" style={{ fontSize: '1.25rem' }}></i>
                <h5 className="modal-title fw-bold m-0" style={{ fontSize: '1.15rem' }}>Student Login Required</h5>
              </div>
              <button type="button" className="btn-close shadow-none" onClick={() => setShowAuthModal(false)}></button>
            </div>
            
            {/* Modal Body */}
            <div className="modal-body text-center px-4 pb-4">
              <div className="mb-4 mt-2">
                <i className="bi bi-person-badge text-secondary" style={{ fontSize: '4rem', opacity: '0.8' }}></i>
              </div>
              
              <h4 className="fw-bold mb-3">Want to apply or save?</h4>
              
              <p className="text-muted mb-4 px-2" style={{ fontSize: '0.95rem' }}>
                You need to have a student account to apply for internships or save them for later.
              </p>
              
              <div className="d-flex flex-column gap-3">
                <button 
                  className="btn btn-primary fw-semibold py-2" 
                  style={{ borderRadius: '8px', fontSize: '1rem', backgroundColor: '#2563eb', border: 'none' }}
                  onClick={() => navigate(`/login?redirect=/internships/${id}`)}
                >
                  Log In to Apply
                </button>
                <button 
                  className="btn fw-semibold py-2" 
                  style={{ borderRadius: '8px', fontSize: '1rem', backgroundColor: 'white', border: '1px solid #d1d5db', color: '#111827' }}
                  onClick={() => navigate(`/signup/student`)}
                >
                  Create Student Account
                </button>
                <button 
                  className="btn text-muted mt-1 shadow-none"
                  onClick={() => setShowAuthModal(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
            
          </div>
        </div>
      </div>

    </div>
  );
};

export default InternshipDetails;
