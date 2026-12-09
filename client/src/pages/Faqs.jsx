import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const Faqs = () => {
  const [activeCategory, setActiveCategory] = useState('general');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const categories = [
    { id: 'general', label: 'General Questions', icon: 'bi-info-circle' },
    { id: 'students', label: 'For Students', icon: 'bi-mortarboard' },
    { id: 'companies', label: 'For Companies', icon: 'bi-building' },
    { id: 'applications', label: 'Applications', icon: 'bi-file-earmark-text' },
    { id: 'internships', label: 'Internships', icon: 'bi-briefcase' },
  ];

  const faqData = {
    general: [
      {
        q: "What is InternHub?",
        a: "InternHub is a dedicated platform designed to bridge the gap between fresh academic talent and industry professionals. We connect ambitious students with forward-thinking companies for meaningful internship opportunities."
      },
      {
        q: "Is InternHub free to use?",
        a: "Yes! InternHub is completely free for students to use. Companies can also currently post internships and manage applications for free as part of our early-adopter program."
      },
      {
        q: "How does InternHub work?",
        a: "Students create comprehensive profiles highlighting their skills. Companies post available internship roles. Our platform then helps match the right talent with the right opportunities, allowing for a seamless application and hiring process."
      }
    ],
    students: [
      {
        q: "How do I create a student account?",
        a: "Click on 'Join InternHub' or 'Register' at the top of the page, select 'Student' as your account type, and fill in your basic details like name, email, and password to get started."
      },
      {
        q: "How can I find internships?",
        a: "Once logged in, navigate to the 'Internships' page. You can browse all available opportunities or use the search bar and filters to find specific roles that match your skills."
      },
      {
        q: "How do I apply for an internship?",
        a: "Make sure your profile is complete with your skills and resume. Then, simply click the 'Apply' button on any internship listing you are interested in. Your profile will instantly be sent to the employer."
      },
      {
        q: "Can I track my application status?",
        a: "Yes! You can track the real-time status of all your applications (e.g., Applied, Under Review, Shortlisted) directly from the Applications section of your Student Dashboard."
      },
      {
        q: "Can I withdraw an application?",
        a: "Yes, you can withdraw your application from your dashboard if you are no longer interested in the position or have accepted another offer."
      }
    ],
    companies: [
      {
        q: "How can a company register?",
        a: "Click on 'Register Your Company', fill out your company details, and wait for our admin team to verify your account to ensure platform safety."
      },
      {
        q: "How can I post an internship?",
        a: "Once your company account is verified, log in to your Company Dashboard and click on 'Post Internship'. Fill in the role details, requirements, and publish it instantly."
      },
      {
        q: "How can I manage applications?",
        a: "You can view, filter, and manage all received applications for your internships directly from your dashboard. You can review student profiles and resumes all in one place."
      },
      {
        q: "How can I select students?",
        a: "After reviewing applications, you can update a student's status to 'Shortlisted' or 'Accepted', assign them tasks, or contact them directly using the information on their profile to schedule an interview."
      }
    ],
    applications: [
      {
        q: "What happens after I apply?",
        a: "Your application is immediately sent to the company's dashboard. The employer will review your profile and update your status accordingly as they move through their hiring process."
      },
      {
        q: "What do the application statuses mean?",
        a: "Statuses help you understand where you stand: 'Applied' means it was sent, 'Under Review' means the company is looking at it, 'Task Assigned' means they want to test your skills, and 'Shortlisted' means you are a top candidate."
      },
      {
        q: "How will I know if I am shortlisted?",
        a: "You will see the status change on your dashboard immediately. Additionally, the employer will likely reach out to you directly via email or phone to schedule the next steps."
      },
      {
        q: "Can I view my application history?",
        a: "Yes, your entire application history, including both active and closed applications, is permanently saved and accessible on your Student Dashboard."
      }
    ],
    internships: [
      {
        q: "How do I search for internships?",
        a: "Use the search bar on the Internships page to look for specific keywords or job titles. The results will update instantly to show matching opportunities."
      },
      {
        q: "Can I filter internships by location or work mode?",
        a: "Yes, our platform includes filtering options that allow you to narrow down listings to show only remote, hybrid, or on-site opportunities in specific cities."
      },
      {
        q: "What happens when an internship is closed?",
        a: "Closed internships no longer accept new applications and are hidden from the main search. However, if you already applied, your application may still be processed by the company."
      }
    ]
  };

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      
      {/* 1. Hero Section */}
      <section className="py-5 bg-white border-bottom border-light position-relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="position-absolute rounded-circle" style={{ width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(37,99,235,0.05) 0%, rgba(255,255,255,0) 70%)', top: '-100px', right: '-100px', zIndex: 0 }}></div>
        
        <div className="container py-5 text-center mt-3 position-relative z-1">
          <div className="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle mb-3" style={{ width: '64px', height: '64px' }}>
            <i className="bi bi-question-circle-fill fs-2"></i>
          </div>
          <h1 className="display-4 fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-1px' }}>
            How can we help you?
          </h1>
          <p className="text-secondary mx-auto mb-0" style={{ maxWidth: '600px', fontSize: '1.15rem' }}>
            Everything you need to know about the product and how it works. Can't find the answer? We're here to help.
          </p>
        </div>
      </section>

      {/* 2. Main Content Area */}
      <section className="py-5">
        <div className="container py-4">
          <div className="row g-5">
            
            {/* Sidebar Categories */}
            <div className="col-lg-4 col-xl-3">
              <div className="bg-white p-3 shadow-sm border" style={{ borderRadius: '16px', borderColor: '#e2e8f0' }}>
                <h6 className="text-uppercase text-secondary fw-bold mb-3 ms-2 mt-2" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Categories</h6>
                <div className="d-flex flex-column gap-2">
                  {categories.map((category) => (
                    <button 
                      key={category.id}
                      className={`btn d-flex align-items-center gap-3 px-3 py-3 border-0 text-start fw-medium transition-all w-100 ${activeCategory === category.id ? 'bg-primary-subtle text-primary' : 'bg-transparent text-secondary hover-primary'}`}
                      onClick={() => setActiveCategory(category.id)}
                      style={{ borderRadius: '12px' }}
                    >
                      <i className={`bi ${category.icon} fs-5`}></i>
                      <span>{category.label}</span>
                      {activeCategory === category.id && <i className="bi bi-chevron-right ms-auto small"></i>}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* FAQs Accordion */}
            <div className="col-lg-8 col-xl-9">
              <div className="mb-4">
                <h3 className="fw-bolder mb-2" style={{ color: '#0f172a' }}>
                  {categories.find(c => c.id === activeCategory)?.label}
                </h3>
                <p className="text-secondary">Explore all questions related to {categories.find(c => c.id === activeCategory)?.label.toLowerCase()}.</p>
              </div>

              <div className="accordion d-flex flex-column gap-3" id="faqAccordion">
                {faqData[activeCategory].map((faq, idx) => (
                  <div 
                    className="accordion-item bg-white shadow-sm border" 
                    key={idx}
                    style={{ borderRadius: '12px', borderColor: '#e2e8f0', overflow: 'hidden' }}
                  >
                    <h2 className="accordion-header" id={`heading${idx}`}>
                      <button 
                        className="accordion-button collapsed fw-semibold p-4" 
                        type="button" 
                        data-bs-toggle="collapse" 
                        data-bs-target={`#collapse${idx}`} 
                        aria-expanded="false" 
                        aria-controls={`collapse${idx}`}
                        style={{ boxShadow: 'none', fontSize: '1.05rem', color: '#0f172a' }}
                      >
                        {faq.q}
                      </button>
                    </h2>
                    <div 
                      id={`collapse${idx}`} 
                      className="accordion-collapse collapse" 
                      aria-labelledby={`heading${idx}`} 
                      data-bs-parent="#faqAccordion"
                    >
                      <div className="accordion-body px-4 pb-4 pt-1 text-secondary" style={{ lineHeight: '1.7', fontSize: '1rem' }}>
                        {faq.a}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
          </div>
        </div>
      </section>

      {/* 3. Still Have Questions CTA */}
      <section className="py-5 bg-white border-top border-light">
        <div className="container py-3 mb-4">
          <div 
            className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-4 p-4 p-md-5 rounded-4 shadow-sm border text-center text-md-start"
            style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0' }}
          >
            <div className="d-flex align-items-center gap-4">
              <div className="d-none d-md-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle flex-shrink-0" style={{ width: '72px', height: '72px' }}>
                <i className="bi bi-headset fs-1"></i>
              </div>
              <div>
                <h3 className="fw-bolder mb-2" style={{ color: '#0f172a' }}>Still have questions?</h3>
                <p className="text-secondary mb-0" style={{ fontSize: '1.05rem', maxWidth: '500px' }}>
                  Can't find the answer you're looking for? Please chat to our friendly team.
                </p>
              </div>
            </div>
            <div className="flex-shrink-0 mt-3 mt-md-0">
              <Link to="/contact" className="btn btn-primary rounded-pill px-5 py-3 fw-semibold shadow-sm hover-lift transition-all">
                Get in touch
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Faqs;
