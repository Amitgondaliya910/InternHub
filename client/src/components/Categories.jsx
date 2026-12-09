import React from 'react';

const categories = [
  { name: 'Web Development',    icon: 'bi-code-slash' },
  { name: 'AI / ML',            icon: 'bi-robot' },
  { name: 'Data Science',       icon: 'bi-bar-chart-line' },
  { name: 'UI / UX',            icon: 'bi-palette2' },
  { name: 'Mobile Development', icon: 'bi-phone-fill' },
  { name: 'Cyber Security',     icon: 'bi-shield-lock-fill' },
  { name: 'Marketing',          icon: 'bi-megaphone-fill' },
  { name: 'Finance',            icon: 'bi-bank' },
];

const Categories = () => {
  return (
    <section className="py-5 bg-light">
      <div className="container my-4">
        <div className="text-center mb-5">
          <h2 className="fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-0.5px' }}>Internship Categories</h2>
          <p className="text-muted mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>Explore roles that match your skills and interests</p>
        </div>
        <div className="row g-4 justify-content-center">
          {categories.map((cat, idx) => (
            <div className="col-6 col-md-4 col-lg-3" key={idx}>
              <div 
                className="card h-100 text-center p-4 bg-white" 
                style={{ 
                  borderRadius: '12px', 
                  border: '1px solid #e2e8f0', 
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer' 
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 10px 25px rgba(0,0,0,0.06)';
                  e.currentTarget.style.borderColor = '#cbd5e1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.02)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }}
              >
                <div 
                  className="mx-auto mb-3 d-flex align-items-center justify-content-center bg-primary-subtle text-primary" 
                  style={{ width: '56px', height: '32px', borderRadius: '8px' }}
                >
                  <i className={`bi ${cat.icon}`} style={{ fontSize: '1.1rem' }}></i>
                </div>
                <h6 className="fw-bold mb-0" style={{ color: '#0f172a', fontSize: '0.9rem' }}>{cat.name}</h6>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
