import React from 'react';
import { Link } from 'react-router-dom';

const AboutUs = () => {
  const stats = [
    { value: '10K+', label: 'Internships Posted' },
    { value: '500+', label: 'Partner Companies' },
    { value: '50K+', label: 'Students Placed' },
    { value: '4.8★', label: 'Average Rating' },
  ];


  return (
    <section className="py-5 bg-white" id="about">
      <div className="container my-4">

        {/* Section Header */}
        <div className="text-center mb-5">
          <h2 className="fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-0.5px' }}>About InternHub</h2>
          <p className="text-muted mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
            We started InternHub with a simple goal — make it easier for every student to find a great internship and kickstart their career.
          </p>
        </div>

        {/* Mission & Vision Row */}
        <div className="row g-4 align-items-center mb-5">
          <div className="col-lg-6">
            <div className="p-4 rounded-3 h-100" style={{ background: '#f8f9fa', border: '1px solid #e9ecef' }}>
              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="d-flex align-items-center justify-content-center rounded-3 bg-primary text-white"
                  style={{ width: '44px', height: '44px', fontSize: '1.2rem', flexShrink: 0 }}
                >
                  <i className="bi bi-bullseye"></i>
                </div>
                <h5 className="fw-bold mb-0">Our Mission</h5>
              </div>
              <p className="text-muted mb-0 small" style={{ lineHeight: '1.75' }}>
                To bridge the gap between talented students and forward-thinking companies by providing a transparent, easy-to-use, and completely free internship platform. We believe every student deserves a fair shot at their dream career.
              </p>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="p-4 rounded-3 h-100" style={{ background: '#f8f9fa', border: '1px solid #e9ecef' }}>
              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="d-flex align-items-center justify-content-center rounded-3 bg-primary text-white"
                  style={{ width: '44px', height: '44px', fontSize: '1.2rem', flexShrink: 0 }}
                >
                  <i className="bi bi-eye"></i>
                </div>
                <h5 className="fw-bold mb-0">Our Vision</h5>
              </div>
              <p className="text-muted mb-0 small" style={{ lineHeight: '1.75' }}>
                To become India's most trusted career launchpad — a platform where a student from any city, any background, can access world-class opportunities and grow into a confident professional.
              </p>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="row g-3 mb-5">
          {stats.map((stat, idx) => (
            <div className="col-6 col-md-3" key={idx}>
              <div
                className="text-center p-4 rounded-3"
                style={{ background: '#f0f4ff', border: '1px solid #d6e4ff' }}
              >
                <h3 className="fw-bold text-primary mb-1" style={{ fontSize: '1.8rem' }}>{stat.value}</h3>
                <p className="text-muted mb-0 small fw-medium">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>




        {/* CTA Strip */}
        <div
          className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 p-4 rounded-3"
          style={{ background: '#f0f4ff', border: '1px solid #d6e4ff' }}
        >
          <div>
            <h6 className="fw-bold mb-1">Want to know more?</h6>
            <p className="text-muted small mb-0">Read our full story and learn how we're helping students every day.</p>
          </div>
          <Link
            to="/about"
            className="btn btn-primary rounded-pill px-4 py-2 fw-semibold flex-shrink-0"
          >
            Read Full Story
          </Link>
        </div>

      </div>
    </section>
  );
};

export default AboutUs;
