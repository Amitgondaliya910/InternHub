import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginUserAPI } from '../services/api';
import { toast } from 'react-toastify';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: false });
  const [touched, setTouched] = useState({ email: false, password: false });
  const [isReadOnly, setIsReadOnly] = useState({ email: true, password: true });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const redirectUrl = searchParams.get('redirect');

  React.useEffect(() => {
    // If user explicitly visits the Login page, ensure they are logged out
    // This prevents auto-logging in if they didn't intend to
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Live validation as soon as they start typing if not already touched
    if (!touched[e.target.name]) {
      setTouched({ ...touched, [e.target.name]: true });
    }
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
  };

  const handleSubmit = async (e) => {
    const form = e.currentTarget;
    e.preventDefault();
    
    // Unlock readOnly and mark all as touched on submit
    setIsReadOnly({ email: false, password: false });
    setTouched({ email: true, password: true });
    
    // Trigger Live Validation & Custom UI
    if (!formData.email.trim() || !formData.password || form.checkValidity() === false) {
      e.stopPropagation();
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid && firstInvalid.type === 'checkbox') {
        firstInvalid.reportValidity();
      }
      return;
    }
    
    setIsLoading(true);

    try {
      const response = await loginUserAPI({
        email: formData.email.replace(/\s/g, ''),
        password: formData.password
      });

      if (response.success) {
        // Store user data and token
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data));

        toast.success('Login successful!');

        // Redirect based on role and strict profile completion check
        if (response.data.role === 'student') {
          if (response.data.profileCompleted === true) {
            navigate(redirectUrl || '/student/dashboard', { replace: true });
          } else {
            navigate('/complete-student-profile', { replace: true });
          }
        } else if (response.data.role === 'company') {
          if (response.data.profileCompleted === true) {
            navigate('/company/dashboard', { replace: true });
          } else {
            navigate('/complete-company-profile', { replace: true });
          }
        } else if (response.data.role === 'admin') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      }
    } catch (error) {
      toast.error(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper" style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>

      {/* Side Panel - hidden on smaller screens */}
      <div className="login-side-panel d-none d-lg-flex" style={{
        flex: 45,
        background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
        color: 'white',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '60px 40px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Dynamic Abstract Background Elements */}
        <div style={{ position: 'absolute', top: '-15%', right: '-15%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 60%)', borderRadius: '50%', filter: 'blur(40px)' }}></div>
        <div style={{ position: 'absolute', bottom: '-10%', left: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(59,130,246,0.4) 0%, rgba(255,255,255,0) 60%)', borderRadius: '50%', filter: 'blur(40px)' }}></div>

        {/* Decorative Circles */}
        <div style={{ position: 'absolute', top: '10%', right: '15%', width: '120px', height: '120px', border: '2px solid rgba(255,255,255,0.1)', borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', bottom: '15%', left: '10%', width: '60px', height: '60px', border: '4px solid rgba(255,255,255,0.15)', borderRadius: '50%' }}></div>

        <div style={{ maxWidth: '480px', position: 'relative', zIndex: 1, width: '100%' }}>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', padding: '8px 16px', background: 'rgba(255,255,255,0.1)', borderRadius: '50px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)', marginBottom: '32px' }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#60a5fa', boxShadow: '0 0 10px #60a5fa' }}></span>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, letterSpacing: '0.5px' }}>INTERNSHIP PLATFORM</span>
          </div>

          <h1 style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '24px', letterSpacing: '-1.5px', lineHeight: 1.15 }}>
            Find Your <br />Dream <span style={{ color: '#93c5fd' }}>Internship</span>
          </h1>

          <p style={{ fontSize: '1.15rem', lineHeight: '1.6', opacity: 0.9, marginBottom: '48px', fontWeight: 300 }}>
            Connect with top-tier companies, gain real-world experience, and kickstart your career through our exclusive student network.
          </p>

          {/* Glassmorphism Feature Card */}
          <div style={{ padding: '24px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '24px', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="bi bi-briefcase-fill" style={{ fontSize: '1.4rem', color: '#fff' }}></i>
              </div>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 4px 0' }}>Premium Employers</h4>
                <p style={{ fontSize: '0.85rem', opacity: 0.8, margin: 0 }}>Verified companies actively hiring students</p>
              </div>
            </div>

            <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 0 20px 0' }}></div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fff', border: '2px solid rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}><img src="https://ui-avatars.com/api/?name=A+B&background=random" style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" /></div>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fff', border: '2px solid rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: '-16px', overflow: 'hidden' }}><img src="https://ui-avatars.com/api/?name=C+D&background=random" style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" /></div>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fff', border: '2px solid rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: '-16px', overflow: 'hidden' }}><img src="https://ui-avatars.com/api/?name=E+F&background=random" style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" /></div>
              </div>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>5,000+ Students Placed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Login Form Side */}
      <div className="login-form-side" style={{ flex: 55, display: 'flex', backgroundColor: '#f8fafc', padding: '24px', position: 'relative', zIndex: 10, minHeight: '100vh', overflowY: 'auto' }}>
        <div className="reg-form-container animate-fade-in" style={{ maxWidth: '440px', width: '100%', margin: 'auto', boxShadow: '0 20px 60px rgba(0, 0, 0, 0.08)' }}>

          <Link to="/" className="brand-header">
            <div className="brand-icon">
              <i className="bi bi-briefcase-fill" style={{ fontSize: '1.2rem' }}></i>
            </div>
            <span className="brand-name">InternHub</span>
          </Link>

          <div className="form-header" style={{ marginBottom: '36px' }}>
            <h2>Welcome Back</h2>
            <div className="step-badge">
              Sign in to your account
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate autoComplete="off">
            {/* Hidden inputs to absorb browser credential autofill */}
            <input type="text" name="prevent_autofill_email" autoComplete="username" style={{ position: 'absolute', opacity: 0, height: 0, width: 0, pointerEvents: 'none' }} tabIndex={-1} aria-hidden="true" />
            <input type="password" name="prevent_autofill_password" autoComplete="current-password" style={{ position: 'absolute', opacity: 0, height: 0, width: 0, pointerEvents: 'none' }} tabIndex={-1} aria-hidden="true" />
            
            <div className="field-group">
              <label className="field-label">Email Address <span className="required-asterisk">*</span></label>
              <div className="field-input-wrap">
                <i className="bi bi-envelope field-icon"></i>
                <input
                  className={`field-input ${touched.email ? 'user-touched' : ''}`}
                  type="email"
                  name="email"
                  id="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  onFocus={() => setIsReadOnly((prev) => ({ ...prev, email: false }))}
                  readOnly={isReadOnly.email}
                  autoComplete="off"
                  required
                  onInvalid={(e) => e.preventDefault()}
                />
              </div>
              <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                <i className="bi bi-exclamation-circle"></i> Please enter a valid email address.
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">Password <span className="required-asterisk">*</span></label>
              <div className="field-input-wrap">
                <i className="bi bi-lock field-icon"></i>
                <input
                  className={`field-input ${touched.password ? 'user-touched' : ''}`}
                  type="password"
                  name="password"
                  id="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  onFocus={() => setIsReadOnly((prev) => ({ ...prev, password: false }))}
                  readOnly={isReadOnly.password}
                  autoComplete="new-password"
                  required
                  minLength="4"
                  onInvalid={(e) => e.preventDefault()}
                />
              </div>
              <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                <i className="bi bi-exclamation-circle"></i> Password must be at least 4 characters.
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                <div className="terms-row" style={{ margin: 0 }}>
                  <input
                    type="checkbox"
                    id="rememberMe"
                    className="custom-checkbox"
                    checked={formData.rememberMe}
                    onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                    required
                  />
                  <label htmlFor="rememberMe" style={{ fontWeight: 500, fontSize: '0.85rem', color: '#4b5563' }}>Remember me</label>
                </div>
                <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>
                  Forgot Password?
                </Link>
              </div>
            </div>

            <div className="btn-group" style={{ marginTop: '32px' }}>
              <button type="submit" className="submit-btn" disabled={isLoading}>
                {isLoading ? 'Signing in...' : (
                  <>Sign In <i className="bi bi-box-arrow-in-right"></i></>
                )}
              </button>
            </div>
          </form>

          <div className="login-note">
            Don't have an account? <Link to={`/signup${redirectUrl ? `?redirect=${encodeURIComponent(redirectUrl)}` : ''}`}>Sign up here</Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
