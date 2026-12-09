import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const HowItWorks = () => {
  const [activeTab, setActiveTab] = useState('student');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      
      {/* 1. Hero Section */}
      <section className="py-5" style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
        <div className="container py-5 text-center mt-4">
          <div className="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle mb-3" style={{ width: '64px', height: '64px' }}>
            <i className="bi bi-gear-fill fs-2"></i>
          </div>
          <h1 className="fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-0.5px', fontSize: '3rem' }}>
            How InternHub Works
          </h1>
          <p className="text-muted mx-auto mb-0" style={{ maxWidth: '600px', fontSize: '1.15rem' }}>
            A streamlined process designed to connect the brightest students with the most innovative companies. Discover how easy it is to get started.
          </p>
        </div>
      </section>

      {/* 2. The Application Journey */}
      <section className="bg-white py-5">
        <div className="container py-5">
          <div className="text-center mb-5 pb-4">
            <h2 className="fw-bolder mb-3" style={{ color: '#0f172a' }}>The Application Journey</h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
              A transparent and structured status tracking system ensures everyone stays updated at every stage.
            </p>
          </div>
          
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-center position-relative px-lg-4">
            <div className="position-absolute d-none d-lg-block" style={{ height: '2px', background: '#cbd5e1', top: '34px', left: '80px', right: '80px', zIndex: 0 }}></div>
            
            {[
              { status: 'Applied', color: 'primary', icon: 'bi-send' },
              { status: 'Under Review', color: 'warning', icon: 'bi-eye' },
              { status: 'Shortlisted', color: 'info', icon: 'bi-star' },
              { status: 'Task Assigned', color: 'danger', icon: 'bi-list-task' },
              { status: 'Accepted', color: 'success', icon: 'bi-check-circle' },
              { status: 'Completed', color: 'secondary', icon: 'bi-award' }
            ].map((stage, idx) => (
              <div className="d-flex flex-column align-items-center position-relative z-1 mb-4 mb-lg-0" key={idx} style={{ width: '120px' }}>
                <div 
                  className={`bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm border border-light`} 
                  style={{ width: '70px', height: '70px', marginBottom: '15px' }}
                >
                  <i className={`bi ${stage.icon} fs-3 text-${stage.color}`}></i>
                </div>
                <h6 className="fw-bold mb-0 text-center" style={{ color: '#0f172a', fontSize: '0.9rem' }}>{stage.status}</h6>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Main Content Area (Timelines) */}
      <section className="py-5 bg-light border-top border-bottom border-light">
        <div className="container py-4">
          
          <div className="text-center mb-5">
            <h2 className="fw-bolder mb-3" style={{ color: '#0f172a' }}>Step-by-Step Guide</h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
              See exactly how the platform works for your specific needs.
            </p>
          </div>

          {/* Toggle Container */}
          <div className="d-flex justify-content-center mb-5">
            <div 
              className="p-2 d-inline-flex rounded-pill" 
              style={{ background: '#e0e7ff', border: '1px solid #c7d2fe' }}
            >
              <button 
                className={`btn rounded-pill px-5 py-2 fw-semibold transition-all ${activeTab === 'student' ? 'btn-primary shadow-sm' : 'btn-link text-muted text-decoration-none'}`}
                onClick={() => setActiveTab('student')}
              >
                For Students
              </button>
              <button 
                className={`btn rounded-pill px-5 py-2 fw-semibold transition-all ${activeTab === 'company' ? 'btn-primary shadow-sm' : 'btn-link text-muted text-decoration-none'}`}
                onClick={() => setActiveTab('company')}
              >
                For Companies
              </button>
            </div>
          </div>

          {/* Timelines */}
          <div className="row justify-content-center">
            <div className="col-lg-8">
              
              {/* Student Flow (5 Steps) */}
              {activeTab === 'student' && (
                <div className="d-flex flex-column gap-4 position-relative">
                  <div className="position-absolute" style={{ width: '2px', background: '#cbd5e1', left: '29px', top: '20px', bottom: '20px', zIndex: 0 }}></div>

                  {[
                    { title: "Register", icon: "bi-person-plus", desc: "Sign up using your basic details and verify your email address to get access to the InternHub platform." },
                    { title: "Complete Profile", icon: "bi-person-lines-fill", desc: "Build a comprehensive profile highlighting your education, skills, projects, and upload your resume." },
                    { title: "Find Internship", icon: "bi-search", desc: "Browse hundreds of active internship listings. Use our smart filters to find roles that match your skill set." },
                    { title: "Apply", icon: "bi-send", desc: "Apply directly to internships with just one click. Your detailed profile acts as your application." },
                    { title: "Track & Get Selected", icon: "bi-award", desc: "Monitor your application status in real-time, complete assigned tasks, and land your dream internship." }
                  ].map((step, idx) => (
                    <div className="d-flex flex-row gap-4 align-items-start position-relative z-1" key={idx}>
                      <div className="bg-light rounded-circle p-1 shadow-sm flex-shrink-0" style={{ zIndex: 2 }}>
                        <div className="bg-white text-primary rounded-circle d-flex align-items-center justify-content-center border" style={{ width: '50px', height: '50px', borderColor: '#e2e8f0' }}>
                          <i className={`bi ${step.icon} fs-4`}></i>
                        </div>
                      </div>
                      <div className="bg-white p-4 shadow-sm border flex-grow-1" style={{ borderRadius: '12px', borderColor: '#e2e8f0' }}>
                        <div className="text-primary fw-bold mb-1 text-uppercase small" style={{ letterSpacing: '1px' }}>Step {idx + 1}</div>
                        <h4 className="fw-bolder mb-2" style={{ color: '#0f172a' }}>{step.title}</h4>
                        <p className="text-secondary mb-0" style={{ lineHeight: '1.7', fontSize: '1.05rem' }}>{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Company Flow (5 Steps) */}
              {activeTab === 'company' && (
                <div className="d-flex flex-column gap-4 position-relative">
                  <div className="position-absolute" style={{ width: '2px', background: '#cbd5e1', left: '29px', top: '20px', bottom: '20px', zIndex: 0 }}></div>

                  {[
                    { title: "Register", icon: "bi-building-add", desc: "Create a company account using your professional email and company details." },
                    { title: "Complete Profile", icon: "bi-file-earmark-person", desc: "Set up your public profile. Tell students about your work culture, perks, benefits, and vision." },
                    { title: "Post Internship", icon: "bi-file-earmark-plus", desc: "Create detailed internship listings specifying required skills, stipend, duration, and preferences." },
                    { title: "Review Applications", icon: "bi-list-check", desc: "Review incoming applications via an intuitive dashboard. Filter and sort based on match scores." },
                    { title: "Select Candidates", icon: "bi-check2-square", desc: "Shortlist candidates, assign tasks, and send out offer details to hire the best fit." }
                  ].map((step, idx) => (
                    <div className="d-flex flex-row gap-4 align-items-start position-relative z-1" key={idx}>
                      <div className="bg-light rounded-circle p-1 shadow-sm flex-shrink-0" style={{ zIndex: 2 }}>
                        <div className="bg-white text-primary rounded-circle d-flex align-items-center justify-content-center border" style={{ width: '50px', height: '50px', borderColor: '#e2e8f0' }}>
                          <i className={`bi ${step.icon} fs-4`}></i>
                        </div>
                      </div>
                      <div className="bg-white p-4 shadow-sm border flex-grow-1" style={{ borderRadius: '12px', borderColor: '#e2e8f0' }}>
                        <div className="text-primary fw-bold mb-1 text-uppercase small" style={{ letterSpacing: '1px' }}>Step {idx + 1}</div>
                        <h4 className="fw-bolder mb-2" style={{ color: '#0f172a' }}>{step.title}</h4>
                        <p className="text-secondary mb-0" style={{ lineHeight: '1.7', fontSize: '1.05rem' }}>{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Pro Tips for Success */}
      <section className="py-5 bg-white">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bolder mb-3" style={{ color: '#0f172a' }}>Pro Tips for Success</h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
              Maximize your chances of success on InternHub with these proven best practices.
            </p>
          </div>
          
          <div className="row g-4">
            <div className="col-md-6">
              <div 
                className="p-4 p-md-5 h-100 shadow-sm hover-lift transition-all position-relative overflow-hidden" 
                style={{ borderRadius: '12px', border: '1px solid #e2e8f0', background: 'linear-gradient(145deg, #ffffff 0%, #f0f4ff 100%)' }}
              >
                <div className="position-absolute top-0 start-0 w-100" style={{ height: '4px', backgroundColor: '#0d6efd' }}></div>
                
                <div className="position-relative z-1">
                  <div className="d-flex align-items-center gap-3 mb-4">
                    <div className="bg-white text-primary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm border border-light" style={{ width: '56px', height: '56px' }}>
                      <i className="bi bi-lightbulb-fill fs-4"></i>
                    </div>
                    <h4 className="fw-bolder mb-0" style={{ color: '#0f172a' }}>For Students</h4>
                  </div>
                  <ul className="text-secondary mb-0" style={{ lineHeight: '1.7', fontSize: '1.05rem', paddingLeft: '1.2rem' }}>
                    <li className="mb-3"><strong style={{ color: '#0f172a' }}>Add Projects:</strong> Profiles with 2+ projects get 5x more visibility from recruiters.</li>
                    <li className="mb-3"><strong style={{ color: '#0f172a' }}>Tailor Your Bio:</strong> Write a short, punchy bio highlighting your top 3 technical skills.</li>
                    <li><strong style={{ color: '#0f172a' }}>Apply Early:</strong> Internships get the most views in their first 48 hours. Set up alerts!</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="col-md-6">
              <div 
                className="p-4 p-md-5 h-100 shadow-sm hover-lift transition-all position-relative overflow-hidden" 
                style={{ borderRadius: '12px', border: '1px solid #e2e8f0', background: 'linear-gradient(145deg, #ffffff 0%, #ecfdf5 100%)' }}
              >
                <div className="position-absolute top-0 start-0 w-100" style={{ height: '4px', backgroundColor: '#198754' }}></div>
                
                <div className="position-relative z-1">
                  <div className="d-flex align-items-center gap-3 mb-4">
                    <div className="bg-white text-success rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm border border-light" style={{ width: '56px', height: '56px' }}>
                      <i className="bi bi-rocket-takeoff-fill fs-4"></i>
                    </div>
                    <h4 className="fw-bolder mb-0" style={{ color: '#0f172a' }}>For Companies</h4>
                  </div>
                  <ul className="text-secondary mb-0" style={{ lineHeight: '1.7', fontSize: '1.05rem', paddingLeft: '1.2rem' }}>
                    <li className="mb-3"><strong style={{ color: '#0f172a' }}>Be Clear on Perks:</strong> Listings with clear stipend details receive 40% more applications.</li>
                    <li className="mb-3"><strong style={{ color: '#0f172a' }}>Specific Skills:</strong> Tag exactly what you need. Our matching engine will do the rest.</li>
                    <li><strong style={{ color: '#0f172a' }}>Fast Feedback:</strong> Reviewing applications within 3 days significantly improves candidate experience.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why InternHub? */}
      <section className="py-5 bg-light border-top border-bottom border-light">
        <div className="container py-4">
          <div className="text-center mb-5 pb-2">
            <h2 className="fw-bolder mb-3" style={{ color: '#0f172a' }}>Why InternHub?</h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
              Designed specifically to solve early-career hiring challenges.
            </p>
          </div>

          <div className="row g-4 justify-content-center">
            {[
              { title: "Verified Network", icon: "bi-shield-check", color: "primary", desc: "Every company is vetted by our admins to guarantee high-quality opportunities." },
              { title: "Skill-Based Matching", icon: "bi-bullseye", color: "primary", desc: "Our algorithm matches students to roles based on their exact skills and qualifications." },
              { title: "Transparent Tracking", icon: "bi-eye", color: "primary", desc: "Students always know where their application stands with real-time status updates." },
              { title: "Seamless Hiring", icon: "bi-lightning-charge", color: "primary", desc: "Employers enjoy an intuitive dashboard to review, test, and hire candidates quickly." }
            ].map((feature, idx) => (
              <div className="col-md-6 col-lg-3" key={idx}>
                <div className="bg-white p-4 shadow-sm border h-100 text-center" style={{ borderRadius: '12px', borderColor: '#e2e8f0' }}>
                  <div className={`bg-${feature.color}-subtle text-${feature.color} rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3`} style={{ width: '50px', height: '50px' }}>
                    <i className={`bi ${feature.icon} fs-4`}></i>
                  </div>
                  <h6 className="fw-bold mb-2" style={{ color: '#0f172a' }}>{feature.title}</h6>
                  <p className="text-secondary small mb-0" style={{ lineHeight: '1.6' }}>{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Final CTA Strip (Consistent with FAQs page) */}
      <section className="py-5 bg-white">
        <div className="container my-4">
          <div 
            className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-4 p-5 rounded-3 text-center text-md-start"
            style={{ background: '#f0f4ff', border: '1px solid #d6e4ff' }}
          >
            <div>
              <h3 className="fw-bold mb-2 text-primary">Ready to start your journey?</h3>
              <p className="text-muted mb-0" style={{ fontSize: '1.05rem' }}>
                Join thousands of students and companies who are already building the future together on InternHub.
              </p>
            </div>
            <div className="flex-shrink-0 d-flex flex-column flex-sm-row gap-3">
              <Link to="/signup/student" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold shadow-sm hover-lift transition-all">
                Student Sign Up
              </Link>
              <Link to="/signup/company" className="btn btn-outline-primary rounded-pill px-4 py-2 fw-semibold hover-lift transition-all bg-white">
                Company Sign Up
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default HowItWorks;
