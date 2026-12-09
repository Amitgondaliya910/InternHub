import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getMyProfileAPI, getMyCompanyProfileAPI } from '../services/api';

const Contact = () => {
  const location = useLocation();
  const [formData, setFormData] = useState({ name: '', email: '', category: 'General Inquiry', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Auto-fill user details if they are already logged in
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (userStr && token) {
      try {
        const user = JSON.parse(userStr);
        
        // Always set the email immediately from localStorage
        setFormData(prev => ({ ...prev, email: user.email || '' }));

        const fetchProfile = async () => {
          try {
            if (user.role === 'student') {
              const res = await getMyProfileAPI(token);
              if (res.success && res.data) {
                setFormData(prev => ({
                  ...prev,
                  name: `${res.data.firstName || ''} ${res.data.lastName || ''}`.trim()
                }));
              }
            } else if (user.role === 'company') {
              const res = await getMyCompanyProfileAPI(token);
              if (res.success && res.data) {
                setFormData(prev => ({
                  ...prev,
                  name: res.data.companyName || ''
                }));
              }
            }
          } catch (err) {
            console.error('Error fetching profile for contact form:', err);
          }
        };
        
        fetchProfile();
      } catch (e) {
        console.error('Failed to parse user from localStorage', e);
      }
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validateForm = () => {
    let newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    } else if (formData.subject.trim().length < 5) {
      newErrors.subject = 'Subject must be at least 5 characters';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      const res = await fetch('http://localhost:5001/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
        setFormData({ name: '', email: '', category: 'General Inquiry', subject: '', message: '' });
      } else {
        alert(data.message || 'Something went wrong');
      }
    } catch (error) {
      console.error(error);
      alert('Error connecting to server');
    }
  };

  return (
    <div style={{ backgroundColor: 'transparent', minHeight: '100vh' }}>
      
      {/* 1. Hero Section */}
      <section className="py-5" style={{ backgroundColor: 'transparent' }}>
        <div className="container pb-4 pt-2 text-center mt-2">
          <div className="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle mb-3" style={{ width: '64px', height: '64px' }}>
            <i className="bi bi-headset fs-2"></i>
          </div>
          <h1 className="display-4 fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-1px' }}>
            {location.pathname.includes('/student') || location.pathname.includes('/company') ? 'Help & Support' : 'Contact Us'}
          </h1>
          <p className="text-secondary mx-auto mb-0" style={{ maxWidth: '600px', fontSize: '1.15rem' }}>
            We'd love to hear from you. Whether you have a question about features, pricing, or anything else, our team is ready to answer all your questions.
          </p>
        </div>
      </section>

      {/* 2. Main Content Area */}
      <section className="pb-5 mb-5" style={{ backgroundColor: 'transparent' }}>
        <div className="container pb-5">
          <div className="row justify-content-center">
            <div className="col-lg-11">
              
              {/* Premium 2-Column Unified Container */}
              <div 
                className="bg-white overflow-hidden position-relative"
                style={{ 
                  borderRadius: '24px', 
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.04)' 
                }}
              >
                <div className="row g-0">
                  
                  {/* Contact Information (Left Column) */}
                  <div 
                    className="col-lg-5 p-4 p-md-5 d-flex flex-column h-100 position-relative" 
                    style={{ background: 'linear-gradient(145deg, #f8fafc 0%, #f1f5f9 100%)', borderRight: '1px solid #e2e8f0' }}
                  >
                    <div className="d-flex flex-column h-100 position-relative z-1">
                      <h3 className="fw-bolder mb-3" style={{ color: '#0f172a' }}>Get in Touch</h3>
                      <p className="mb-5 text-secondary" style={{ fontSize: '1.05rem', lineHeight: '1.7' }}>
                        Fill out the form and our team will get back to you within 24 hours. Alternatively, reach out directly using the information below.
                      </p>
                      
                      <div className="d-flex flex-column gap-4 mb-5">
                        
                        {/* Email */}
                        <div className="d-flex align-items-start gap-4 p-3 rounded-4 transition-all hover-lift" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
                          <div className="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 mt-1" style={{ width: '45px', height: '45px' }}>
                            <i className="bi bi-envelope-fill fs-5"></i>
                          </div>
                          <div>
                            <p className="mb-1 text-secondary fw-bold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Email</p>
                            <p className="mb-0 fw-bold fs-6" style={{ color: '#0f172a' }}>support@internhub.com</p>
                          </div>
                        </div>

                        {/* Phone */}
                        <div className="d-flex align-items-start gap-4 p-3 rounded-4 transition-all hover-lift" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
                          <div className="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 mt-1" style={{ width: '45px', height: '45px' }}>
                            <i className="bi bi-telephone-fill fs-5"></i>
                          </div>
                          <div>
                            <p className="mb-1 text-secondary fw-bold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Phone</p>
                            <p className="mb-0 fw-bold fs-6" style={{ color: '#0f172a' }}>+91 97275 98275</p>
                          </div>
                        </div>

                        {/* Address */}
                        <div className="d-flex align-items-start gap-4 p-3 rounded-4 transition-all hover-lift" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
                          <div className="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 mt-1" style={{ width: '45px', height: '45px' }}>
                            <i className="bi bi-geo-alt-fill fs-5"></i>
                          </div>
                          <div>
                            <p className="mb-1 text-secondary fw-bold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Office</p>
                            <p className="mb-0 fw-bold fs-6" style={{ color: '#0f172a', lineHeight: '1.5' }}>123 Yogi Chowk<br/>Surat, India-395010</p>
                            </div>
                        </div>

                      </div>

                      {/* Social Links */}
                      <div className="mt-auto pt-4 d-flex gap-3 border-top" style={{ borderColor: '#cbd5e1' }}>
                        <a href="#" className="btn btn-sm btn-white bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm text-primary hover-lift transition-all" style={{ width: '42px', height: '42px' }}>
                          <i className="bi bi-twitter"></i>
                        </a>
                        <a href="#" className="btn btn-sm btn-white bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm text-primary hover-lift transition-all" style={{ width: '42px', height: '42px' }}>
                          <i className="bi bi-linkedin"></i>
                        </a>
                        <a href="#" className="btn btn-sm btn-white bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm text-primary hover-lift transition-all" style={{ width: '42px', height: '42px' }}>
                          <i className="bi bi-instagram"></i>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Contact Form (Right Column) */}
                  <div className="col-lg-7 p-4 p-md-5 d-flex flex-column justify-content-center bg-white h-100">
                    {submitted ? (
                      <div className="text-center py-5">
                        <div
                          className="d-flex align-items-center justify-content-center rounded-circle bg-success-subtle text-success mx-auto mb-4 shadow-sm"
                          style={{ width: '80px', height: '80px', fontSize: '2.5rem' }}
                        >
                          <i className="bi bi-check-lg"></i>
                        </div>
                        <h3 className="fw-bolder mb-2" style={{ color: '#0f172a' }}>Message Sent!</h3>
                        <p className="text-secondary mb-4">Thank you for reaching out. We've received your message and will get back to you shortly.</p>
                        <button onClick={() => setSubmitted(false)} className="btn btn-primary px-5 py-2 rounded-pill fw-semibold shadow-sm hover-lift transition-all">
                          Send Another Message
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="px-lg-3" noValidate>
                        <h3 className="fw-bolder mb-4 pb-2" style={{ color: '#0f172a' }}>Send us a message</h3>
                        <div className="row g-4">
                          
                          <div className="col-md-6">
                            <label className="form-label fw-bold small" style={{ color: '#475569' }}>Your Name</label>
                            <input 
                              type="text" 
                              name="name" 
                              value={formData.name} 
                              onChange={handleChange} 
                              className={`form-control bg-light ${errors.name ? 'is-invalid' : ''}`}
                              placeholder="e.g. John Doe" 
                              required 
                              style={{ padding: '0.9rem 1.2rem', borderRadius: '12px', border: errors.name ? '1px solid #dc3545' : '1px solid transparent', boxShadow: 'none' }}
                              onFocus={(e) => { e.target.style.backgroundColor = '#ffffff'; e.target.style.border = errors.name ? '1px solid #dc3545' : '1px solid #0d6efd'; }}
                              onBlur={(e) => { e.target.style.backgroundColor = '#f8f9fa'; e.target.style.border = errors.name ? '1px solid #dc3545' : '1px solid transparent'; }}
                            />
                            {errors.name && <div className="invalid-feedback d-block mt-1">{errors.name}</div>}
                          </div>
                          
                          <div className="col-md-6">
                            <label className="form-label fw-bold small" style={{ color: '#475569' }}>Email Address</label>
                            <input 
                              type="email" 
                              name="email" 
                              value={formData.email} 
                              onChange={handleChange} 
                              className={`form-control bg-light ${errors.email ? 'is-invalid' : ''}`}
                              placeholder="e.g. john@example.com" 
                              required 
                              style={{ padding: '0.9rem 1.2rem', borderRadius: '12px', border: errors.email ? '1px solid #dc3545' : '1px solid transparent', boxShadow: 'none' }}
                              onFocus={(e) => { e.target.style.backgroundColor = '#ffffff'; e.target.style.border = errors.email ? '1px solid #dc3545' : '1px solid #0d6efd'; }}
                              onBlur={(e) => { e.target.style.backgroundColor = '#f8f9fa'; e.target.style.border = errors.email ? '1px solid #dc3545' : '1px solid transparent'; }}
                            />
                            {errors.email && <div className="invalid-feedback d-block mt-1">{errors.email}</div>}
                          </div>
                          
                          <div className="col-md-6">
                            <label className="form-label fw-bold small" style={{ color: '#475569' }}>Subject</label>
                            <input 
                              type="text" 
                              name="subject" 
                              value={formData.subject} 
                              onChange={handleChange} 
                              className={`form-control bg-light ${errors.subject ? 'is-invalid' : ''}`}
                              placeholder="How can we help you?" 
                              required 
                              style={{ padding: '0.9rem 1.2rem', borderRadius: '12px', border: errors.subject ? '1px solid #dc3545' : '1px solid transparent', boxShadow: 'none' }}
                              onFocus={(e) => { e.target.style.backgroundColor = '#ffffff'; e.target.style.border = errors.subject ? '1px solid #dc3545' : '1px solid #0d6efd'; }}
                              onBlur={(e) => { e.target.style.backgroundColor = '#f8f9fa'; e.target.style.border = errors.subject ? '1px solid #dc3545' : '1px solid transparent'; }}
                            />
                            {errors.subject && <div className="invalid-feedback d-block mt-1">{errors.subject}</div>}
                          </div>

                          <div className="col-md-6">
                            <label className="form-label fw-bold small" style={{ color: '#475569' }}>Category</label>
                            <select 
                              name="category" 
                              value={formData.category} 
                              onChange={handleChange} 
                              className={`form-select bg-light ${errors.category ? 'is-invalid' : ''}`}
                              required 
                              style={{ padding: '0.9rem 1.2rem', borderRadius: '12px', border: errors.category ? '1px solid #dc3545' : '1px solid transparent', boxShadow: 'none' }}
                              onFocus={(e) => { e.target.style.backgroundColor = '#ffffff'; e.target.style.border = errors.category ? '1px solid #dc3545' : '1px solid #0d6efd'; }}
                              onBlur={(e) => { e.target.style.backgroundColor = '#f8f9fa'; e.target.style.border = errors.category ? '1px solid #dc3545' : '1px solid transparent'; }}
                            >
                              <option value="General Inquiry">General Inquiry</option>
                              <option value="Technical Support">Technical Support</option>
                              <option value="Partnership">Partnership</option>
                              <option value="Feedback">Feedback</option>
                              <option value="Other">Other</option>
                            </select>
                            {errors.category && <div className="invalid-feedback d-block mt-1">{errors.category}</div>}
                          </div>
                          
                          <div className="col-12">
                            <label className="form-label fw-bold small" style={{ color: '#475569' }}>Message</label>
                            <textarea 
                              name="message" 
                              value={formData.message} 
                              onChange={handleChange} 
                              className={`form-control bg-light ${errors.message ? 'is-invalid' : ''}`}
                              rows="5" 
                              placeholder="Write your message here..." 
                              required
                              style={{ padding: '0.9rem 1.2rem', borderRadius: '12px', border: errors.message ? '1px solid #dc3545' : '1px solid transparent', boxShadow: 'none', resize: 'none' }}
                              onFocus={(e) => { e.target.style.backgroundColor = '#ffffff'; e.target.style.border = errors.message ? '1px solid #dc3545' : '1px solid #0d6efd'; }}
                              onBlur={(e) => { e.target.style.backgroundColor = '#f8f9fa'; e.target.style.border = errors.message ? '1px solid #dc3545' : '1px solid transparent'; }}
                            ></textarea>
                            {errors.message && <div className="invalid-feedback d-block mt-1">{errors.message}</div>}
                          </div>
                          
                          <div className="col-12 mt-5">
                            <button type="submit" className="btn btn-primary w-100 rounded-pill py-3 fw-bold fs-6 shadow-sm hover-lift transition-all">
                              Send Message
                            </button>
                          </div>
                          

                        </div>
                      </form>
                    )}
                  </div>

                </div>
              </div>

            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
