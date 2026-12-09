import React from 'react';

const steps = [
  { icon: 'bi-person-plus',         title: 'Create Account',        desc: 'Sign up for free as a student or company in just a few clicks.' },
  { icon: 'bi-file-earmark-person', title: 'Complete Profile',       desc: 'Fill out your profile with skills, experience, or company details.' },
  { icon: 'bi-send-check',          title: 'Apply for Internship',   desc: 'Browse and apply to hundreds of verified internships easily.' },
  { icon: 'bi-briefcase',           title: 'Get Hired',              desc: 'Connect with employers, ace your interviews, and get hired!' },
];

const HowItWorks = () => {
  return (
    <section className="py-5 bg-light">
      <div className="container my-4">
        <div className="text-center mb-5">
          <h2 className="fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-0.5px' }}>How It Works</h2>
          <p className="text-muted mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>Get started in just four simple steps</p>
        </div>
        <div className="row g-4">
          {steps.map((item, idx) => (
            <div className="col-md-6 col-lg-3 text-center" key={idx}>
              <div className="p-4 bg-white h-100 step-card border rounded-3">
                <div
                  className="d-inline-flex align-items-center justify-content-center bg-primary text-white rounded-circle mb-3 shadow-sm"
                  style={{ width: '64px', height: '64px' }}
                >
                  <i className={`bi ${item.icon} fs-3`}></i>
                </div>
                <h6 className="fw-bold mb-2">{item.title}</h6>
                <p className="text-muted small mb-0">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
