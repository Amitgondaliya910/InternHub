import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { getInternshipByIdAPI, deleteInternshipAPI, updateInternshipStatusAPI } from '../services/api';
import { toast } from 'react-toastify';
import '../styles/ViewInternship.css';

const ViewInternship = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [internship, setInternship] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Get company info
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const companyName = user?.companyName || 'Your Company';

  useEffect(() => {
    fetchInternshipDetails();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchInternshipDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await getInternshipByIdAPI(id, token);
      if (res.success) {
        setInternship(res.data);
        if (res.stats) {
          setStats(res.stats);
        }
      } else {
        toast.error(res.message || "Failed to fetch internship details");
        navigate('/company/my-internships');
      }
    } catch (err) {
      toast.error("Failed to load internship");
      navigate('/company/my-internships');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await deleteInternshipAPI(id, token);
      if (res.success) {
        toast.success("Internship deleted successfully");
        setShowDeleteModal(false);
        navigate('/company/my-internships');
      } else {
        toast.error(res.message || "Failed to delete internship");
      }
    } catch (err) {
      toast.error("An error occurred while deleting");
    }
  };

  const handleCloseInternship = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await updateInternshipStatusAPI(id, 'Closed', token);
      if (res.success) {
        toast.success("Internship closed successfully");
        setInternship({ ...internship, status: 'Closed' });
      } else {
        toast.error(res.message || "Failed to close internship");
      }
    } catch (err) {
      toast.error("An error occurred while closing");
    }
  };

  if (loading) {
    return (
      <div className="vi-page-wrapper d-flex justify-content-center align-items-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!internship) return null;

  const formatDate = (dateString, format = 'full') => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    if (format === 'short') {
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    }
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const parseText = (text) => {
    if (!text) return [];
    return text.split('\n').filter(line => line.trim().length > 0);
  };
  const respList = parseText(internship.responsibilities);

  const postedDate = internship.createdAt || new Date().toISOString();
  const closingDate = internship.applicationDeadline;

  // Mock bar chart data
  const maxApplications = 12; // Just for scaling the bars

  const getStatusConfig = (statusStr) => {
    const s = (statusStr || '').toLowerCase();
    if (s === 'posted' || s === 'active') return { label: 'Active', colorClass: 'active' };
    if (s === 'draft') return { label: 'Draft', colorClass: 'draft' };
    if (s === 'scheduled') return { label: 'Scheduled', colorClass: 'scheduled' };
    if (s === 'closing soon' || s === 'closing-soon') return { label: 'Closing Soon', colorClass: 'closing-soon' };
    if (s === 'closed') return { label: 'Closed', colorClass: 'closed' };
    return { label: statusStr, colorClass: 'default' };
  };

  const statusConfig = getStatusConfig(internship.status);

  return (
    <div className="vi-page-wrapper">
      <div className="vi-container">

        <button
          onClick={() => {
            if (location.state?.backLink) {
              navigate(location.state.backLink);
            } else {
              navigate(-1);
            }
          }}
          className="btn btn-link text-decoration-none p-0 vi-back-link"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', border: 'none', background: 'none' }}
        >
          <i className="bi bi-arrow-left"></i> {location.state?.backText || (user?.role === 'company' ? 'Back to My Internships' : 'Back')}
        </button>

        {/* Main Card */}
        <div className="vi-main-page-card">

          {/* Header */}
          <div className="vi-header-top">
            <h1 className="vi-title">{internship.title}</h1>
            <div className="vi-subtitle-blue">
              {internship.workType === 'remote' ? 'Remote Internship' : internship.location}
            </div>

            <div className="vi-meta-row">
              <span>{internship.stipendType === 'unpaid' ? 'Unpaid' : `₹${internship.stipendAmount}/month`}</span>
              <span>•</span>
              <span>{internship.duration ? `${String(internship.duration).replace(/months?/i, '').trim()} Months` : 'N/A'}</span>
            </div>

            <div className="vi-status-row" style={{ marginTop: '0.5rem' }}>
              STATUS:
              <div className={`vi-status-pill ${internship.status === 'Posted' && internship.hiringBadge === 'Urgent Hiring' ? 'vi-status-urgent' : statusConfig.colorClass}`}>
                <div className="dot"></div> {internship.status === 'Posted' ? (internship.hiringBadge || statusConfig.label) : statusConfig.label}
              </div>
            </div>
          </div>

          <div className="vi-divider"></div>

          {/* Timeline Section */}
          <h2 className="vi-section-title"><i className="bi bi-calendar3"></i> Timeline</h2>
          <div className="vi-timeline mb-5 vi-section-content">

            <div className="vi-timeline-step">
              <span className="vi-timeline-label">Posted</span>
              <span className="vi-timeline-date">{formatDate(postedDate)}</span>
            </div>

            <div className="vi-timeline-arrow"></div>

            <div className="vi-timeline-step">
              <span className="vi-timeline-label">Application Deadline</span>
              <span className="vi-timeline-date red">{closingDate ? formatDate(closingDate) : 'Open'}</span>
            </div>

          </div>

          <div className="vi-divider"></div>

          {/* Internship Details */}
          <h2 className="vi-section-title"><i className="bi bi-info-circle"></i> Internship Details</h2>
          <div className="vi-details-grid vi-section-content">

            <div className="vi-detail-card">
              <div className="vi-detail-label">Openings</div>
              <div className="vi-detail-value"><i className="bi bi-people"></i> {internship.openings || 1}</div>
            </div>

            <div className="vi-detail-card">
              <div className="vi-detail-label">Experience</div>
              <div className="vi-detail-value"><i className="bi bi-briefcase"></i> {internship.experience || 'Fresher'}</div>
            </div>

            <div className="vi-detail-card">
              <div className="vi-detail-label">Working Schedule</div>
              <div className="vi-detail-value"><i className="bi bi-calendar-event"></i> {internship.workingSchedule || 'Not specified'}</div>
            </div>

            <div className="vi-detail-card">
              <div className="vi-detail-label">Application Deadline</div>
              <div className="vi-detail-value"><i className="bi bi-hourglass-split"></i> {closingDate ? formatDate(closingDate) : '-'}</div>
            </div>

            <div className="vi-detail-card">
              <div className="vi-detail-label">Category</div>
              <div className="vi-detail-value"><i className="bi bi-tags"></i> {internship.category || 'Internship'}</div>
            </div>

            {internship.workType === 'hybrid' && (
              <div className="vi-detail-card">
                <div className="vi-detail-label">Hybrid Model</div>
                <div className="vi-detail-value"><i className="bi bi-house-door"></i> {internship.hybridOnsiteDays} Onsite / {internship.hybridRemoteDays} Remote</div>
              </div>
            )}

          </div>

          <div className="vi-divider"></div>

          {/* About Internship */}
          <h2 className="vi-section-title"><i className="bi bi-file-earmark-text"></i> About Internship</h2>
          <div className="vi-text-content mb-4 vi-section-content">
            {internship.aboutInternship}
          </div>

          {respList.length > 0 && (
            <>
              <div className="vi-divider"></div>
              <h2 className="vi-section-title"><i className="bi bi-bullseye"></i> What You'll Work On</h2>
              <div className="vi-tasks-container vi-section-content">
                {respList.map((item, index) => {
                  const cleanItem = item.replace(/^[•\-\*]\s*/, '');
                  return (
                    <div key={index} className="vi-task-item">
                      <i className="bi bi-arrow-right-short vi-task-icon"></i>
                      <div className="vi-task-text">{cleanItem}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {internship.skills && internship.skills.length > 0 && (
            <>
              <div className="vi-divider"></div>
              <h2 className="vi-section-title"><i className="bi bi-tools"></i> Required Skills</h2>
              <div className="vi-section-content">
                <div className="vi-chip-group">
                  {internship.skills.map((skill, index) => (
                    <span key={index} className="vi-skill-chip">{skill}</span>
                  ))}
                </div>
              </div>

            </>
          )}

          {internship.eligibleCourses && internship.eligibleCourses.length > 0 && (
            <>
              <div className="vi-divider"></div>
              <h2 className="vi-section-title"><i className="bi bi-mortarboard"></i> Eligible Courses</h2>
              <div className="vi-courses-list mb-4 vi-section-content">
                {internship.eligibleCourses.map((course, idx) => (
                  <div key={idx} className="vi-course-item">
                    <i className="bi bi-check2-circle text-primary"></i> {course}
                  </div>
                ))}
              </div>
            </>
          )}

          {internship.perks && internship.perks.length > 0 && (
            <>
              <div className="vi-divider"></div>
              <h2 className="vi-section-title"><i className="bi bi-gift"></i> Benefits</h2>
              <div className="vi-chip-group mb-4 vi-section-content">
                {internship.perks.map((perk, index) => {
                  let icon = "bi-star";
                  const p = perk.toLowerCase();
                  if (p.includes('cert')) icon = "bi-award";
                  if (p.includes('lor') || p.includes('recommendation')) icon = "bi-envelope-paper";
                  if (p.includes('ppo') || p.includes('placement')) icon = "bi-briefcase";
                  if (p.includes('day')) icon = "bi-calendar-event";
                  if (p.includes('bonus') || p.includes('cash') || p.includes('stipend') || p.includes('allowance')) icon = "bi-cash-coin";
                  if (p.includes('mentor') || p.includes('guide')) icon = "bi-person-video3";
                  if (p.includes('remote') || p.includes('home')) icon = "bi-house-door";
                  if (p.includes('flex')) icon = "bi-clock-history";

                  return (
                    <span key={index} className="vi-benefit-chip">
                      <i className={`bi ${icon} text-primary`}></i> {perk}
                    </span>
                  );
                })}
              </div>
            </>
          )}

          <div className="vi-divider"></div>

          {/* Analytics Block */}
          <h2 className="vi-section-title"><i className="bi bi-bar-chart"></i> Analytics</h2>

          <div className="vi-analytics-grid vi-section-content">
            <div className="vi-analytic-item">
              <i className="bi bi-eye vi-analytic-icon"></i>
              <span className="vi-analytic-val">{internship.views || 0}</span>
              <span className="vi-analytic-label">Views</span>
            </div>
            <div className="vi-analytic-item">
              <i className="bi bi-file-earmark-text vi-analytic-icon"></i>
              <span className="vi-analytic-val">{stats?.total || 0}</span>
              <span className="vi-analytic-label">Applications</span>
            </div>
            <div className="vi-analytic-item">
              <i className="bi bi-person-lines-fill vi-analytic-icon"></i>
              <span className="vi-analytic-val">{stats?.Shortlisted || 0}</span>
              <span className="vi-analytic-label">Shortlisted</span>
            </div>
            <div className="vi-analytic-item">
              <i className="bi bi-person-check vi-analytic-icon"></i>
              <span className="vi-analytic-val">{stats?.Accepted || 0}</span>
              <span className="vi-analytic-label">Accepted</span>
            </div>
            <div className="vi-analytic-item">
              <i className="bi bi-person-x vi-analytic-icon"></i>
              <span className="vi-analytic-val">{stats?.Rejected || 0}</span>
              <span className="vi-analytic-label">Rejected</span>
            </div>
            <div className="vi-analytic-item">
              <i className="bi bi-bookmark-fill vi-analytic-icon"></i>
              <span className="vi-analytic-val">{stats?.Saved || 0}</span>
              <span className="vi-analytic-label">Saved</span>
            </div>
          </div>

          {/* Quick Actions Block */}
          {user?.role !== 'admin' && (
            <>
              <div className="vi-divider"></div>
              <h2 className="vi-section-title"><i className="bi bi-lightning-charge"></i> Quick Actions</h2>
              <div className="vi-actions-row">

                <Link to={`/company/applicants/${internship._id || internship.id}`} className="vi-action-btn vi-action-blue">
                  <i className="bi bi-people-fill"></i> View Applicants
                </Link>

                <Link to={`/company/update-internship/${internship._id || internship.id}`} className="vi-action-btn vi-action-gray">
                  <i className="bi bi-pencil"></i> Edit Internship
                </Link>

                <button
                  className="vi-action-btn vi-action-yellow"
                  onClick={handleCloseInternship}
                  disabled={internship.status === 'Closed'}
                >
                  <i className="bi bi-x-circle"></i> {internship.status === 'Closed' ? 'Closed' : 'Close Internship'}
                </button>

                <button className="vi-action-btn vi-action-red" onClick={() => setShowDeleteModal(true)}>
                  <i className="bi bi-trash"></i> Delete Internship
                </button>

              </div>
            </>
          )}

        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-backdrop fade show" style={{ backgroundColor: 'rgba(33, 37, 41, 0.7)', backdropFilter: 'blur(4px)' }}></div>
      )}
      <div className={`modal fade ${showDeleteModal ? 'show d-block' : ''}`} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
            <div className="modal-body p-5 text-center">
              <div className="mb-4">
                <div className="d-inline-flex p-4 rounded-circle bg-danger bg-opacity-10 text-danger mb-3">
                  <i className="bi bi-exclamation-triangle" style={{ fontSize: '2.5rem' }}></i>
                </div>
                <h3 className="fw-bold text-dark">Delete Internship?</h3>
                <p className="text-muted mt-2">This action cannot be undone. Are you sure you want to permanently delete this internship?</p>
              </div>

              <div className="d-flex flex-column gap-3">
                <button type="button" className="btn btn-danger w-100 fw-bold" style={{ padding: '0.8rem', borderRadius: '8px' }} onClick={handleDelete}>
                  Delete Permanently
                </button>
                <button type="button" className="btn btn-outline-secondary w-100 fw-bold" style={{ padding: '0.8rem', borderRadius: '8px' }} onClick={() => setShowDeleteModal(false)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default ViewInternship;