import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFeaturedInternshipsAPI } from '../services/api';

const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
};

const FeaturedInternships = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await getFeaturedInternshipsAPI();
        if (res.success) {
          setJobs(res.data);
        }
      } catch (err) {
        console.error("Failed to load featured internships", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  if (loading) return <div className="text-center py-5">Loading featured internships...</div>;

  return (
    <section className="featured-internships-section py-5" id="internships">
      <div className="container my-4">
        <div className="d-flex justify-content-between align-items-end mb-5">
          <div>
            <h2 className="fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-0.5px' }}>Featured Internships</h2>
            <p className="text-muted mb-0" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>Hand-picked opportunities for ambitious students</p>
          </div>
          <Link to="/internships" className="text-decoration-none fw-semibold text-primary d-none d-md-block mb-1">
            View All <i className="bi bi-arrow-right"></i>
          </Link>
        </div>

        <div className="row g-4">
          {jobs.map((job, idx) => (
            <div className="col-md-6 col-lg-4" key={idx}>
              <div className="card h-100 border-0 rounded-4 p-4 featured-card shadow-sm">
                <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                  <div className="d-flex align-items-start gap-3">
                    {job.companyLogo ? (
                      <img src={job.companyLogo} alt={job.companyName} className="company-logo-img shadow-sm" style={{ width: '48px', height: '48px', objectFit: 'contain', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: '#fff' }} />
                    ) : (
                      <div className="logo-placeholder fs-4">{job.logoLetter}</div>
                    )}
                    <div>
                      <h6 className="fw-bold mb-1 text-dark" style={{ lineHeight: '1.4' }}>
                        {job.title}
                        <span className={`badge rounded-pill border ${job.status === 'Full' ? 'border-secondary text-secondary' : 'border-primary text-primary'} bg-white px-2 py-1 fw-medium ms-2 align-middle`} style={{ fontSize: '0.65rem' }}>
                          {job.status === 'Full' ? 'Internship Full' : (job.hiringBadge && job.hiringBadge !== 'Applications Closed' ? job.hiringBadge : 'Actively hiring')}
                        </span>
                      </h6>
                      <p className="text-muted small mb-0">{job.companyName}</p>
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-3 mb-3 small text-secondary fw-medium">
                  <span className="d-flex align-items-center" style={{textTransform: 'capitalize'}}>
                    <i className="bi bi-house-door text-primary me-1" style={{ width: '16px', fontSize: '1.05rem' }}></i> {job.workType || 'Remote'}
                  </span>
                  <span className="d-flex align-items-center">
                    <i className="bi bi-cash text-primary me-1" style={{ width: '16px', fontSize: '1.05rem' }}></i> {job.stipendType === 'unpaid' ? 'Unpaid' : `₹${job.stipendAmount}/mo`}
                  </span>
                  <span className="d-flex align-items-center">
                    <i className="bi bi-calendar-event text-primary me-1" style={{ width: '16px', fontSize: '1.05rem' }}></i> {String(job.duration).replace(/months?/i, '').trim()} months
                  </span>
                </div>

                <div className="d-flex align-items-start mb-3 text-secondary small" style={{ fontSize: '0.85rem', lineHeight: '1.5' }}>
                  <i className="bi bi-file-text text-primary" style={{ width: '20px', fontSize: '1.05rem', marginTop: '1px' }}></i>
                  <span style={{ flex: 1, paddingLeft: '4px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{job.aboutInternship}</span>
                </div>

                <div className="skills-wrapper mb-4">
                  {job.skills && job.skills.slice(0, 4).map((skill, i) => (
                    <span key={i} className="skill-pill">{skill}</span>
                  ))}
                  {job.skills && job.skills.length > 4 && (
                    <span className="skill-pill">+{job.skills.length - 4}</span>
                  )}
                </div>

                <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                  <span className="text-muted d-flex align-items-center gap-1" style={{ fontSize: '0.75rem' }}>
                    <i className="bi bi-clock-history"></i> {timeAgo(job.createdAt)}
                  </span>
                  <div>
                    <Link to={`/internships/${job.id}`} state={{ from: 'public' }} className="btn btn-primary btn-sm rounded-pill px-3 fw-semibold">
                      View Details <i className="bi bi-arrow-right"></i>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
 
        <div className="text-center mt-4 d-md-none">
          <Link to="/internships" className="btn btn-outline-primary rounded-pill px-5 w-100">
            View All Internships
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedInternships;

