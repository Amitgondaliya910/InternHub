import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const Counter = ({ end, duration = 2000, suffix = "+" }) => {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const element = document.getElementById('stats-section');
      if (element && !hasStarted) {
        const position = element.getBoundingClientRect();
        // start animation when section is in view
        if(position.top < window.innerHeight && position.bottom >= 0) {
          setHasStarted(true);
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check immediately on mount
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasStarted]);

  useEffect(() => {
    if (!hasStarted) return;
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // easeOutQuart
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeProgress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration, hasStarted]);

  return <span>{count.toLocaleString()}{suffix}</span>;
};

const About = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      
      {/* 1. Hero Section */}
      <section className="py-5" style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
        <div className="container py-5 text-center mt-4">
          <div className="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle mb-3" style={{ width: '64px', height: '64px' }}>
            <i className="bi bi-info-circle-fill fs-2"></i>
          </div>
          <h1 className="fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-0.5px', fontSize: '3rem' }}>
            About InternHub
          </h1>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: '700px', fontSize: '1.15rem' }}>
            InternHub connects ambitious students with forward-thinking companies, helping you discover meaningful internship opportunities and kickstart your career.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/internships" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold shadow-sm hover-lift transition-all">
              Find Internships
            </Link>
            <Link to="/signup/student" className="btn btn-outline-custom rounded-pill px-4 py-2 fw-semibold transition-all">
              Join InternHub
            </Link>
          </div>
        </div>
      </section>

      {/* 2 & 3. Who We Are & Our Mission */}
      <section className="py-5 bg-white">
        <div className="container py-4">
          <div className="row g-4 align-items-center">
            
            <div className="col-lg-6">
              <div className="p-4 p-md-5 h-100 bg-white shadow-sm border" style={{ borderRadius: '12px', borderColor: '#e2e8f0' }}>
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary"
                    style={{ width: '56px', height: '56px', flexShrink: 0 }}
                  >
                    <i className="bi bi-people-fill fs-4"></i>
                  </div>
                  <h4 className="fw-bolder mb-0" style={{ color: '#0f172a' }}>Who We Are</h4>
                </div>
                <p className="text-secondary mb-0" style={{ lineHeight: '1.7', fontSize: '1.05rem' }}>
                  InternHub is a dedicated platform designed to bridge the gap between fresh academic talent and industry professionals. We exist to help students easily connect with real-world companies, providing a unified space where potential meets opportunity. We believe every student deserves a clear path to their dream career.
                </p>
              </div>
            </div>
            
            <div className="col-lg-6">
              <div className="p-4 p-md-5 h-100 bg-white shadow-sm border" style={{ borderRadius: '12px', borderColor: '#e2e8f0' }}>
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-circle bg-success-subtle text-success"
                    style={{ width: '56px', height: '56px', flexShrink: 0 }}
                  >
                    <i className="bi bi-flag-fill fs-4"></i>
                  </div>
                  <h4 className="fw-bolder mb-0" style={{ color: '#0f172a' }}>Our Mission</h4>
                </div>
                <p className="text-secondary mb-0" style={{ lineHeight: '1.7', fontSize: '1.05rem' }}>
                  Our mission is to make internship opportunities incredibly easy to discover, apply for, and manage. We strive to remove the friction from the hiring process, ensuring every student has equal access to quality internships and every company can seamlessly find the perfect fit.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Our Journey Timeline */}
      <section className="py-5 bg-white border-top border-light">
        <div className="container py-4">
          <div className="text-center mb-5 pb-2">
            <h2 className="fw-bolder mb-3" style={{ color: '#0f172a' }}>Our Journey</h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
              From a simple idea to a platform connecting thousands of students with their dream internships.
            </p>
          </div>
          
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="d-flex flex-column gap-4 position-relative">
                {/* Vertical Line */}
                <div className="position-absolute d-none d-md-block" style={{ width: '2px', background: '#e2e8f0', left: '50%', transform: 'translateX(-50%)', top: '20px', bottom: '20px', zIndex: 0 }}></div>
                
                {[
                  { year: "2023", title: "The Idea", desc: "InternHub was born out of the frustration of finding good entry-level roles. We wanted a simpler, transparent process.", align: "left" },
                  { year: "Jan 2024", title: "Platform Launch", desc: "We launched our beta version, partnering with 5 local colleges and 20 tech startups.", align: "right" },
                  { year: "Jun 2024", title: "10,000 Users", desc: "Reached our first major milestone! 10,000 active students joined our platform searching for opportunities.", align: "left" },
                  { year: "Today & Beyond", title: "National Expansion", desc: "We are actively expanding nationwide to bring verified opportunities to every student.", align: "right" }
                ].map((item, idx) => (
                  <div className={`d-flex flex-column flex-md-row gap-4 align-items-center justify-content-${item.align === 'left' ? 'start' : 'end'} position-relative z-1`} key={idx}>
                    
                    {/* Content Box */}
                    <div className={`col-md-5 order-2 order-md-${item.align === 'left' ? '1' : '3'}`}>
                      <div className="bg-white p-4 shadow-sm border" style={{ borderRadius: '12px', borderColor: '#e2e8f0' }}>
                        <div className="text-primary fw-bold mb-1 small" style={{ letterSpacing: '1px' }}>{item.year}</div>
                        <h5 className="fw-bolder mb-2" style={{ color: '#0f172a' }}>{item.title}</h5>
                        <p className="text-secondary mb-0" style={{ lineHeight: '1.6', fontSize: '0.95rem' }}>{item.desc}</p>
                      </div>
                    </div>

                    {/* Timeline Dot */}
                    <div className="order-1 order-md-2 bg-white rounded-circle p-1 shadow-sm flex-shrink-0 d-none d-md-block" style={{ zIndex: 2, margin: '0 auto' }}>
                      <div className="bg-primary rounded-circle" style={{ width: '16px', height: '16px' }}></div>
                    </div>
                    
                    {/* Empty Space for opposing side */}
                    <div className={`col-md-5 d-none d-md-block order-md-${item.align === 'left' ? '3' : '1'}`}></div>

                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. By the Numbers (Impact / Stats) */}
      <section id="stats-section" className="py-5 bg-primary text-white position-relative overflow-hidden">
        <div className="position-absolute w-100 h-100 top-0 start-0" style={{ background: 'url("https://www.transparenttextures.com/patterns/cubes.png")', opacity: 0.1 }}></div>
        <div className="container py-4 position-relative z-1">
          <div className="row g-4 text-center justify-content-center">
            
            <div className="col-md-4">
              <div className="p-4">
                <h1 className="display-4 fw-bolder mb-2 text-white"><Counter end={10000} /></h1>
                <p className="mb-0 fs-5 text-white-50 fw-semibold">Active Students</p>
              </div>
            </div>
            
            <div className="col-md-4">
              <div className="p-4">
                <h1 className="display-4 fw-bolder mb-2 text-white"><Counter end={500} /></h1>
                <p className="mb-0 fs-5 text-white-50 fw-semibold">Verified Companies</p>
              </div>
            </div>
            
            <div className="col-md-4">
              <div className="p-4">
                <h1 className="display-4 fw-bolder mb-2 text-white"><Counter end={2000} /></h1>
                <p className="mb-0 fs-5 text-white-50 fw-semibold">Internships Delivered</p>
              </div>
            </div>
            
          </div>
        </div>
      </section>

      {/* 6. For Students & Companies */}
      <section className="py-5 bg-white">
        <div className="container py-4">
          <div className="row g-4">
            
            {/* Student Card */}
            <div className="col-lg-6">
              <div className="p-4 p-md-5 h-100 d-flex flex-column rounded-3" style={{ background: '#f0f4ff', border: '1px solid #d6e4ff' }}>
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-circle bg-white text-primary shadow-sm"
                    style={{ width: '56px', height: '56px', flexShrink: 0 }}
                  >
                    <i className="bi bi-mortarboard-fill fs-4"></i>
                  </div>
                  <h4 className="fw-bolder text-primary mb-0">For Students</h4>
                </div>
                <p className="text-secondary mb-4 flex-grow-1" style={{ lineHeight: '1.7', fontSize: '1.05rem' }}>
                  Stop worrying about formatting resumes and tracking endless email threads. Create a comprehensive profile once, and use our intelligent matching system to find and apply to roles where your unique skills will shine.
                </p>
                <div>
                  <Link to="/signup/student" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold shadow-sm hover-lift transition-all">
                    Create Profile
                  </Link>
                </div>
              </div>
            </div>

            {/* Company Card */}
            <div className="col-lg-6">
              <div className="p-4 p-md-5 h-100 d-flex flex-column rounded-3" style={{ background: '#f0f4ff', border: '1px solid #d6e4ff' }}>
                <div className="d-flex align-items-center gap-3 mb-4">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-circle bg-white text-primary shadow-sm"
                    style={{ width: '56px', height: '56px', flexShrink: 0 }}
                  >
                    <i className="bi bi-briefcase-fill fs-4"></i>
                  </div>
                  <h4 className="fw-bolder text-primary mb-0">For Companies</h4>
                </div>
                <p className="text-secondary mb-4 flex-grow-1" style={{ lineHeight: '1.7', fontSize: '1.05rem' }}>
                  Say goodbye to scattered applications and disorganized hiring processes. Post internship listings, receive targeted applications based on skill-matching, and manage the entire hiring pipeline from an intuitive admin dashboard.
                </p>
                <div>
                  <Link to="/signup/company" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold shadow-sm hover-lift transition-all">
                    Register Company
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 7. What We Offer */}
      <section className="py-5 bg-light border-bottom border-light">
        <div className="container py-4">
          <div className="text-center mb-5 pb-2">
            <h2 className="fw-bolder mb-3" style={{ color: '#0f172a' }}>What We Offer</h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
              A complete toolkit for your internship journey.
            </p>
          </div>
          
          <div className="row g-4 justify-content-center">
            {[
              { title: "Discover Internships", icon: "bi-search", desc: "Browse a curated list of active internship roles matching your specific skill set and career goals." },
              { title: "Connect with Companies", icon: "bi-buildings", desc: "Interact directly with verified employers looking for fresh, emerging talent in the industry." },
              { title: "Easy Applications", icon: "bi-send-check", desc: "Apply to multiple positions seamlessly with just one click using your unified, professional profile." },
              { title: "Track Progress", icon: "bi-graph-up-arrow", desc: "Keep an eye on all your applications with a real-time status tracking dashboard and notifications." }
            ].map((feature, idx) => (
              <div className="col-md-6 col-lg-3" key={idx}>
                <div className="p-4 bg-white h-100 shadow-sm border text-center" style={{ borderRadius: '12px', borderColor: '#e2e8f0' }}>
                  <div
                    className="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle mb-3"
                    style={{ width: '56px', height: '56px' }}
                  >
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

      {/* 8. Why Choose InternHub? */}
      <section className="py-5 bg-light border-top border-light">
        <div className="container py-4">
          <div className="text-center mb-5 pb-2">
            <h2 className="fw-bolder mb-3" style={{ color: '#0f172a' }}>Why Choose InternHub?</h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
              We focus on what matters most: simplicity, transparency, and career success.
            </p>
          </div>
          
          <div className="row g-4">
            {[
              { title: "Trusted Opportunities", desc: "All companies are manually vetted by our team to guarantee authentic and safe internships for every student." },
              { title: "Simple Application", desc: "Create one detailed profile and use it to apply anywhere with a single click. No more repetitive forms." },
              { title: "Centralized Tracking", desc: "Never guess where you stand. Track every application's status in real-time right from your dashboard." },
              { title: "Career Growth", desc: "Focus on building your skills and landing the job, while our platform handles the complicated matching." }
            ].map((benefit, idx) => (
              <div className="col-md-6" key={idx}>
                <div className="p-4 bg-white h-100 shadow-sm border d-flex gap-3 align-items-start" style={{ borderRadius: '12px', borderColor: '#e2e8f0' }}>
                  <div className="bg-success-subtle text-success rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '40px', height: '40px' }}>
                    <i className="bi bi-check-lg fs-5"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1" style={{ color: '#0f172a' }}>{benefit.title}</h6>
                    <p className="text-secondary small mb-0" style={{ lineHeight: '1.6' }}>{benefit.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* 9. Meet Our Team */}
      <section className="py-5 bg-white border-top border-light">
        <div className="container py-4">
          <div className="text-center mb-5 pb-2">
            <h2 className="fw-bolder mb-3" style={{ color: '#0f172a' }}>Meet Our Team</h2>
            <p className="text-secondary mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
              The passionate people behind InternHub.
            </p>
          </div>
          
          <div className="row g-4 justify-content-center">
            {[
              { name: 'Amit Shah', role: 'Founder & CEO', desc: 'Amit is the visionary behind InternHub, passionate about connecting talent with opportunity.', image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" },
              { name: 'Priya Mehta', role: 'Head of Operations', desc: 'Priya ensures the smooth running of our platform and exceptional user experience.', image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" },
              { name: 'Rahul Verma', role: 'Lead Engineer', desc: 'Rahul is responsible for the robust and scalable technology powering InternHub.', image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" }
            ].map((member, idx) => (
              <div className="col-lg-4 col-md-6" key={idx}>
                <div 
                  className="card h-100 border-0 p-4" 
                  style={{ 
                    borderRadius: '20px', 
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    cursor: 'default'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)';
                    e.currentTarget.style.boxShadow = '0 15px 35px rgba(37, 99, 235, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.04)';
                  }}
                >
                  <div className="d-flex align-items-center mb-4">
                    <img 
                      src={member.image} 
                      alt={member.name} 
                      className="rounded-circle me-3" 
                      style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                    />
                    <div>
                      <h5 className="mb-1 fw-bold" style={{ color: '#0f172a', fontSize: '1.05rem' }}>{member.name}</h5>
                      <p className="mb-0 text-muted" style={{ fontSize: '0.85rem' }}>{member.role}</p>
                    </div>
                  </div>
                  <p className="card-text text-secondary" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
                    {member.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Final CTA Strip */}
      <section className="py-5 bg-light border-top border-light">
        <div className="container my-4">
          <div 
            className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-4 p-5 rounded-3 text-center text-md-start"
            style={{ background: '#f0f4ff', border: '1px solid #d6e4ff' }}
          >
            <div>
              <h3 className="fw-bold mb-2 text-primary">Start Your Internship Journey</h3>
              <p className="text-muted mb-0" style={{ fontSize: '1.05rem' }}>
                Whether you are looking to launch your career or find the next great addition to your team, InternHub is the place to start.
              </p>
            </div>
            <div className="d-flex flex-column flex-sm-row gap-3 flex-shrink-0">
              <Link to="/internships" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold shadow-sm hover-lift transition-all">
                Explore Internships
              </Link>
              <Link to="/signup/company" className="btn btn-outline-primary rounded-pill px-4 py-2 fw-semibold bg-white hover-lift transition-all">
                Register Company
              </Link>
            </div>
          </div>
        </div>
      </section>
      
    </div>
  );
};

export default About;
