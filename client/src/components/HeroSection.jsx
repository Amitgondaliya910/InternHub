import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const HeroSection = () => {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();

  const handleSearch = () => {
    navigate('/internships', { state: { searchKeyword: keyword, searchLocation: location } });
  };

  const handlePostInternship = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    if (!token) {
      toast.info("Please create a company account to post an internship.");
      navigate('/signup/company');
      return;
    }

    if (user?.role !== 'company') {
      toast.error("Only company accounts can post internships.");
      return;
    }

    try {
      // Dummy check to see if the user is blocked
      await axios.get('http://localhost:5001/api/company/profile/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // If success, navigate
      navigate('/company/post-internship');
    } catch (err) {
      if (err.response?.status === 403) {
        toast.error("Your account has been suspended by the admin. You cannot post internships.");
        localStorage.clear();
        navigate('/login');
      } else {
        toast.error("An error occurred. Please try again.");
      }
    }
  };

  return (
    <section className="hero-section min-vh-85 d-flex align-items-center">
      <div className="container py-5">
        <div className="row align-items-center g-5">
          
          {/* Left: Text + Search */}
          <div className="col-lg-7 text-center text-lg-start">
            <div className="badge bg-primary bg-opacity-10 text-primary mb-3 px-3 py-2 rounded-pill fw-semibold">
              #1 Internship Platform
            </div>
            <h1 className="display-4 fw-bolder mb-4 text-dark" style={{ lineHeight: '1.2' }}>
              Kickstart Your Career<br />with <span className="text-primary">InternHub</span>
            </h1>
            <p className="lead text-muted mb-5 pe-lg-4">
              Discover internship opportunities, build your skills, and launch your career. We connect ambitious talent with industry-leading companies.
            </p>

            {/* Search Bar */}
            <div className="search-box-container d-flex flex-column flex-md-row gap-2 mb-5">
              <div className="flex-grow-1 d-flex align-items-center px-3 py-2 py-md-1">
                <i className="bi bi-search text-muted me-2"></i>
                <input
                  type="text"
                  className="form-control border-0 shadow-none px-0 bg-transparent"
                  placeholder="Job title, keyword or company"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <div className="d-none d-md-block" style={{ width: '1px', background: '#dee2e6', margin: '8px 0' }}></div>
              <div className="flex-grow-1 d-flex align-items-center px-3 py-2 py-md-1">
                <i className="bi bi-geo-alt text-muted me-2"></i>
                <input
                  type="text"
                  className="form-control border-0 shadow-none px-0 bg-transparent"
                  placeholder="City, state or remote"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <button 
                className="btn btn-primary rounded-pill px-5 py-3 py-md-2 mt-1 mt-md-0 fw-semibold shadow-sm"
                onClick={handleSearch}
              >
                Search
              </button>
            </div>

            {/* CTA Buttons */}
            <div className="d-flex flex-wrap justify-content-center justify-content-lg-start gap-3">
              <Link to="/internships" className="btn btn-outline-primary btn-lg px-4 rounded-pill fw-semibold">
                Find Internships
              </Link>
              <button onClick={handlePostInternship} className="btn btn-outline-dark btn-lg px-4 rounded-pill fw-semibold">
                Post Internship
              </button>
            </div>
          </div>

          {/* Right: SVG Illustration */}
          <div className="col-lg-5 d-none d-lg-block text-center">
            <svg
              className="hero-shape"
              viewBox="0 0 480 480"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="240" cy="240" r="240" fill="#0d6efd" fillOpacity="0.05" />
              <circle cx="240" cy="240" r="175" fill="#0d6efd" fillOpacity="0.07" />

              {/* Main card mockup */}
              <rect x="100" y="140" width="280" height="200" rx="16" fill="white" stroke="#e9ecef" strokeWidth="1.5" />

              {/* Card content lines */}
              <rect x="120" y="165" width="60" height="60" rx="10" fill="#e8f0fe" />
              <text x="135" y="202" fontFamily="Inter" fontSize="22" fontWeight="800" fill="#0d6efd">G</text>

              <rect x="196" y="170" width="100" height="10" rx="5" fill="#212529" opacity="0.8" />
              <rect x="196" y="188" width="70" height="8" rx="4" fill="#dee2e6" />

              <rect x="120" y="244" width="1" height="1" rx="1" fill="transparent" />
              <line x1="120" y1="238" x2="360" y2="238" stroke="#f0f0f0" strokeWidth="1" />

              <rect x="120" y="252" width="12" height="12" rx="3" fill="#0d6efd" fillOpacity="0.2" />
              <rect x="138" y="254" width="70" height="8" rx="4" fill="#dee2e6" />
              <rect x="220" y="252" width="12" height="12" rx="3" fill="#0d6efd" fillOpacity="0.2" />
              <rect x="238" y="254" width="60" height="8" rx="4" fill="#dee2e6" />

              <rect x="120" y="275" width="100" height="32" rx="16" fill="#0d6efd" />
              <rect x="238" y="275" width="90" height="32" rx="16" fill="#f8f9fa" stroke="#dee2e6" strokeWidth="1" />

              {/* Floating badge top-right */}
              <rect x="300" y="90" width="120" height="42" rx="10" fill="white" stroke="#e9ecef" strokeWidth="1.5" />
              <circle cx="318" cy="111" r="8" fill="#198754" fillOpacity="0.15" />
              <circle cx="318" cy="111" r="4" fill="#198754" />
              <rect x="332" y="104" width="72" height="7" rx="3.5" fill="#dee2e6" />
              <rect x="332" y="115" width="50" height="7" rx="3.5" fill="#e9ecef" />

              {/* Floating badge bottom-left */}
              <rect x="60" y="330" width="130" height="48" rx="10" fill="white" stroke="#e9ecef" strokeWidth="1.5" />
              <rect x="78" y="346" width="95" height="8" rx="4" fill="#dee2e6" />
              <rect x="78" y="360" width="60" height="8" rx="4" fill="#0d6efd" fillOpacity="0.3" />

              {/* Decorative circles */}
              <circle cx="410" cy="180" r="18" fill="#ffc107" fillOpacity="0.7" />
              <circle cx="80" cy="150" r="12" fill="#0dcaf0" fillOpacity="0.6" />
              <circle cx="430" cy="360" r="10" fill="#198754" fillOpacity="0.5" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
