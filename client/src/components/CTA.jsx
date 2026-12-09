import React from 'react';
import { Link } from 'react-router-dom';

const CTA = () => {
  return (
    <section className="py-5 bg-white">
      <div className="container my-4">
        <div className="bg-dark text-white rounded-4 p-5 text-center shadow position-relative overflow-hidden">
          <div className="cta-glow"></div>
          <div className="position-relative" style={{ zIndex: 1 }}>
            <h2 className="fw-bold mb-3 display-6">Ready to Start Your Career?</h2>
            <p className="lead text-white-50 mb-5 max-w-600">
              Join thousands of students who have already found their dream internships. Sign up today for free!
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              <Link to="/internships" className="btn btn-primary btn-lg rounded-pill px-5 py-3 shadow-sm fw-semibold">
                Explore Internships
              </Link>
              <Link to="/register/student" className="btn btn-outline-light btn-lg rounded-pill px-5 py-3 fw-semibold">
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
