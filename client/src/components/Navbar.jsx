import React from "react";
import { Link, NavLink } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-lg bg-white sticky-top shadow-sm border-bottom py-3">
      <div className="container">

        {/* Logo */}
        <Link
          to="/"
          className="navbar-brand d-flex align-items-center gap-2 text-decoration-none"
        >
          <div
            className="brand-icon"
            style={{ width: '38px', height: '38px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(37,99,235,0.2)' }}
          >
            <i className="bi bi-briefcase-fill" style={{ fontSize: '1.1rem' }}></i>
          </div>
          <span className="brand-name" style={{ fontSize: '1.45rem' }}>InternHub</span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMain"
          aria-controls="navbarMain"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar */}
        <div className="collapse navbar-collapse" id="navbarMain">

          {/* Navigation Links */}
          <ul className="navbar-nav mx-auto gap-lg-3">

            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/">
                Home
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/internships">
                Internships
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/how-it-works">
                How It Works
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/about">
                About Us
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/contact">
                Contact Us
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link fw-medium" to="/faqs">
                FAQs
              </NavLink>
            </li>

          </ul>

          {/* Right Side Buttons */}
          <div className="d-flex flex-column flex-lg-row align-items-stretch gap-2 mt-3 mt-lg-0">
            {(() => {
              const token = localStorage.getItem('token');
              const userStr = localStorage.getItem('user');
              if (token && userStr) {
                try {
                  const user = JSON.parse(userStr);
                  let dashboardPath = '/login';
                  if (user.role === 'student') dashboardPath = '/student/dashboard';
                  else if (user.role === 'company') dashboardPath = '/company/dashboard';
                  else if (user.role === 'admin') dashboardPath = '/admin/dashboard';
                  
                  return (
                    <Link to={dashboardPath} className="btn navbar-action-btn navbar-login-btn">
                      <i className="bi bi-speedometer2 me-2"></i>
                      Dashboard
                    </Link>
                  );
                } catch (e) {
                  // Fallback if parsing fails
                }
              }
              
              return (
                <>
                  <Link to="/login" className="btn navbar-action-btn navbar-login-btn">
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                    Login
                  </Link>
                  <Link to="/signup" className="btn navbar-action-btn navbar-signup-btn">
                    Register
                    <i className="bi bi-arrow-right ms-2"></i>
                  </Link>
                </>
              );
            })()}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;