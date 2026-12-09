import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPasswordAPI } from '../services/api';
import { toast } from 'react-toastify';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const confirmPasswordRef = useRef(null);
  
  const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '' });
  const [touched, setTouched] = useState({ email: false, password: false, confirmPassword: false });
  const [status, setStatus] = useState({ loading: false, success: false, message: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (!touched[e.target.name]) {
      setTouched({ ...touched, [e.target.name]: true });
    }
    
    if (e.target.name === 'confirmPassword' || e.target.name === 'password') {
      if (confirmPasswordRef.current) {
        confirmPasswordRef.current.setCustomValidity('');
      }
    }
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    // Check custom validity for passwords
    if (formData.password !== formData.confirmPassword) {
      if (confirmPasswordRef.current) {
        confirmPasswordRef.current.setCustomValidity("Passwords do not match.");
      }
    } else {
      if (confirmPasswordRef.current) {
        confirmPasswordRef.current.setCustomValidity('');
      }
    }

    // Mark all as touched
    setTouched({ email: true, password: true, confirmPassword: true });
    
    if (form.checkValidity() === false) {
      e.stopPropagation();
      return;
    }

    setStatus({ loading: true, success: false, message: '' });

    try {
      const response = await forgotPasswordAPI({
        email: formData.email,
        password: formData.password
      });
      
      setStatus({ 
        loading: false, 
        success: true, 
        message: response.message || 'Password reset successfully!' 
      });

      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 3000);

    } catch (error) {
      setStatus({ loading: false, success: false, message: '' });
      toast.error(error.message || 'Verification failed. Please check your details.');
    }
  };

  return (
    <div className="d-flex py-5" style={{ minHeight: '100vh', backgroundColor: '#f8fafc', overflowY: 'auto' }}>
      <div className="container py-4 m-auto">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6 col-xl-5">
            <div className="card border-0 rounded-4 overflow-hidden mb-4 animate-fade-in" style={{ boxShadow: '0 20px 60px rgba(0, 0, 0, 0.08)' }}>
              <div className="p-4 p-md-5">
                
                <div className="text-center mb-4">
                  <div className="bg-primary bg-opacity-10 d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{ width: '64px', height: '64px' }}>
                    <i className="bi bi-shield-lock-fill text-primary" style={{ fontSize: '1.75rem' }}></i>
                  </div>
                  <h3 className="fw-bolder mb-2" style={{ color: '#0f172a' }}>Reset Your Password</h3>
                  <p className="text-secondary mb-0">Verify your account details to reset your password instantly.</p>
                </div>

                {status.success && (
                  <div className="alert alert-success d-flex flex-column align-items-center gap-2 text-center" role="alert" style={{ padding: '24px', marginBottom: '24px', borderRadius: '12px' }}>
                    <i className="bi bi-check-circle-fill fs-1 text-success"></i>
                    <div>
                      <strong style={{ fontSize: '1.05rem', color: '#065f46' }}>Password Reset Successful!</strong>
                      <p className="mb-0 mt-2" style={{ color: '#064e3b', fontSize: '0.9rem' }}>You can now login with your new password.</p>
                      <p className="mb-0 mt-1 small" style={{ color: '#047857' }}>Redirecting to login...</p>
                    </div>
                  </div>
                )}

                {!status.success && (
                  <form onSubmit={handleSubmit} noValidate>
                    
                    <div className="field-group">
                      <label className="field-label">Email Address <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-envelope field-icon"></i>
                        <input
                          type="email"
                          name="email"
                          className={`field-input ${touched.email ? 'user-touched' : ''}`}
                          placeholder="Enter your registered email"
                          value={formData.email}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          required
                          onInvalid={(e) => e.preventDefault()}
                        />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> Please enter a valid email address.
                      </div>
                    </div>

                    <div className="field-group">
                      <label className="field-label">New Password <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-lock field-icon"></i>
                        <input
                          type="password"
                          name="password"
                          className={`field-input ${touched.password ? 'user-touched' : ''}`}
                          placeholder="Enter new password"
                          value={formData.password}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          required
                          minLength="4"
                          onInvalid={(e) => e.preventDefault()}
                        />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px', alignItems: 'flex-start' }}>
                        <i className="bi bi-shield-lock" style={{ marginTop: '2px' }}></i>
                        <div style={{ marginLeft: '4px' }}>
                          Password must be at least 4 characters.
                        </div>
                      </div>
                    </div>

                    <div className="field-group" style={{ marginBottom: '32px' }}>
                      <label className="field-label">Confirm New Password <span className="required-asterisk">*</span></label>
                      <div className="field-input-wrap">
                        <i className="bi bi-shield-check field-icon"></i>
                        <input
                          type="password"
                          name="confirmPassword"
                          className={`field-input ${touched.confirmPassword ? 'user-touched' : ''}`}
                          placeholder="Confirm new password"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          required
                          minLength="4"
                          ref={confirmPasswordRef}
                          onInvalid={(e) => e.preventDefault()}
                        />
                      </div>
                      <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                        <i className="bi bi-exclamation-circle"></i> {formData.confirmPassword.length < 4 ? 'Password must be at least 4 characters.' : 'Passwords do not match.'}
                      </div>
                    </div>

                    <div className="btn-group">
                      <button 
                        type="submit" 
                        className="submit-btn" 
                        disabled={status.loading}
                      >
                        {status.loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Resetting...
                          </>
                        ) : (
                          'Reset Password'
                        )}
                      </button>
                    </div>
                    
                    <div className="login-note" style={{ marginTop: '24px', borderTop: '1px solid #f3f4f6', paddingTop: '24px', textAlign: 'center' }}>
                      Remember your password? <Link to="/login" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>Back to Login</Link>
                    </div>
                    
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
