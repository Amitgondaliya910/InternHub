import React from 'react';

const features = [
  { icon: 'bi-patch-check-fill', title: 'Verified Internship Listings', desc: 'Every internship is vetted for quality, safety, and legitimacy before it goes live.' },
  { icon: 'bi-hand-index-thumb', title: 'Easy One-click Apply',         desc: 'Save time by applying to multiple roles instantly with your unified profile.' },
  { icon: 'bi-cloud-arrow-up',   title: 'Resume Upload',                desc: 'Upload and parse your existing resume to build your profile in seconds.' },
  { icon: 'bi-graph-up-arrow',   title: 'Career Growth',                desc: 'Access resources, workshops, and mentorship to level up your skills.' },
];

const WhyChooseUs = () => {
  return (
    <section className="py-5 bg-white">
      <div className="container my-4">
        <div className="text-center mb-5">
          <h2 className="fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-0.5px' }}>Why Choose InternHub</h2>
          <p className="text-muted mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>We're built for students, by people who were students once</p>
        </div>
        <div className="row g-4">
          {features.map((item, idx) => (
            <div className="col-md-6 col-lg-3 text-center" key={idx}>
              <div className="p-4 h-100 feature-card border rounded-3">
                <div className="mb-3 text-primary">
                  <i className={`bi ${item.icon}`} style={{ fontSize: '2.2rem' }}></i>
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

export default WhyChooseUs;
