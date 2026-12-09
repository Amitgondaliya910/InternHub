import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerCompanyAPI } from '../services/api';
import { toast } from 'react-toastify';

const CompanyRegister = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    companyName: '', email: '', mobile: '', password: '', confirmPassword: '', website: '',
    hrName: '', industry: '', companySize: '', city: '', state: '', description: '', logo: null
  });
  const [touched, setTouched] = useState({});
  const [logoPreview, setLogoPreview] = useState(null);
  const navigate = useNavigate();
  const confirmPasswordRef = useRef(null);
  const stateRef = useRef(null);
  
  React.useEffect(() => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (token && user?.role) {
      if (user.role === 'student') navigate('/student/dashboard');
      else if (user.role === 'company') navigate('/company/dashboard');
      else if (user.role === 'admin') navigate('/admin/dashboard');
    }
  }, [navigate]);

  const handleChange = (e) => {
    const val = e.target.value;
    setFormData(prev => ({ ...prev, [e.target.name]: val }));
    if (!touched[e.target.name]) {
      setTouched(prev => ({ ...prev, [e.target.name]: true }));
    }
    
    if (e.target.name === 'confirmPassword' || e.target.name === 'password') {
      if (confirmPasswordRef.current) confirmPasswordRef.current.setCustomValidity('');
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
    // Re-trigger validation on blur
    handleChange({ target: { name: e.target.name, value: e.target.value, setCustomValidity: (msg) => e.target.setCustomValidity(msg) } });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    if (step === 1) {
      if (formData.password !== formData.confirmPassword) {
        if (confirmPasswordRef.current) confirmPasswordRef.current.setCustomValidity("Passwords do not match.");
      } else {
        if (confirmPasswordRef.current) confirmPasswordRef.current.setCustomValidity('');
      }
    }

    if (step === 1) {
      setTouched(prev => ({ ...prev, companyName: true, email: true, mobile: true, password: true, confirmPassword: true }));
      // Validate inputs programmatically
      Array.from(form.elements).forEach(input => {
        if (['companyName'].includes(input.name)) handleChange({ target: input });
      });
    } else {
      setTouched(prev => ({ ...prev, hrName: true, industry: true, companySize: true, city: true, state: true }));
      Array.from(form.elements).forEach(input => {
        if (['hrName', 'city', 'state'].includes(input.name)) handleChange({ target: input });
      });
    }

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid && firstInvalid.type === 'checkbox') firstInvalid.reportValidity();
      return;
    }

    if (step === 1) {
      setStep(2);
    } else {
      try {
        const response = await registerCompanyAPI(formData);
        if (response.success) {
          toast.success('Company account created! Please sign in.');
          navigate('/login');
        }
      } catch (error) {
        toast.error(error.message || 'Registration failed.');
      }
    }
  };

  const handleBack = () => setStep(1);

  return (
    <>
      <div className="reg-container">
        <div className="reg-form-container">

          <Link to="/" className="brand-header">
            <div className="brand-icon">
              <i className="bi bi-briefcase-fill" style={{ fontSize: '1.2rem' }}></i>
            </div>
            <span className="brand-name">InternHub</span>
          </Link>

          <div className="form-header">
            <h2>Create Company Account</h2>
            <p>Join InternHub and start hiring top talent</p>
          </div>

          {/* Progress Bar */}
          <div className="d-flex justify-content-center mb-4 pb-2">
            <div className="d-flex justify-content-between align-items-start w-100 position-relative" style={{ maxWidth: '350px' }}>
              {/* Background Line */}
              <div className="position-absolute" style={{ left: '25px', right: '25px', height: '4px', backgroundColor: '#e5e7eb', top: '25px', transform: 'translateY(-50%)', zIndex: 0, borderRadius: '4px' }}></div>
              
              {/* Active Line Fill */}
              <div className="position-absolute" style={{ left: '25px', height: '4px', backgroundColor: '#2563eb', top: '25px', transform: 'translateY(-50%)', zIndex: 1, borderRadius: '4px', transition: 'width 0.4s ease', width: step === 1 ? '0%' : 'calc(100% - 50px)' }}></div>

              {/* Step 1 */}
              <div className="d-flex flex-column align-items-center position-relative" style={{ zIndex: 2 }}>
                <div className={`d-flex align-items-center justify-content-center rounded-circle text-white shadow-sm`} style={{ width: '50px', height: '50px', fontWeight: '700', fontSize: '1.2rem', background: step >= 1 ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : '#f3f4f6', color: step >= 1 ? 'white' : '#9ca3af', transition: 'transform 0.3s' }}>1</div>
                <span className={`mt-2 fw-semibold`} style={{ fontSize: '0.85rem', color: step >= 1 ? '#2563eb' : '#9ca3af' }}>Account</span>
              </div>

              {/* Step 2 */}
              <div className="d-flex flex-column align-items-center position-relative" style={{ zIndex: 2 }}>
                <div className={`d-flex align-items-center justify-content-center rounded-circle`} style={{ width: '50px', height: '50px', fontWeight: '700', fontSize: '1.2rem', background: step >= 2 ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : '#f3f4f6', color: step >= 2 ? 'white' : '#9ca3af', transition: 'transform 0.3s', boxShadow: step >= 2 ? '0 4px 6px rgba(0,0,0,0.1)' : 'none' }}>2</div>
                <span className={`mt-2 fw-semibold`} style={{ fontSize: '0.85rem', color: step >= 2 ? '#2563eb' : '#9ca3af' }}>Company</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>

            {step === 1 && (
              <div className="step-content animate-fade-in">
                
                <div className="field-group">
                  <label className="field-label">Company Name <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-building field-icon"></i>
                    <input className={`field-input ${touched.companyName ? 'user-touched' : ''}`} type="text" name="companyName"
                      placeholder="e.g. Acme Corp" value={formData.companyName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, companyName: val });
                        if (!touched.companyName) setTouched(prev => ({ ...prev, companyName: true }));
                        
                        const input = e.target;
                        if (!input.validity.valid) {
                          if (input.validity.patternMismatch) {
                            input.setCustomValidity("Company name must contain at least one letter and no invalid special characters.");
                          } else if (input.validity.valueMissing) {
                            input.setCustomValidity("Please enter a valid company name.");
                          }
                        } else {
                          input.setCustomValidity("");
                        }
                      }} onBlur={handleBlur} required minLength="2" maxLength="100" autoComplete="organization" />
                  </div>
                  <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                    <i className="bi bi-exclamation-circle"></i> Please enter a valid company name.
                  </div>
                </div>

                <div className="two-col">
                  <div className="field-group">
                    <label className="field-label">Official Company Email <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-envelope field-icon"></i>
                      <input className={`field-input ${touched.email ? 'user-touched' : ''}`} type="email" name="email"
                        placeholder="hr@acmecorp.com" value={formData.email}
                        onChange={handleChange} onBlur={handleBlur} required maxLength={100} autoComplete="email" inputMode="email" />
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> Please enter a valid company email address.
                    </div>
                  </div>
                  <div className="field-group">
                    <label className="field-label">Mobile Number <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-phone field-icon"></i>
                      <input className={`field-input ${touched.mobile ? 'user-touched' : ''}`} type="tel" name="mobile"
                        placeholder="9876543210" value={formData.mobile} pattern="^[0-9]{10}$"
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, ''); // only allow digits
                          setFormData({ ...formData, mobile: val });
                          if (!touched.mobile) setTouched(prev => ({ ...prev, mobile: true }));
                        }} onBlur={handleBlur} required maxLength={10} autoComplete="tel" inputMode="numeric" />
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> Enter a valid 10-digit mobile number.
                    </div>
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label">Password <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-lock field-icon"></i>
                    <input className={`field-input ${touched.password ? 'user-touched' : ''}`}
                      type="password" name="password"
                      placeholder="Create a strong password" value={formData.password} minLength="4"
                      onChange={handleChange} onBlur={handleBlur} required autoComplete="new-password" />
                  </div>
                  <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px', alignItems: 'flex-start' }}>
                    <i className="bi bi-shield-lock" style={{ marginTop: '2px' }}></i>
                    <div style={{ marginLeft: '4px' }}>
                      Password must be at least 4 characters.
                    </div>
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label">Confirm Password <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-shield-check field-icon"></i>
                    <input className={`field-input ${touched.confirmPassword ? 'user-touched' : ''}`}
                      type="password" name="confirmPassword" ref={confirmPasswordRef}
                      placeholder="Repeat your password" value={formData.confirmPassword} minLength="4"
                      onChange={handleChange} onBlur={handleBlur} required autoComplete="new-password" />
                  </div>
                  <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                    <i className="bi bi-exclamation-circle"></i> {formData.confirmPassword.length < 4 ? 'Password must be at least 4 characters.' : 'Passwords do not match.'}
                  </div>
                </div>



                <div className="btn-group">
                  <button type="submit" className="submit-btn">
                    Next Step <i className="bi bi-arrow-right"></i>
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="step-content animate-fade-in">

                <div className="field-group">
                  <label className="field-label">HR / Recruiter Name <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-person-badge field-icon"></i>
                    <input className={`field-input ${touched.hrName ? 'user-touched' : ''}`} type="text" name="hrName"
                      placeholder="Full Name" value={formData.hrName}
                      onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength={100} autoComplete="name" />
                  </div>
                  <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                    <i className="bi bi-exclamation-circle"></i> Please enter a valid name.
                  </div>
                </div>

                <div className="two-col">
                  <div className="field-group">
                    <label className="field-label">Industry <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-briefcase field-icon"></i>
                      <select className={`field-input ${touched.industry ? 'user-touched' : ''}`} name="industry"
                        value={formData.industry} onChange={handleChange} onBlur={handleBlur} required>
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
                      <select className={`field-input ${touched.companySize ? 'user-touched' : ''}`} name="companySize"
                        value={formData.companySize} onChange={handleChange} onBlur={handleBlur} required>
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

                <div className="two-col">
                  <div className="field-group">
                    <label className="field-label">City <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-geo-alt field-icon"></i>
                      <input className={`field-input ${touched.city ? 'user-touched' : ''}`} type="text" name="city"
                        placeholder="e.g. Bangalore" value={formData.city}
                        onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength={50} autoComplete="address-level2" />
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> City is required and must contain letters.
                    </div>
                  </div>
                  <div className="field-group">
                    <label className="field-label">State <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-map field-icon"></i>
                      <input className={`field-input ${touched.state ? 'user-touched' : ''}`} type="text" name="state" ref={stateRef}
                        placeholder="e.g. Karnataka" value={formData.state}
                        onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength={50} autoComplete="address-level1" />
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> {formData.city && formData.state && formData.city.trim().toLowerCase() === formData.state.trim().toLowerCase() ? 'City and State cannot be identical.' : 'State is required and must contain letters.'}
                    </div>
                  </div>
                </div>

                <div className="terms-row">
                  <input type="checkbox" id="terms" className="custom-checkbox" required />
                  <label htmlFor="terms">
                    I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link> <span className="required-asterisk">*</span>
                  </label>
                </div>

                <div className="btn-group">
                  <button type="button" className="back-btn" onClick={handleBack}>
                    <i className="bi bi-arrow-left"></i> Back
                  </button>
                  <button type="submit" className="submit-btn">
                    Create Account <i className="bi bi-check2"></i>
                  </button>
                </div>
              </div>
            )}

            <div className="login-note">
              Already have an account? <Link to="/login">Sign in</Link>
            </div>

          </form>
        </div>

      </div>
    </>
  );
};

export default CompanyRegister;
