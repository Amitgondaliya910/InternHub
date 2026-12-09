import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { completeCompanyProfileAPI } from '../services/api';

const UpdateCompanyProfile = ({ show, onHide, profile, onUpdateSuccess }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    companyName: '', hrName: '', mobile: '', industry: '', companySize: '',
    foundedYear: '', city: '', state: '', description: '',
    techStack: '', benefits: '', website: '', linkedin: '', logo: null
  });
  const [logoPreview, setLogoPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState({});
  const [logoError, setLogoError] = useState('');
  const stateRef = React.useRef(null);

  useEffect(() => {
    if (!show) {
      setCurrentStep(1);
      setTouched({});
      setLogoError('');
      return;
    }

    if (profile) {
      setFormData({
        companyName: profile.companyName || '',
        hrName: profile.hrName || '',
        mobile: profile.mobile || '',
        industry: profile.industry || '',
        companySize: profile.companySize || '',
        foundedYear: profile.foundedYear || '',
        city: profile.city || '',
        state: profile.state || '',
        description: profile.description || '',
        techStack: profile.techStack ? profile.techStack.join(', ') : '',
        benefits: profile.benefits ? profile.benefits.join(', ') : '',
        website: profile.website || '',
        linkedin: profile.linkedin || '',
        logo: null
      });

      if (profile.logo) {
        setLogoPreview(`http://localhost:5001${profile.logo.startsWith('/') ? profile.logo : '/' + profile.logo}`.replace(/\\/g, '/'));
      } else {
        setLogoPreview(null);
      }
    }
  }, [profile, show]);

  const handleChange = (e) => {
    let val = e.target.value;
    if (e.target.name === 'mobile') {
      val = val.replace(/\D/g, ''); // strip non-digits for mobile
    }
    setFormData({ ...formData, [e.target.name]: val });
    
    if (!touched[e.target.name]) {
      setTouched(prev => ({ ...prev, [e.target.name]: true }));
    }

    if (e.target.name === 'description') {
      if (val.trim().length < 20) {
        e.target.setCustomValidity("Description must be at least 20 characters.");
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (e.target.name === 'companyName') {
      if (!val || val.length < 2) {
        e.target.setCustomValidity("Company name is required.");
      } else if (!/^(?=.*[a-zA-Z])[a-zA-Z0-9\s&.\-/]+$/.test(val)) {
        e.target.setCustomValidity("Must contain at least one letter and only valid characters.");
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (e.target.name === 'hrName') {
      if (!val || val.length < 2) {
        e.target.setCustomValidity("HR name is required.");
      } else if (!/^[a-zA-Z\s]+$/.test(val) || !/[a-zA-Z]/.test(val)) {
        e.target.setCustomValidity("Must contain only letters and spaces.");
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (e.target.name === 'city') {
      if (!val || val.length < 2) {
        e.target.setCustomValidity("City is required.");
      } else if (!/^[a-zA-Z\s]+$/.test(val) || !/[a-zA-Z]/.test(val)) {
        e.target.setCustomValidity("City must contain only letters.");
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (e.target.name === 'state') {
      if (!val || val.length < 2) {
        e.target.setCustomValidity("State is required.");
      } else if (!/^[a-zA-Z\s]+$/.test(val) || !/[a-zA-Z]/.test(val)) {
        e.target.setCustomValidity("State must contain only letters.");
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (e.target.name === 'city' || e.target.name === 'state') {
      const newCity = e.target.name === 'city' ? val : formData.city;
      const newState = e.target.name === 'state' ? val : formData.state;
      if (newCity && newState && newCity.trim().toLowerCase() === newState.trim().toLowerCase()) {
        if (stateRef.current) stateRef.current.setCustomValidity("City and State cannot be identical.");
      } else {
        // Only clear it if the format is also valid, otherwise keep format error
        if (stateRef.current) {
          if (!newState || newState.length < 2 || !/^[a-zA-Z\s]+$/.test(newState) || !/[a-zA-Z]/.test(newState)) {
            stateRef.current.setCustomValidity("State must contain only letters.");
          } else {
            stateRef.current.setCustomValidity("");
          }
        }
      }
    }
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
    if (e.target.name === 'description') {
      setFormData(prev => ({ ...prev, description: prev.description.trim() }));
    }
    // Also trigger handleChange to run validation logic on blur
    handleChange({ target: { name: e.target.name, value: e.target.value, setCustomValidity: (msg) => e.target.setCustomValidity(msg) } });
  };

  const handleNext = () => {
    setTouched(prev => ({ ...prev, companyName: true, hrName: true, mobile: true, industry: true, companySize: true }));
    
    // Force validation on all fields in step 1
    const form = document.getElementById('updateCompanyForm');
    Array.from(form.elements).forEach(input => {
      if (['companyName', 'hrName'].includes(input.name)) {
        handleChange({ target: input });
      }
    });

    if (!form.checkValidity() || logoError) {
      if (!formData.logo && !logoPreview && !logoError) setLogoError('Company logo is required.');
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid && firstInvalid.type === 'checkbox') firstInvalid.reportValidity();
      return;
    }
    setCurrentStep(2);
  };

  const handleBack = () => setCurrentStep(1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setTouched(prev => ({ ...prev, city: true, state: true, description: true }));
    const form = e.currentTarget;
    if (!form.checkValidity() || logoError) {
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid && firstInvalid.type === 'checkbox') firstInvalid.reportValidity();
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (key !== 'logo' && formData[key] !== null && formData[key] !== '') {
          data.append(key, typeof formData[key] === 'string' ? formData[key].trim() : formData[key]);
        }
      });

      if (formData.logo) data.append('logo', formData.logo);

      const response = await completeCompanyProfileAPI(data, token);

      if (response.success) {
        toast.success('Profile updated successfully!');
        if (onUpdateSuccess) onUpdateSuccess();
        onHide();
      } else {
        toast.error(response.message || 'Failed to update profile.');
      }
    } catch (error) {
      toast.error(error.message || 'An error occurred.');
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
            <button type="button" className="btn-close position-absolute" onClick={onHide} style={{ top: '24px', right: '24px' }}></button>
            
            <div className="brand-header" style={{ marginBottom: '16px' }}>
              <div className="brand-icon">
                <i className="bi bi-building" style={{ fontSize: '1.2rem' }}></i>
              </div>
              <span className="brand-name">InternHub</span>
            </div>

            <div className="form-header text-center mb-0">
              <h2>Update Company Profile</h2>
              <div className="step-badge" style={{ marginTop: '8px', margin: '0 auto', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
                Step {currentStep} of 2
              </div>
            </div>
          </div>

          <div className="modal-body px-4 px-md-5 pb-4 pt-4 custom-scrollbar" style={{ backgroundColor: '#ffffff' }}>
            <form id="updateCompanyForm" className="p-0" style={{ boxShadow: 'none' }} noValidate>
              
              {/* --- STEP 1: Basic Information --- */}
              {currentStep === 1 && (
                <div className="animate-fade-in">
                  <h6 className="fw-bold mb-4 text-primary text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '1px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>Basic Information</h6>
                  
                  <div className="field-group mb-4">
                    <label className="field-label">Company Logo Upload</label>
                    <div
                      style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '16px', border: (touched.logo && (!formData.logo && !logoPreview || logoError)) ? '1.5px dashed #dc3545' : '1.5px dashed #d1d5db', borderRadius: '12px', padding: '16px', background: (touched.logo && (!formData.logo && !logoPreview || logoError)) ? '#fef2f2' : '#f8fafc', cursor: 'pointer', transition: 'all 0.2s ease' }}
                      onMouseEnter={(e) => { if (!touched.logo || ((formData.logo || logoPreview) && !logoError)) e.currentTarget.style.borderColor = '#2563eb' }}
                      onMouseLeave={(e) => { if (!touched.logo || ((formData.logo || logoPreview) && !logoError)) e.currentTarget.style.borderColor = '#d1d5db' }}
                      onClick={(e) => {
                        if (e.target.closest('.remove-btn')) return;
                        document.getElementById('companyLogoInput').click();
                        setTouched(prev => ({ ...prev, logo: true }));
                      }}
                    >
                      <input id="companyLogoInput" type="file" name="logo" accept="image/svg+xml, image/png, image/jpeg, image/gif" style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const validTypes = ['image/svg+xml', 'image/png', 'image/jpeg', 'image/gif'];
                            if (!validTypes.includes(file.type)) {
                              setLogoError('Please upload a valid company logo (SVG, PNG, JPG or GIF).');
                              setFormData({ ...formData, logo: null });
                              setLogoPreview(null);
                              return;
                            }
                            if (file.size > 2 * 1024 * 1024) {
                              setLogoError('File size must not exceed 2 MB.');
                              setFormData({ ...formData, logo: null });
                              setLogoPreview(null);
                              return;
                            }
                            setLogoError('');
                            setFormData({ ...formData, logo: file });
                            const reader = new FileReader();
                            reader.onloadend = () => setLogoPreview(reader.result);
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <div style={{ width: '60px', height: '60px', borderRadius: '12px', background: '#fff', border: '2px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                        {logoPreview ? (
                          <img src={logoPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        ) : (
                          <i className="bi bi-image" style={{ fontSize: '2rem', color: '#9ca3af' }}></i>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                        <span style={{ fontWeight: 600, color: formData.logo && !logoError ? '#22c55e' : '#374151', fontSize: '0.95rem' }}>
                          {formData.logo && !logoError ? <><i className="bi bi-check-circle-fill"></i> Company logo selected</> : (logoPreview ? 'Change Logo' : 'Upload Logo')}
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                          {formData.logo && !logoError ? 'Click anywhere here to change' : 'SVG, PNG, JPG or GIF (max. 2MB)'}
                        </span>
                      </div>
                      {logoPreview && (
                        <button
                          type="button"
                          className="remove-btn"
                          style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', zIndex: 2 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setLogoPreview(null);
                            setFormData({ ...formData, logo: null });
                            setLogoError('Company logo is required.');
                            document.getElementById('companyLogoInput').value = '';
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {touched.logo && logoError && (
                      <div className="invalid-feedback d-block mt-1" style={{ color: '#ef4444' }}><i className="bi bi-exclamation-circle me-1"></i>{logoError}</div>
                    )}
                    {touched.logo && !formData.logo && !logoPreview && !logoError && (
                      <div className="invalid-feedback d-block mt-1" style={{ color: '#ef4444' }}><i className="bi bi-exclamation-circle me-1"></i>Company logo is required.</div>
                    )}
                  </div>

                  <div className="two-col">
                    <div className="field-group">
                      <label className="field-label">Company Name <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-building field-icon"></i>
                        <input className={`field-input ${touched.companyName ? 'user-touched' : ''}`} type="text" name="companyName" value={formData.companyName} onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength="100" autoComplete="organization" />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> Please enter a valid company name.
                      </div>
                    </div>
                    <div className="field-group">
                      <label className="field-label">HR / Recruiter Name <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-person-badge field-icon"></i>
                        <input className={`field-input ${touched.hrName ? 'user-touched' : ''}`} type="text" name="hrName" value={formData.hrName} onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength="100" autoComplete="name" />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> Please enter a valid name.
                      </div>
                    </div>
                  </div>

                  <div className="two-col">
                    <div className="field-group">
                      <label className="field-label">Official Company Email</label>
                      <div className="field-input-wrap">
                        <i className="bi bi-envelope field-icon" style={{ color: '#9ca3af' }}></i>
                        <input className="field-input" type="email" value={profile?.user?.email || ''} disabled readOnly style={{ backgroundColor: '#f1f5f9', color: '#6b7280', cursor: 'not-allowed' }} />
                      </div>
                    </div>
                    <div className="field-group">
                      <label className="field-label">Mobile Number <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-telephone field-icon"></i>
                        <input className={`field-input ${touched.mobile ? 'user-touched' : ''}`} type="tel" name="mobile" value={formData.mobile} onChange={handleChange} onBlur={handleBlur} required minLength="10" maxLength="10" autoComplete="tel" pattern="[0-9]{10}" />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> Mobile number must be exactly 10 digits.
                      </div>
                    </div>
                  </div>

                  <div className="two-col">
                    <div className="field-group">
                      <label className="field-label">Industry <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-briefcase field-icon"></i>
                        <select className={`field-input ${touched.industry ? 'user-touched' : ''}`} name="industry" value={formData.industry} onChange={handleChange} onBlur={handleBlur} required>
                          <option value="" disabled>Select</option>
                          <option value="Information Technology">Information Technology</option>
                          <option value="Finance & Banking">Finance & Banking</option>
                          <option value="Healthcare">Healthcare</option>
                          <option value="Education">Education</option>
                          <option value="Marketing & Advertising">Marketing & Advertising</option>
                          <option value="Manufacturing">Manufacturing</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> Please select an industry.
                      </div>
                    </div>
                    <div className="field-group">
                      <label className="field-label">Company Size <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-people field-icon"></i>
                        <select className={`field-input ${touched.companySize ? 'user-touched' : ''}`} name="companySize" value={formData.companySize} onChange={handleChange} onBlur={handleBlur} required>
                          <option value="" disabled>Select</option>
                          <option value="1-10 employees">1-10 employees</option>
                          <option value="11-50 employees">11-50 employees</option>
                          <option value="51-200 employees">51-200 employees</option>
                          <option value="201-500 employees">201-500 employees</option>
                          <option value="500+ employees">500+ employees</option>
                        </select>
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> Please select company size.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* --- STEP 2: Details & Media --- */}
              {currentStep === 2 && (
                <div className="animate-fade-in">
                  <h6 className="fw-bold mb-4 text-primary text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '1px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>Company Details</h6>
                  
                  <div className="two-col">
                    <div className="field-group">
                      <label className="field-label">City <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-geo-alt field-icon"></i>
                        <input className={`field-input ${touched.city ? 'user-touched' : ''}`} type="text" name="city" value={formData.city} onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength="50" autoComplete="address-level2" />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> City is required and must contain letters.
                      </div>
                    </div>
                    <div className="field-group">
                      <label className="field-label">State <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-map field-icon"></i>
                        <input ref={stateRef} className={`field-input ${touched.state ? 'user-touched' : ''}`} type="text" name="state" value={formData.state} onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength="50" autoComplete="address-level1" />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> {formData.city && formData.state && formData.city.trim().toLowerCase() === formData.state.trim().toLowerCase() ? 'City and State cannot be identical.' : 'State is required and must contain letters.'}
                      </div>
                    </div>
                  </div>

                  <div className="field-group">
                    <label className="field-label">Founded Year <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-calendar-event field-icon"></i>
                      <select className="field-input" name="foundedYear" value={formData.foundedYear} onChange={handleChange} style={{ appearance: 'auto' }}>
                        <option value="" disabled>Select Year</option>
                        {Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i).map(y => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="field-group">
                    <div className="d-flex justify-content-between">
                      <label className="field-label">Short Company Description <span className="required-asterisk">*</span></label>
                      <span style={{ fontSize: '0.8rem', color: formData.description?.length >= 500 ? '#dc2626' : '#6b7280' }}>
                        {formData.description?.length || 0}/500
                      </span>
                    </div>
                    <div className="field-input-wrap">
                      <i className="bi bi-card-text field-icon" style={{ top: '14px' }}></i>
                      <textarea className={`field-input ${touched.description ? 'user-touched' : ''}`} name="description"
                        placeholder="Briefly describe your company..." value={formData.description}
                        onChange={handleChange} onBlur={handleBlur} required minLength="20" maxLength="500" rows="3" style={{ resize: 'vertical' }}></textarea>
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> Description must be at least 20 characters.
                    </div>
                  </div>


                  <h6 className="fw-bold mb-4 mt-5 text-primary text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '1px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>Links & Social</h6>

                  <div className="two-col">
                    <div className="field-group">
                      <label className="field-label">Company Website <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-globe field-icon"></i>
                        <input className={`field-input ${touched.website && formData.website ? 'user-touched' : ''}`} type="url" name="website" placeholder="https://www.acmecorp.com" value={formData.website} onChange={handleChange} onBlur={handleBlur} maxLength={200} autoComplete="url" pattern="^https?://.+" />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> Please enter a valid website URL.
                      </div>
                    </div>
                    <div className="field-group">
                      <label className="field-label">LinkedIn Page <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-linkedin field-icon"></i>
                        <input className={`field-input ${touched.linkedin && formData.linkedin ? 'user-touched' : ''}`} type="url" name="linkedin" placeholder="https://www.linkedin.com/company/example" value={formData.linkedin} onChange={handleChange} onBlur={handleBlur} maxLength={200} autoComplete="url" pattern="^https?://.*linkedin\.com.*" />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> Please enter a valid LinkedIn URL.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </form>
          </div>

          <div className="modal-footer border-top-0 px-4 px-md-5 pb-5 pt-3 bg-white d-flex justify-content-between align-items-center">
            {currentStep === 1 ? (
              <button type="button" className="btn btn-light fw-bold px-4 py-2 rounded-pill shadow-sm" onClick={onHide} style={{ color: '#475569', border: '1px solid #e2e8f0', minWidth: '120px' }} disabled={isLoading}>
                Cancel
              </button>
            ) : (
              <button type="button" className="btn btn-light fw-bold px-4 py-2 rounded-pill shadow-sm" onClick={handleBack} style={{ color: '#475569', border: '1px solid #e2e8f0', minWidth: '120px' }} disabled={isLoading}>
                <i className="bi bi-arrow-left me-2"></i> Back
              </button>
            )}

            {currentStep === 1 ? (
              <button type="button" className="submit-btn m-0 shadow-sm" onClick={handleNext} style={{ width: 'auto', padding: '10px 24px', borderRadius: '12px' }}>
                Next Step <i className="bi bi-arrow-right ms-2"></i>
              </button>
            ) : (
              <button type="button" className="submit-btn m-0 shadow-sm" onClick={handleSubmit} disabled={isLoading} style={{ width: 'auto', padding: '10px 24px', borderRadius: '12px' }}>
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

export default UpdateCompanyProfile;
