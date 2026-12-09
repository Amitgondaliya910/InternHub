import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { completeCompanyProfileAPI } from '../services/api';

const CompleteCompanyProfile = () => {
  const [formData, setFormData] = useState({
    website: '', description: '', linkedin: '', foundedYear: '', techStack: '', benefits: '', logo: null
  });
  const [touched, setTouched] = useState({});
  const [logoPreview, setLogoPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const [logoError, setLogoError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (!touched[e.target.name]) {
      setTouched(prev => ({ ...prev, [e.target.name]: true }));
    }
    
    // Custom description trim validation
    if (e.target.name === 'description') {
      const val = e.target.value;
      if (val.trim().length < 20) {
        e.target.setCustomValidity("Description must be at least 20 characters.");
      } else {
        e.target.setCustomValidity("");
      }
    }
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
    if (e.target.name === 'description') {
      setFormData(prev => ({ ...prev, description: prev.description.trim() }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setTouched(Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), { logo: true }));

    if (!formData.logo || formData.description.trim().length < 20 || logoError) {
      if (!formData.logo && !logoError) setLogoError('Company logo is required.');
      return; 
    }

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid && firstInvalid.type === 'checkbox') {
        firstInvalid.reportValidity();
      }
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error("No auth token found. Please log in again.");

      const data = new FormData();
      data.append('description', formData.description.trim());
      data.append('website', formData.website);
      data.append('linkedin', formData.linkedin);
      if (formData.foundedYear) data.append('foundedYear', formData.foundedYear);
      if (formData.techStack) data.append('techStack', formData.techStack);
      if (formData.benefits) data.append('benefits', formData.benefits);
      if (formData.logo) data.append('logo', formData.logo);

      const response = await completeCompanyProfileAPI(data, token);

      if (response.success) {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const user = JSON.parse(userStr);
          user.profileCompleted = true;
          localStorage.setItem('user', JSON.stringify(user));
        }

        toast.success('Profile completed successfully!');
        navigate('/company/dashboard');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to complete profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const currentYearVal = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYearVal - i);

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

        <form onSubmit={handleSubmit} style={{ marginTop: '32px' }} noValidate>

          <div className="field-group">
            <label className="field-label">Company Logo Upload <span className="required-asterisk">*</span> <span style={{ fontWeight: 400, color: '#6b7280' }}></span></label>
            <div
              style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '16px', border: (touched.logo && (!formData.logo || logoError)) ? '1.5px dashed #dc3545' : '1.5px dashed #d1d5db', borderRadius: '12px', padding: '16px', background: (touched.logo && (!formData.logo || logoError)) ? '#fef2f2' : '#f8fafc', cursor: 'pointer', transition: 'all 0.2s ease' }}
              onMouseEnter={(e) => { if (!touched.logo || (formData.logo && !logoError)) e.currentTarget.style.borderColor = '#2563eb' }}
              onMouseLeave={(e) => { if (!touched.logo || (formData.logo && !logoError)) e.currentTarget.style.borderColor = '#d1d5db' }}
              onClick={(e) => {
                if (e.target.closest('.remove-btn')) return;
                document.getElementById('companyLogoInput').click();
                setTouched(prev => ({ ...prev, logo: true }));
              }}
            >
              <input
                id="companyLogoInput"
                type="file"
                name="logo"
                accept="image/svg+xml, image/png, image/jpeg, image/gif"
                style={{ display: 'none' }}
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
                    reader.onloadend = () => {
                      setLogoPreview(reader.result);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />

              <div style={{ width: '60px', height: '60px', borderRadius: '10px', background: '#fff', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                ) : (
                  <i className="bi bi-cloud-arrow-up" style={{ fontSize: '1.8rem', color: '#9ca3af' }}></i>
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
              <div className="invalid-feedback d-block mt-1"><i className="bi bi-exclamation-circle me-1"></i>{logoError}</div>
            )}
            {touched.logo && !formData.logo && !logoError && (
              <div className="invalid-feedback d-block mt-1"><i className="bi bi-exclamation-circle me-1"></i>Company logo is required.</div>
            )}
          </div>

          <div className="field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <label className="field-label">Short Company Description <span className="required-asterisk">*</span></label>
              <span style={{ fontSize: '0.8rem', color: formData.description.length >= 500 ? '#dc2626' : '#6b7280' }}>
                {formData.description.length}/500
              </span>
            </div>
            <div className="field-input-wrap">
              <i className="bi bi-card-text field-icon" style={{ top: '14px' }}></i>
              <textarea className={`field-input ${touched.description ? 'user-touched' : ''}`} name="description"
                placeholder="Briefly describe your company..." value={formData.description}
                onChange={handleChange} onBlur={handleBlur} required minLength="20" maxLength="500" rows="4" style={{ resize: 'vertical' }}></textarea>
            </div>
            <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
              <i className="bi bi-exclamation-circle"></i> Description must be at least 20 characters.
            </div>
          </div>


          <div className="two-col">
            <div className="field-group">
              <label className="field-label">Company Website <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
              <div className="field-input-wrap">
                <i className="bi bi-globe field-icon"></i>
                <input className={`field-input ${touched.website && formData.website ? 'user-touched' : ''}`} type="url" name="website"
                  placeholder="https://www.acmecorp.com" value={formData.website} pattern="^https?://.+"
                  onChange={handleChange} onBlur={handleBlur} maxLength={200} autoComplete="url" />
              </div>
              <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                <i className="bi bi-exclamation-circle"></i> Please enter a valid website URL.
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">LinkedIn Page <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
              <div className="field-input-wrap">
                <i className="bi bi-linkedin field-icon"></i>
                <input className={`field-input ${touched.linkedin && formData.linkedin ? 'user-touched' : ''}`} type="url" name="linkedin"
                  placeholder="https://www.linkedin.com/company/example" value={formData.linkedin} pattern="^https?://.*linkedin\.com.*"
                  onChange={handleChange} onBlur={handleBlur} maxLength={200} autoComplete="url" />
              </div>
              <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                <i className="bi bi-exclamation-circle"></i> Please enter a valid LinkedIn URL.
              </div>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Founded Year <span style={{ fontWeight: 400, color: '#6b7280' }}>(Optional)</span></label>
            <div className="field-input-wrap">
              <i className="bi bi-calendar-event field-icon"></i>
              <select className="field-input" name="foundedYear"
                value={formData.foundedYear} onChange={handleChange}>
                <option value="" disabled>Select Year</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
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

export default CompleteCompanyProfile;
