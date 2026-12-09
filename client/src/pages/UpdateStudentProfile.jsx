import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { completeStudentProfileAPI, getMyProfileAPI } from '../services/api';

const UpdateStudentProfileModal = ({ show, onClose, onUpdateSuccess }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', mobile: '', city: '', state: '',
    collegeName: '', degree: '', branch: '', currentYear: '', graduationYear: '',
    experience: '', skills: [], bio: '', preferredType: '',
    github: '', linkedin: '', portfolio: '', avatar: null, resume: null
  });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [resumeName, setResumeName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [skillInput, setSkillInput] = useState('');
  const [touched, setTouched] = useState({});
  const [fileErrors, setFileErrors] = useState({});

  useEffect(() => {
    if (!show) {
      setCurrentStep(1);
      return;
    }

    const fetchExistingProfile = async () => {
      setIsFetching(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await getMyProfileAPI(token);
        if (res.success && res.data) {
          const profile = res.data;
          setFormData({
            firstName: profile.firstName || '',
            lastName: profile.lastName || '',
            email: profile.email || profile.user?.email || '',
            mobile: profile.mobile || '',
            city: profile.city || '',
            state: profile.state || '',
            collegeName: profile.collegeName || '',
            degree: profile.degree || '',
            branch: profile.branch || '',
            currentYear: profile.currentYear || '',
            graduationYear: profile.graduationYear || '',
            experience: profile.experience || '',
            skills: profile.skills || [],
            bio: profile.bio || '',
            preferredType: profile.preferredType || '',
            github: profile.github || '',
            linkedin: profile.linkedin || '',
            portfolio: profile.portfolio || '',
            avatar: null,
            resume: null
          });
          
          if (profile.profilePhoto) {
            setAvatarPreview(`http://localhost:5001${profile.profilePhoto.startsWith('/') ? profile.profilePhoto : '/' + profile.profilePhoto}`.replace(/\\/g, '/'));
          } else {
            setAvatarPreview(null);
          }
          
          if (profile.resume) {
            setResumeName('Resume Uploaded');
          } else {
            setResumeName('');
          }
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setIsFetching(false);
      }
    };
    fetchExistingProfile();
  }, [show]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (!touched[e.target.name]) {
      setTouched(prev => ({ ...prev, [e.target.name]: true }));
    }
  };

  const handleBlur = (e) => setTouched({ ...touched, [e.target.name]: true });

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddSkill(e);
    }
  };

  const handleAddSkill = (e) => {
    e?.preventDefault();
    const newSkill = skillInput.trim();
    if (newSkill) {
      if (!/^[A-Za-z0-9\s#\+\.\/\-]+$/.test(newSkill) || !/[A-Za-z]/.test(newSkill)) {
        toast.warning('Skill name cannot be just numbers or special characters.');
        return;
      }
      const isDuplicate = formData.skills.some(skill => skill.toLowerCase() === newSkill.toLowerCase());
      if (!isDuplicate) {
        setFormData({ ...formData, skills: [...formData.skills, newSkill] });
      } else {
        toast.info('This skill is already in your list!');
      }
    } else {
      toast.info('Please type a skill name before clicking Add.');
    }
    setSkillInput('');
  };

  const removeSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(s => s !== skillToRemove)
    });
  };

  const handleNext = () => {
    const step1Fields = ['firstName', 'lastName', 'mobile', 'city', 'state', 'collegeName', 'degree', 'branch', 'currentYear', 'graduationYear'];
    const newTouched = { ...touched };
    step1Fields.forEach(f => newTouched[f] = true);
    setTouched(newTouched);

    const form = document.getElementById('updateProfileForm');
    if (form && !form.checkValidity()) {
      const invalidInputs = form.querySelectorAll(':invalid');
      const firstInvalid = Array.from(invalidInputs).find(input => step1Fields.includes(input.name));
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    setCurrentStep(2);
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const step2Fields = ['experience', 'preferredType', 'bio', 'github', 'linkedin', 'portfolio'];
    const newTouched = { ...touched, skills: true };
    step2Fields.forEach(f => newTouched[f] = true);
    setTouched(newTouched);
    
    const form = document.getElementById('updateProfileForm');
    if (form && !form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    
    if (formData.skills.length === 0) {
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (key !== 'avatar' && key !== 'resume') {
          if (key === 'skills') {
            data.append(key, formData.skills.join(', '));
          } else {
            data.append(key, formData[key]);
          }
        }
      });

      if (formData.avatar) data.append('avatar', formData.avatar);
      if (formData.resume) data.append('resume', formData.resume);

      const response = await completeStudentProfileAPI(data, token);

      if (response.success) {
        toast.success('Profile updated successfully!');
        if (onUpdateSuccess) onUpdateSuccess();
        onClose();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update profile.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(5px)', zIndex: 1050 }} tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        
        <div className="modal-content reg-form-container animate-fade-in p-0 border-0" style={{ maxWidth: '100%', borderRadius: '24px', overflow: 'hidden' }}>
          
          <div className="modal-header border-bottom-0 d-flex flex-column align-items-center pt-5 pb-2 position-relative" style={{ backgroundColor: '#ffffff' }}>
            <button type="button" className="btn-close position-absolute" onClick={onClose} style={{ top: '24px', right: '24px' }}></button>
            
            <div className="brand-header" style={{ marginBottom: '16px' }}>
              <div className="brand-icon">
                <i className="bi bi-briefcase-fill" style={{ fontSize: '1.2rem' }}></i>
              </div>
              <span className="brand-name">InternHub</span>
            </div>

            <div className="form-header text-center mb-0">
              <h2>Update Your Profile</h2>
              <div className="step-badge" style={{ marginTop: '8px', margin: '0 auto', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
                Step {currentStep} of 2
              </div>
            </div>
          </div>

          <div className="modal-body px-4 px-md-5 pb-4 pt-4 custom-scrollbar" style={{ backgroundColor: '#ffffff' }}>
            {isFetching ? (
              <div className="d-flex justify-content-center align-items-center py-5">
                <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : (
              <form id="updateProfileForm" className="p-0" style={{ boxShadow: 'none' }} onInvalidCapture={(e) => { if (e.target.type !== 'checkbox') e.preventDefault(); }}>
                
                {/* --- STEP 1: Personal & Education --- */}
                {currentStep === 1 && (
                  <div className="animate-fade-in">
                    <h6 className="fw-bold mb-4 text-primary text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '1px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>Personal Information</h6>
                    
                    <div className="field-group mb-4">
                      <label className="field-label">Profile Picture Upload</label>
                      <div
                        style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '16px', border: `1.5px dashed ${(touched.avatar && fileErrors?.avatar) ? '#ef4444' : (formData.avatar ? '#22c55e' : '#d1d5db')}`, borderRadius: '12px', padding: '16px', background: '#f8fafc', cursor: 'pointer', transition: 'all 0.2s ease' }}
                        onMouseEnter={(e) => { if (!(touched.avatar && fileErrors?.avatar) && !formData.avatar) e.currentTarget.style.borderColor = '#2563eb'; }}
                        onMouseLeave={(e) => { if (!(touched.avatar && fileErrors?.avatar) && !formData.avatar) e.currentTarget.style.borderColor = '#d1d5db'; }}
                        onClick={(e) => {
                          if (e.target.closest('.remove-btn')) return;
                          document.getElementById('studentAvatarInput').click();
                        }}
                      >
                        <input id="studentAvatarInput" type="file" name="avatar" accept="image/*" style={{ display: 'none' }}
                          onChange={(e) => {
                            setTouched(prev => ({ ...prev, avatar: true }));
                            const file = e.target.files[0];
                            if (file) {
                              if (!file.type.startsWith('image/')) {
                                toast.error('Please upload a valid image file.');
                                return;
                              }
                              if (file.size > 2 * 1024 * 1024) {
                                toast.error('Image size must be less than 2MB.');
                                return;
                              }
                              setFormData({ ...formData, avatar: file });
                              const reader = new FileReader();
                              reader.onloadend = () => setAvatarPreview(reader.result);
                              reader.readAsDataURL(file);
                            }
                          }}
                        />

                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#fff', border: '2px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                          {avatarPreview ? (
                            <img src={avatarPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <i className="bi bi-person-circle" style={{ fontSize: '2.5rem', color: '#9ca3af' }}></i>
                          )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                          <span style={{ fontWeight: 600, color: formData.avatar ? '#22c55e' : '#374151', fontSize: '0.95rem' }}>{avatarPreview ? <><i className="bi bi-check-circle-fill"></i> Change Photo</> : 'Upload Photo'}</span>
                          <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>JPG, PNG or GIF (max. 2MB)</span>
                        </div>
                        {avatarPreview && (
                          <button
                            type="button"
                            className="remove-btn"
                            style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', zIndex: 2 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setAvatarPreview(null);
                              setFormData({ ...formData, avatar: null });
                              document.getElementById('studentAvatarInput').value = '';
                            }}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="field-group" title="For security reasons, your registered email address cannot be changed.">
                      <label className="field-label">Email Address</label>
                      <div className="field-input-wrap" style={{ cursor: 'not-allowed' }}>
                        <i className="bi bi-envelope field-icon"></i>
                        <input className="field-input" type="email" value={formData.email} disabled style={{ backgroundColor: '#f3f4f6', color: '#6b7280', cursor: 'not-allowed', paddingRight: '40px' }} />
                        <i className="bi bi-lock-fill" style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: '1.1rem' }}></i>
                      </div>
                    </div>

                    <div className="two-col">
                      <div className="field-group">
                        <label className="field-label">First Name <span className="required-asterisk">*</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-person field-icon"></i>
                          <input className={`field-input ${touched.firstName ? 'user-touched' : ''}`} type="text" name="firstName" placeholder="John" value={formData.firstName} onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength="50" pattern="^[A-Za-z\s]+$" />
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Please enter a valid name.
                        </div>
                      </div>
                      <div className="field-group">
                        <label className="field-label">Last Name <span className="required-asterisk">*</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-person field-icon"></i>
                          <input className={`field-input ${touched.lastName ? 'user-touched' : ''}`} type="text" name="lastName" placeholder="Doe" value={formData.lastName} onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength="50" pattern="^[A-Za-z\s]+$" />
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Please enter a valid name.
                        </div>
                      </div>
                    </div>

                    <div className="two-col">
                      <div className="field-group">
                        <label className="field-label">Mobile Number <span className="required-asterisk">*</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-telephone field-icon"></i>
                          <input className={`field-input ${touched.mobile ? 'user-touched' : ''}`} type="tel" name="mobile" placeholder="1234567890" value={formData.mobile} onChange={handleChange} onBlur={handleBlur} required pattern="^[0-9]{10}$" minLength="10" maxLength="10" />
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Mobile number must be exactly 10 digits.
                        </div>
                      </div>
                      <div className="field-group">
                        <label className="field-label">City <span className="required-asterisk">*</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-geo-alt field-icon"></i>
                          <input className={`field-input ${touched.city ? 'user-touched' : ''}`} type="text" name="city" placeholder="Ahmedabad" value={formData.city} onChange={handleChange} onBlur={handleBlur} required minLength="2" />
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> City is required.
                        </div>
                      </div>
                    </div>

                    <div className="field-group">
                      <label className="field-label">State <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-map field-icon"></i>
                        <input className={`field-input ${touched.state ? 'user-touched' : ''}`} type="text" name="state" placeholder="Gujarat" value={formData.state} onChange={handleChange} onBlur={handleBlur} required minLength="2" />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> State is required.
                      </div>
                    </div>

                    <h6 className="fw-bold mb-4 mt-5 text-primary text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '1px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>Education Details</h6>

                    <div className="field-group">
                      <label className="field-label">College Name <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-building field-icon"></i>
                        <input className={`field-input ${touched.collegeName ? 'user-touched' : ''}`} type="text" name="collegeName" placeholder="University of Technology" value={formData.collegeName} onChange={handleChange} onBlur={handleBlur} required minLength="2" />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> College name is required.
                      </div>
                    </div>

                    <div className="two-col">
                      <div className="field-group">
                        <label className="field-label">Degree <span className="required-asterisk">*</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-mortarboard field-icon"></i>
                          <input className={`field-input ${touched.degree ? 'user-touched' : ''}`} type="text" name="degree" placeholder="B.Tech" value={formData.degree} onChange={handleChange} onBlur={handleBlur} required minLength="2" />
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Degree is required.
                        </div>
                      </div>
                      <div className="field-group">
                        <label className="field-label">Branch/Specialization <span className="required-asterisk">*</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-journal-bookmark field-icon"></i>
                          <input className={`field-input ${touched.branch ? 'user-touched' : ''}`} type="text" name="branch" placeholder="Computer Science" value={formData.branch} onChange={handleChange} onBlur={handleBlur} required minLength="2" />
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Branch is required.
                        </div>
                      </div>
                    </div>

                    <div className="two-col">
                      <div className="field-group">
                        <label className="field-label">Current Year <span className="required-asterisk">*</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-calendar field-icon"></i>
                          <select className={`field-input ${touched.currentYear ? 'user-touched' : ''}`} name="currentYear" value={formData.currentYear} onChange={handleChange} onBlur={handleBlur} required>
                            <option value="" disabled>Select Year</option>
                            <option value="1st Year">1st Year</option>
                            <option value="2nd Year">2nd Year</option>
                            <option value="3rd Year">3rd Year</option>
                            <option value="4th Year">4th Year</option>
                            <option value="Graduated">Graduated</option>
                          </select>
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Please select a valid year.
                        </div>
                      </div>
                      <div className="field-group">
                        <label className="field-label">Graduation Year <span className="required-asterisk">*</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-calendar-check field-icon"></i>
                          <input className={`field-input ${touched.graduationYear ? 'user-touched' : ''}`} type="number" name="graduationYear" placeholder="2025" value={formData.graduationYear} onChange={handleChange} onBlur={handleBlur} required min="2000" max="2035" />
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Please enter a valid graduation year.
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* --- STEP 2: Professional & Links --- */}
                {currentStep === 2 && (
                  <div className="animate-fade-in">
                    <h6 className="fw-bold mb-4 text-primary text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '1px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>Professional Overview</h6>
                    
                    <div className="two-col">
                      <div className="field-group">
                        <label className="field-label">Experience Level <span className="required-asterisk">*</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-briefcase field-icon"></i>
                          <select className={`field-input ${touched.experience ? 'user-touched' : ''}`} name="experience" value={formData.experience} onChange={handleChange} onBlur={handleBlur} required>
                            <option value="" disabled>Select</option>
                            <option value="Fresher">Fresher</option>
                            <option value="0-1 Years">0-1 Years</option>
                            <option value="1-3 Years">1-3 Years</option>
                            <option value="3+ Years">3+ Years</option>
                          </select>
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Please select your experience level.
                        </div>
                      </div>
                      <div className="field-group">
                        <label className="field-label">Preferred Internship <span className="required-asterisk">*</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-pc-display field-icon"></i>
                          <select className={`field-input ${touched.preferredType ? 'user-touched' : ''}`} name="preferredType" value={formData.preferredType} onChange={handleChange} onBlur={handleBlur} required>
                            <option value="" disabled>Select</option>
                            <option value="Remote">Remote</option>
                            <option value="Hybrid">Hybrid</option>
                            <option value="On-site">On-site</option>
                            <option value="Any">Any</option>
                          </select>
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Please select an internship type.
                        </div>
                      </div>
                    </div>

                    <div className="field-group">
                      <label className="field-label">Skills <span className="required-asterisk">*</span> <span style={{ fontWeight: 400, color: '#6b7280' }}>(Type & press Enter)</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-stars field-icon"></i>
                        <input className={`field-input ${touched.skills ? 'user-touched' : ''}`} style={{ paddingRight: '72px', borderColor: (touched.skills && formData.skills.length === 0) ? '#ef4444' : undefined }} type="text"
                          placeholder="e.g. React (Press Enter or Add)" value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={handleSkillKeyDown} />
                        <button type="button" className="skill-add-btn" onClick={handleAddSkill}>
                          Add
                        </button>
                      </div>
                      {formData.skills.length > 0 && (
                        <div className="skills-container">
                          {formData.skills.map((skill, idx) => (
                            <div key={idx} className="skill-tag">
                              {skill}
                              <button type="button" onClick={() => removeSkill(skill)}>
                                <i className="bi bi-x" style={{ fontSize: '1.2rem', lineHeight: 1 }}></i>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      {touched.skills && formData.skills.length === 0 && (
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px', display: 'flex', alignItems: 'center', gap: '4px', color: '#ef4444' }}>
                          <i className="bi bi-exclamation-circle"></i> <span>Please add at least one skill.</span>
                        </div>
                      )}
                    </div>

                    <div className="field-group">
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <label className="field-label">Short Bio <span className="required-asterisk">*</span></label>
                        <span style={{ fontSize: '0.8rem', color: formData.bio.length >= 500 ? '#dc2626' : '#6b7280' }}>
                          {formData.bio.length}/500
                        </span>
                      </div>
                      <div className="field-input-wrap">
                        <i className="bi bi-card-text field-icon" style={{ top: '14px' }}></i>
                        <textarea className={`field-input ${touched.bio ? 'user-touched' : ''}`} name="bio"
                          placeholder="Tell us a little bit about yourself..." value={formData.bio}
                          onChange={handleChange} onBlur={handleBlur} required minLength="20" maxLength={500} rows="3" style={{ resize: 'vertical' }}></textarea>
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> {formData.bio.length === 0 ? 'Short bio is required.' : 'Bio must be at least 20 characters.'}
                      </div>
                    </div>

                    <h6 className="fw-bold mb-4 mt-5 text-primary text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '1px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>Links & Media</h6>

                    <div className="two-col">
                      <div className="field-group">
                        <label className="field-label">GitHub Profile <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-github field-icon"></i>
                          <input className={`field-input ${touched.github ? 'user-touched' : ''}`} type="url" name="github" placeholder="https://github.com/username" value={formData.github} onChange={handleChange} onBlur={handleBlur} maxLength={200} pattern="^https?://.*" />
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> <span style={{ marginLeft: '4px' }}>Please enter a valid GitHub URL.</span>
                        </div>
                      </div>
                      <div className="field-group">
                        <label className="field-label">LinkedIn Profile <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
                        <div className="field-input-wrap">
                          <i className="bi bi-linkedin field-icon"></i>
                          <input className={`field-input ${touched.linkedin ? 'user-touched' : ''}`} type="url" name="linkedin" placeholder="https://linkedin.com/in/username" value={formData.linkedin} onChange={handleChange} onBlur={handleBlur} maxLength={200} pattern="^https?://.*" />
                        </div>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> <span style={{ marginLeft: '4px' }}>Please enter a valid LinkedIn URL.</span>
                        </div>
                      </div>
                    </div>

                    <div className="field-group">
                      <label className="field-label">Portfolio / Website <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-globe field-icon"></i>
                        <input className={`field-input ${touched.portfolio ? 'user-touched' : ''}`} type="url" name="portfolio" placeholder="https://myportfolio.com" value={formData.portfolio} onChange={handleChange} onBlur={handleBlur} maxLength={200} pattern="^https?://.*" />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> <span style={{ marginLeft: '4px' }}>Please enter a valid website URL.</span>
                      </div>
                    </div>

                    <div className="field-group mb-0">
                      <label className="field-label">Resume Upload</label>
                      <div
                        style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '16px', border: `1.5px dashed ${(touched.resume && fileErrors?.resume) ? '#ef4444' : (formData.resume ? '#22c55e' : '#d1d5db')}`, borderRadius: '12px', padding: '16px', background: '#f8fafc', cursor: 'pointer', transition: 'all 0.2s ease' }}
                        onMouseEnter={(e) => { if (!(touched.resume && fileErrors?.resume) && !formData.resume) e.currentTarget.style.borderColor = '#2563eb'; }}
                        onMouseLeave={(e) => { if (!(touched.resume && fileErrors?.resume) && !formData.resume) e.currentTarget.style.borderColor = '#d1d5db'; }}
                        onClick={(e) => {
                          if (e.target.closest('.remove-btn')) return;
                          document.getElementById('studentResumeInput').click();
                        }}
                      >
                        <input id="studentResumeInput" type="file" name="resume" accept="application/pdf" style={{ display: 'none' }}
                          onChange={(e) => {
                            setTouched(prev => ({ ...prev, resume: true }));
                            const file = e.target.files[0];
                            if (file) {
                              if (file.type !== 'application/pdf') {
                                toast.error('Please upload your resume in PDF format.');
                                return;
                              }
                              if (file.size > 5 * 1024 * 1024) {
                                toast.error('Resume size must be less than 5MB.');
                                return;
                              }
                              setFormData({ ...formData, resume: file });
                              setResumeName(file.name);
                            }
                          }}
                        />

                        <div style={{ width: '50px', height: '50px', borderRadius: '10px', background: resumeName ? '#dbeafe' : '#fff', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                          {resumeName ? (
                            <i className="bi bi-file-earmark-pdf-fill" style={{ fontSize: '1.5rem', color: '#2563eb' }}></i>
                          ) : (
                            <i className="bi bi-file-earmark-arrow-up" style={{ fontSize: '1.5rem', color: '#9ca3af' }}></i>
                          )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, overflow: 'hidden' }}>
                          <span style={{ fontWeight: 600, color: formData.resume ? '#22c55e' : '#374151', fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {formData.resume ? <><i className="bi bi-check-circle-fill"></i> {resumeName}</> : 'Upload Resume'}
                          </span>
                          <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>PDF format only (max. 5MB)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>

          <div className="modal-footer border-top-0 px-4 px-md-5 pb-5 pt-3 bg-white d-flex justify-content-between align-items-center">
            
            {/* Left Button */}
            {currentStep === 1 ? (
              <button type="button" className="btn btn-light fw-bold px-4 py-2 rounded-pill shadow-sm" onClick={onClose} style={{ color: '#475569', border: '1px solid #e2e8f0', minWidth: '120px' }} disabled={isLoading}>
                Cancel
              </button>
            ) : (
              <button type="button" className="btn btn-light fw-bold px-4 py-2 rounded-pill shadow-sm" onClick={handleBack} style={{ color: '#475569', border: '1px solid #e2e8f0', minWidth: '120px' }} disabled={isLoading}>
                <i className="bi bi-arrow-left me-2"></i> Back
              </button>
            )}

            {/* Right Button */}
            {currentStep === 1 ? (
              <button type="button" className="submit-btn m-0 shadow-sm" onClick={handleNext} disabled={isFetching} style={{ width: 'auto', padding: '10px 24px', borderRadius: '12px' }}>
                Next Step <i className="bi bi-arrow-right ms-2"></i>
              </button>
            ) : (
              <button type="button" className="submit-btn m-0 shadow-sm" onClick={handleSubmit} disabled={isLoading || isFetching} style={{ width: 'auto', padding: '10px 24px', borderRadius: '12px' }}>
                {isLoading ? (
                  <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Saving...</>
                ) : (
                  <>Save Changes <i className="bi bi-check2-circle ms-2"></i></>
                )}
              </button>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdateStudentProfileModal;
