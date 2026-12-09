import React from 'react';
import { Link } from 'react-router-dom';

const footerSections = [
  {
    title: 'For Students',
    links: [
      { label: 'Find Internships', to: '/internships' },
      { label: 'How It Works', to: '/how-it-works' },
      { label: 'Student Login', to: '/login' },
      { label: 'Create Account', to: '/signup' },
    ],
  },
  {
    title: 'For Companies',
    links: [
      { label: 'Post Internship', to: '/company/register' },
      { label: 'How It Works', to: '/how-it-works' },
      { label: 'Company Login', to: '/login' },
      { label: 'Create Account', to: '/company/register' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'FAQs', to: '/faqs' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms & Conditions', to: '/terms' },
    ],
  },
];

const socialLinks = [
  { icon: 'bi-linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com' },
  { icon: 'bi-instagram', label: 'Instagram', href: 'https://www.instagram.com' },
  { icon: 'bi-twitter-x', label: 'X', href: 'https://twitter.com' },
  { icon: 'bi-facebook', label: 'Facebook', href: 'https://www.facebook.com' },
];

const Footer = () => {

  return (
    <footer className="footer-section text-white pt-5 pb-3 mt-5">
      <div className="container">
        <div className="row g-4 mb-4">
          <div className="col-lg-4 col-md-6">
            <Link className="fw-bolder fs-4 text-decoration-none d-inline-flex align-items-center" to="/" style={{ color: '#2563eb', letterSpacing: '-0.5px' }}>
              Intern<span className="text-white">Hub</span>
            </Link>
            <p className="text-white-50 mt-3 pe-lg-4 small lh-lg">
              India's leading platform connecting ambitious students with world-class companies. Your career journey starts here. Explore thousands of internships, build your professional network, and kickstart your dream career with trusted industry leaders.
            </p>
          </div>

          {footerSections.map((section) => (
            <div className="col-lg-2 col-md-6" key={section.title}>
              <h6 className="fw-bold mb-3 text-white">{section.title}</h6>
              <ul className="list-unstyled small">
                {section.links.map((link) => (
                  <li className="mb-2" key={link.label}>
                    <Link to={link.to} className="footer-link text-white-50 text-decoration-none">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-lg-2 col-md-6">
            <h6 className="fw-bold mb-3 text-white">Follow Us</h6>
            <div className="d-flex gap-2 flex-wrap">
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  className="footer-social d-flex align-items-center justify-content-center text-white-50 text-decoration-none"
                >
                  <i className={`bi ${item.icon}`}></i>
                </a>
              ))}
            </div>
          </div>
        </div>

        <hr className="border-secondary border-opacity-25" />
        <div className="row align-items-center pt-2 g-2">
          <div className="col-12 col-md-6 text-center text-md-start">
            <p className="mb-0 text-white-50 small">© {new Date().getFullYear()} InternHub. All rights reserved.</p>
          </div>
          <div className="col-12 col-md-6 text-center text-md-end">
            <p className="mb-0 text-white-50 small">Empowering students to build successful careers.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
