import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerStudentAPI } from '../services/api';
import { toast } from 'react-toastify';

const Register = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', mobile: '', password: '', confirmPassword: '',
    collegeName: '', degree: '', branch: '', currentYear: '', graduationYear: '', city: '', state: '', skills: []
  });
  const [touched, setTouched] = useState({});
  const [skillInput, setSkillInput] = useState('');
  const navigate = useNavigate();
  const confirmPasswordRef = useRef(null);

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
    setFormData({ ...formData, [e.target.name]: e.target.value });
    
    // Set touched immediately for live validation
    if (!touched[e.target.name]) {
      setTouched(prev => ({ ...prev, [e.target.name]: true }));
    }

    // Clear custom validity on change if it's the confirm password field
    if (e.target.name === 'confirmPassword' || e.target.name === 'password') {
      if (confirmPasswordRef.current) {
        confirmPasswordRef.current.setCustomValidity('');
      }
    }
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    // Check custom validity for passwords in Step 1
    if (step === 1) {
      if (formData.password !== formData.confirmPassword) {
        if (confirmPasswordRef.current) {
          confirmPasswordRef.current.setCustomValidity("Passwords do not match.");
        }
      } else {
        if (confirmPasswordRef.current) {
          confirmPasswordRef.current.setCustomValidity('');
        }
      }
    }

    // Touch all fields for the current step
    if (step === 1) {
      setTouched({ ...touched, firstName: true, lastName: true, email: true, mobile: true, password: true, confirmPassword: true });
    } else {
      setTouched({ ...touched, collegeName: true, degree: true, branch: true, currentYear: true, graduationYear: true, city: true, state: true });
    }

    if (form.checkValidity() === false) {
      e.stopPropagation();
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid && firstInvalid.type === 'checkbox') {
        firstInvalid.reportValidity();
      }
      return;
    }

    if (step === 1) {
      setStep(2);
    } else {
      try {
        const response = await registerStudentAPI({
          ...formData,
          email: formData.email.replace(/\s/g, '') // sanitize email
        });
        if (response.success) {
          toast.success('Registration successful! Please sign in.');
          navigate('/login');
        }
      } catch (error) {
        toast.error(error.message || 'Registration failed.');
      }
    }
  };

  const handleBack = () => setStep(1);

  const currentYearVal = new Date().getFullYear();
  const years = Array.from({ length: 7 }, (_, i) => currentYearVal + i);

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
            <h2>Create Student Account</h2>
            <p>Join InternHub and start applying for internships</p>
          </div>

          {/* Progress Bar */}
          <div className="d-flex justify-content-center mb-4 pb-2">
            <div className="d-flex justify-content-between align-items-start w-100 position-relative" style={{ maxWidth: '350px' }}>
              <div className="position-absolute" style={{ left: '25px', right: '25px', height: '4px', backgroundColor: '#e5e7eb', top: '25px', transform: 'translateY(-50%)', zIndex: 0, borderRadius: '4px' }}></div>
              <div className="position-absolute" style={{ left: '25px', height: '4px', backgroundColor: '#2563eb', top: '25px', transform: 'translateY(-50%)', zIndex: 1, borderRadius: '4px', transition: 'width 0.4s ease', width: step === 1 ? '0%' : 'calc(100% - 50px)' }}></div>
              <div className="d-flex flex-column align-items-center position-relative" style={{ zIndex: 2 }}>
                <div className="d-flex align-items-center justify-content-center rounded-circle text-white shadow-sm" style={{ width: '50px', height: '50px', fontWeight: '700', fontSize: '1.2rem', background: step >= 1 ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : '#f3f4f6', color: step >= 1 ? 'white' : '#9ca3af', transition: 'transform 0.3s' }}>1</div>
                <span className="mt-2 fw-semibold" style={{ fontSize: '0.85rem', color: step >= 1 ? '#2563eb' : '#9ca3af' }}>Account</span>
              </div>
              <div className="d-flex flex-column align-items-center position-relative" style={{ zIndex: 2 }}>
                <div className="d-flex align-items-center justify-content-center rounded-circle" style={{ width: '50px', height: '50px', fontWeight: '700', fontSize: '1.2rem', background: step >= 2 ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : '#f3f4f6', color: step >= 2 ? 'white' : '#9ca3af', transition: 'transform 0.3s', boxShadow: step >= 2 ? '0 4px 6px rgba(0,0,0,0.1)' : 'none' }}>2</div>
                <span className="mt-2 fw-semibold" style={{ fontSize: '0.85rem', color: step >= 2 ? '#2563eb' : '#9ca3af' }}>Academic</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate onInvalidCapture={(e) => {
            if (e.target.type !== 'checkbox') {
              e.preventDefault();
            }
          }}>

            {step === 1 && (
              <div className="step-content animate-fade-in">
                <div className="two-col">
                  <div className="field-group">
                    <label className="field-label">First Name <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-person field-icon"></i>
                      <input className={`field-input ${touched.firstName ? 'user-touched' : ''}`} type="text" name="firstName"
                        placeholder="John" value={formData.firstName}
                        onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength="50" pattern="^[A-Za-z\s]+$" />
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> Please enter a valid name.
                    </div>
                  </div>
                  <div className="field-group">
                    <label className="field-label">Last Name <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-person field-icon"></i>
                      <input className={`field-input ${touched.lastName ? 'user-touched' : ''}`} type="text" name="lastName"
                        placeholder="Doe" value={formData.lastName}
                        onChange={handleChange} onBlur={handleBlur} required minLength="2" maxLength="50" pattern="^[A-Za-z\s]+$" />
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> Please enter a valid name.
                    </div>
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label">Email Address <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-envelope field-icon"></i>
                    <input className={`field-input ${touched.email ? 'user-touched' : ''}`} type="email" name="email" id="email"
                      placeholder="john@example.com" value={formData.email}
                      onChange={handleChange} onBlur={handleBlur} required />
                  </div>
                  <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                    <i className="bi bi-exclamation-circle"></i> Please enter a valid email address.
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label">Mobile Number <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-phone field-icon"></i>
                    <input className={`field-input ${touched.mobile ? 'user-touched' : ''}`} type="tel" name="mobile"
                      placeholder="e.g. 9876543210" value={formData.mobile} pattern="^[0-9]{10}$" minLength="10" maxLength="10"
                      onChange={handleChange} onBlur={handleBlur} required />
                  </div>
                  <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                    <i className="bi bi-exclamation-circle"></i> Mobile number must be exactly 10 digits.
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label">Password <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-lock field-icon"></i>
                    <input className={`field-input ${touched.password ? 'user-touched' : ''}`}
                      type="password" name="password"
                      placeholder="Create a strong password" value={formData.password} minLength="4"
                      onChange={handleChange} onBlur={handleBlur} required />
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
                      type="password" name="confirmPassword"
                      placeholder="Confirm your password" value={formData.confirmPassword} minLength="4"
                      onChange={handleChange} onBlur={handleBlur} required ref={confirmPasswordRef} />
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
                  <label className="field-label">College Name <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-building field-icon"></i>
                    <input className={`field-input ${touched.collegeName ? 'user-touched' : ''}`} type="text" name="collegeName"
                      placeholder="e.g. Stanford University" value={formData.collegeName} minLength="2"
                      onChange={handleChange} onBlur={handleBlur} required />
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
                      <input className={`field-input ${touched.degree ? 'user-touched' : ''}`} type="text" name="degree"
                        placeholder="e.g. B.Tech" value={formData.degree} minLength="2"
                        onChange={handleChange} onBlur={handleBlur} required />
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> Degree is required.
                    </div>
                  </div>
                  <div className="field-group">
                    <label className="field-label">Branch <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-journal-text field-icon"></i>
                      <input className={`field-input ${touched.branch ? 'user-touched' : ''}`} type="text" name="branch"
                        placeholder="e.g. Computer Science" value={formData.branch} minLength="2"
                        onChange={handleChange} onBlur={handleBlur} required />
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
                      <i className="bi bi-clock field-icon"></i>
                      <select className={`field-input ${touched.currentYear ? 'user-touched' : ''}`} name="currentYear"
                        value={formData.currentYear} onChange={handleChange} onBlur={handleBlur} required>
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
                    <label className="field-label">Grad Year <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-calendar-event field-icon"></i>
                      <select className={`field-input ${touched.graduationYear ? 'user-touched' : ''}`} name="graduationYear"
                        value={formData.graduationYear} onChange={handleChange} onBlur={handleBlur} required>
                        <option value="" disabled>Select Year</option>
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> Please select a valid year.
                    </div>
                  </div>
                </div>

                <div className="two-col">
                  <div className="field-group">
                    <label className="field-label">City <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-geo-alt field-icon"></i>
                      <input className={`field-input ${touched.city ? 'user-touched' : ''}`} type="text" name="city"
                        placeholder="e.g. Mumbai" value={formData.city} minLength="2"
                        onChange={handleChange} onBlur={handleBlur} required />
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> City is required.
                    </div>
                  </div>
                  <div className="field-group">
                    <label className="field-label">State <span className="required-asterisk">*</span></label>
                    <div className="field-input-wrap">
                      <i className="bi bi-map field-icon"></i>
                      <input className={`field-input ${touched.state ? 'user-touched' : ''}`} type="text" name="state"
                        placeholder="e.g. Maharashtra" value={formData.state} minLength="2"
                        onChange={handleChange} onBlur={handleBlur} required />
                    </div>
                    <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle"></i> State is required.
                    </div>
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label">Skills</label>
                  <div className="field-input-wrap">
                    <i className="bi bi-stars field-icon"></i>
                    <input className="field-input" style={{ paddingRight: '72px' }} type="text"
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
                </div>

                <div className="terms-row">
                  <input type="checkbox" id="terms" name="terms" className="custom-checkbox" required />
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

export default Register;
