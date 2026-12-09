import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { completeStudentProfileAPI } from '../services/api';

const CompleteStudentProfile = () => {
  const [formData, setFormData] = useState({
    bio: '', github: '', linkedin: '', portfolio: '', avatar: null, resume: null, preferredType: '', experience: ''
  });
  const [touched, setTouched] = useState({
    bio: false, github: false, linkedin: false, portfolio: false, preferredType: false, avatar: false, resume: false, experience: false
  });
  const [fileErrors, setFileErrors] = useState({ avatar: '', resume: '' });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [resumeName, setResumeName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (!touched[e.target.name]) {
      setTouched(prev => ({ ...prev, [e.target.name]: true }));
    }
  };

  const handleBlur = (e) => {
    setTouched(prev => ({ ...prev, [e.target.name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setTouched({ bio: true, github: true, linkedin: true, portfolio: true, preferredType: true, avatar: true, resume: true, experience: true });

    const form = e.currentTarget;
    const hasFileErrors = fileErrors.avatar || fileErrors.resume || !formData.avatar || !formData.resume;
    
    if (form.checkValidity() === false || hasFileErrors) {
      e.stopPropagation();
      
      // Focus first invalid element natively or just return
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error("No auth token found. Please log in again.");

      const data = new FormData();
      data.append('bio', formData.bio);
      data.append('github', formData.github);
      data.append('linkedin', formData.linkedin);
      data.append('portfolio', formData.portfolio);
      data.append('preferredType', formData.preferredType);
      data.append('experience', formData.experience);
      if (formData.avatar) data.append('avatar', formData.avatar);
      if (formData.resume) data.append('resume', formData.resume);

      const response = await completeStudentProfileAPI(data, token);

      if (response.success) {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const user = JSON.parse(userStr);
          user.profileCompleted = true;
          localStorage.setItem('user', JSON.stringify(user));
        }

        toast.success('Profile completed successfully!');
        navigate('/student/dashboard');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to complete profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="reg-container">
      <div className="reg-form-container animate-fade-in" style={{ maxWidth: '640px' }}>

        <div className="brand-header" style={{ marginBottom: '24px' }}>
          <div className="brand-icon">
            <i className="bi bi-briefcase-fill" style={{ fontSize: '1.2rem' }}></i>
          </div>
          <span className="brand-name">InternHub</span>
        </div>

        <div className="form-header">
          <h2>Complete Your Profile</h2>
          <div className="step-badge" style={{ marginTop: '8px' }}>
            Final step before accessing your dashboard
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate onInvalidCapture={(e) => {
          if (e.target.type !== 'checkbox') {
            e.preventDefault();
          }
        }} style={{ marginTop: '32px' }}>

          <div className="field-group">
            <label className="field-label">Profile Picture Upload <span className="required-asterisk">*</span></label>
            <div
              style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '16px', border: `1.5px dashed ${(touched.avatar && (!formData.avatar || fileErrors.avatar)) ? '#ef4444' : (formData.avatar && !fileErrors.avatar ? '#22c55e' : '#d1d5db')}`, borderRadius: '12px', padding: '16px', background: '#f8fafc', cursor: 'pointer', transition: 'all 0.2s ease' }}
              onMouseEnter={(e) => {
                if (!(touched.avatar && (!formData.avatar || fileErrors.avatar)) && !(formData.avatar && !fileErrors.avatar)) e.currentTarget.style.borderColor = '#2563eb';
              }}
              onMouseLeave={(e) => {
                if (!(touched.avatar && (!formData.avatar || fileErrors.avatar)) && !(formData.avatar && !fileErrors.avatar)) e.currentTarget.style.borderColor = '#d1d5db';
              }}
              onClick={(e) => {
                if (e.target.closest('.remove-btn')) return;
                document.getElementById('studentAvatarInput').click();
              }}
            >
              <input
                id="studentAvatarInput"
                type="file"
                name="avatar"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  setTouched(prev => ({ ...prev, avatar: true }));
                  const file = e.target.files[0];
                  if (file) {
                    if (!file.type.startsWith('image/')) {
                      setFileErrors(prev => ({ ...prev, avatar: 'Please upload a valid image file.' }));
                      setFormData({ ...formData, avatar: null });
                      setAvatarPreview(null);
                      return;
                    }
                    if (file.size > 2 * 1024 * 1024) {
                      setFileErrors(prev => ({ ...prev, avatar: 'Image size must be less than 2MB.' }));
                      setFormData({ ...formData, avatar: null });
                      setAvatarPreview(null);
                      return;
                    }
                    setFileErrors(prev => ({ ...prev, avatar: '' }));
                    setFormData({ ...formData, avatar: file });
                    const reader = new FileReader();
                    reader.onloadend = () => setAvatarPreview(reader.result);
                    reader.readAsDataURL(file);
                  }
                }}
              />

              <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#fff', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <i className="bi bi-person-circle" style={{ fontSize: '2rem', color: '#9ca3af' }}></i>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <span style={{ fontWeight: 600, color: formData.avatar && !fileErrors.avatar ? '#22c55e' : '#374151', fontSize: '0.95rem' }}>
                  {formData.avatar && !fileErrors.avatar ? <><i className="bi bi-check-circle-fill"></i> Profile photo selected</> : 'Upload Profile Photo'}
                </span>
                <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                  {formData.avatar && !fileErrors.avatar ? 'Click anywhere here to change' : 'SVG, PNG, JPG or GIF (max. 2MB)'}
                </span>
              </div>
              
              {formData.avatar && !fileErrors.avatar && (
                <button 
                  type="button" 
                  className="remove-btn" 
                  style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', zIndex: 2 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setAvatarPreview(null);
                    setFormData({ ...formData, avatar: null });
                    setFileErrors(prev => ({ ...prev, avatar: '' }));
                    document.getElementById('studentAvatarInput').value = '';
                  }}
                >
                  Remove
                </button>
              )}
            </div>
            
            {/* Inline File Errors */}
            {(touched.avatar && (!formData.avatar || fileErrors.avatar)) && (
              <div style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <i className="bi bi-x-circle"></i> {fileErrors.avatar || 'Profile picture is required.'}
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
                placeholder="Tell us a little bit about yourself, your interests, and what kind of internships you are looking for..." value={formData.bio}
                onChange={handleChange} onBlur={handleBlur} required minLength="20" maxLength={500} rows="4" style={{ resize: 'vertical' }}></textarea>
            </div>
            <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
              <i className="bi bi-exclamation-circle"></i> {formData.bio.length === 0 ? 'Short bio is required.' : 'Bio must be at least 20 characters.'}
            </div>
          </div>
          
          <div className="two-col">
            <div className="field-group">
              <label className="field-label">Experience Level <span className="required-asterisk">*</span></label>
              <div className="field-input-wrap">
                <i className="bi bi-briefcase field-icon"></i>
                <select className={`field-input ${touched.experience ? 'user-touched' : ''}`} name="experience"
                  value={formData.experience} onChange={handleChange} onBlur={handleBlur} required>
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
              <label className="field-label">Preferred Internship Type <span className="required-asterisk">*</span></label>
              <div className="field-input-wrap">
                <i className="bi bi-pc-display field-icon"></i>
                <select className={`field-input ${touched.preferredType ? 'user-touched' : ''}`} name="preferredType"
                  value={formData.preferredType} onChange={handleChange} onBlur={handleBlur} required>
                  <option value="" disabled>Select</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                  <option value="Any">Any</option>
                </select>
              </div>
              <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                <i className="bi bi-exclamation-circle"></i> Please select your preferred internship type.
              </div>
            </div>
          </div>

          <div className="two-col">
            <div className="field-group">
              <label className="field-label">GitHub Profile <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
              <div className="field-input-wrap">
                <i className="bi bi-github field-icon"></i>
                <input className={`field-input ${touched.github ? 'user-touched' : ''}`} type="url" name="github"
                  placeholder="https://github.com/username" value={formData.github}
                  onChange={handleChange} onBlur={handleBlur} maxLength={200} autoComplete="url" pattern="^https?://.*" />
              </div>
              <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                <i className="bi bi-exclamation-circle" style={{ marginTop: '2px' }}></i> <span style={{ marginLeft: '4px' }}>Please enter a valid GitHub URL.</span>
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">LinkedIn Profile <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
              <div className="field-input-wrap">
                <i className="bi bi-linkedin field-icon"></i>
                <input className={`field-input ${touched.linkedin ? 'user-touched' : ''}`} type="url" name="linkedin"
                  placeholder="https://linkedin.com/in/username" value={formData.linkedin}
                  onChange={handleChange} onBlur={handleBlur} maxLength={200} autoComplete="url" pattern="^https?://.*" />
              </div>
              <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                <i className="bi bi-exclamation-circle" style={{ marginTop: '2px' }}></i> <span style={{ marginLeft: '4px' }}>Please enter a valid LinkedIn URL.</span>
              </div>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Portfolio / Website <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
            <div className="field-input-wrap">
              <i className="bi bi-globe field-icon"></i>
              <input className={`field-input ${touched.portfolio ? 'user-touched' : ''}`} type="url" name="portfolio"
                placeholder="https://myportfolio.com" value={formData.portfolio}
                onChange={handleChange} onBlur={handleBlur} maxLength={200} autoComplete="url" pattern="^https?://.*" />
            </div>
            <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
              <i className="bi bi-exclamation-circle" style={{ marginTop: '2px' }}></i> <span style={{ marginLeft: '4px' }}>Please enter a valid website URL.</span>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Resume Upload <span className="required-asterisk">*</span></label>
            <div
              style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '16px', border: `1.5px dashed ${(touched.resume && (!formData.resume || fileErrors.resume)) ? '#ef4444' : (formData.resume && !fileErrors.resume ? '#22c55e' : '#d1d5db')}`, borderRadius: '12px', padding: '16px', background: '#f8fafc', cursor: 'pointer', transition: 'all 0.2s ease' }}
              onMouseEnter={(e) => {
                if (!(touched.resume && (!formData.resume || fileErrors.resume)) && !(formData.resume && !fileErrors.resume)) e.currentTarget.style.borderColor = '#2563eb';
              }}
              onMouseLeave={(e) => {
                if (!(touched.resume && (!formData.resume || fileErrors.resume)) && !(formData.resume && !fileErrors.resume)) e.currentTarget.style.borderColor = '#d1d5db';
              }}
              onClick={(e) => {
                if (e.target.closest('.remove-btn')) return;
                document.getElementById('studentResumeInput').click();
              }}
            >
              <input
                id="studentResumeInput"
                type="file"
                name="resume"
                accept="application/pdf"
                style={{ display: 'none' }}
                onChange={(e) => {
                  setTouched(prev => ({ ...prev, resume: true }));
                  const file = e.target.files[0];
                  if (file) {
                    if (file.type !== 'application/pdf') {
                      setFileErrors(prev => ({ ...prev, resume: 'Please upload your resume in PDF format.' }));
                      setFormData({ ...formData, resume: null });
                      setResumeName('');
                      return;
                    }
                    if (file.size > 5 * 1024 * 1024) {
                      setFileErrors(prev => ({ ...prev, resume: 'Resume size must be less than 5MB.' }));
                      setFormData({ ...formData, resume: null });
                      setResumeName('');
                      return;
                    }
                    setFileErrors(prev => ({ ...prev, resume: '' }));
                    setFormData({ ...formData, resume: file });
                    setResumeName(file.name);
                  }
                }}
              />

              <div style={{ width: '50px', height: '50px', borderRadius: '10px', background: resumeName ? '#dbeafe' : '#fff', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                {resumeName ? (
                  <i className="bi bi-file-earmark-pdf-fill" style={{ fontSize: '1.8rem', color: '#2563eb' }}></i>
                ) : (
                  <i className="bi bi-file-earmark-arrow-up" style={{ fontSize: '1.8rem', color: '#9ca3af' }}></i>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, overflow: 'hidden' }}>
                <span style={{ fontWeight: 600, color: formData.resume && !fileErrors.resume ? '#22c55e' : '#374151', fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {formData.resume && !fileErrors.resume ? <><i className="bi bi-check-circle-fill"></i> Resume selected</> : (resumeName ? resumeName : 'Upload Resume')}
                </span>
                <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                  {formData.resume && !fileErrors.resume ? resumeName : 'PDF format only (max. 5MB)'}
                </span>
              </div>
              
              {formData.resume && !fileErrors.resume && (
                <button 
                  type="button" 
                  className="remove-btn" 
                  style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', zIndex: 2 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setResumeName('');
                    setFormData({ ...formData, resume: null });
                    setFileErrors(prev => ({ ...prev, resume: '' }));
                    document.getElementById('studentResumeInput').value = '';
                  }}
                >
                  Remove
                </button>
              )}
            </div>
            
            {/* Inline File Errors */}
            {(touched.resume && (!formData.resume || fileErrors.resume)) && (
              <div style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <i className="bi bi-x-circle"></i> {fileErrors.resume || 'Resume is required.'}
              </div>
            )}
          </div>

          <div className="btn-group" style={{ marginTop: '40px' }}>
            <button type="submit" className="submit-btn" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Saving Profile...
                </>
              ) : (
                <>Save Profile & Continue <i className="bi bi-check2"></i></>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CompleteStudentProfile;
