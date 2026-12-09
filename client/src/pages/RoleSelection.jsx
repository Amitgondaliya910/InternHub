import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const RoleSelection = () => {
  const navigate = useNavigate();

  return (
    <>
      <div className="reg-container">
        <div className="reg-form-container animate-fade-in">
          
          <Link to="/" className="brand-header">
            <div className="brand-icon">
              <i className="bi bi-briefcase-fill" style={{ fontSize: '1.2rem' }}></i>
            </div>
            <span className="brand-name">InternHub</span>
          </Link>

          <div className="form-header">
            <h2>Join InternHub Today</h2>
            <div className="step-badge">
              Select your account type
            </div>
          </div>

          <div className="role-options">
            <button 
              className="role-option" 
              onClick={() => navigate('/signup/student')}
            >
              <div className="role-option-icon student-icon">
                <i className="bi bi-mortarboard"></i>
              </div>
              <div className="role-option-content">
                <h3>I'm a Student</h3>
                <p>Find internships and build your career</p>
              </div>
            </button>

            <button 
              className="role-option" 
              onClick={() => navigate('/signup/company')}
            >
              <div className="role-option-icon company-icon">
                <i className="bi bi-buildings"></i>
              </div>
              <div className="role-option-content">
                <h3>I'm a Company</h3>
                <p>Hire talent and post opportunities</p>
              </div>
            </button>
          </div>

          <div className="login-note">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>

        </div>
      </div>
    </>
  );
};

export default RoleSelection;
