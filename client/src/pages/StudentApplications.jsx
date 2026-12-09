import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { getStudentApplicationsAPI, withdrawApplicationAPI } from '../services/api';
import { formatStudentDate } from '../utils/dateUtils';

const StudentApplications = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  // Task & Review States
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [currentTaskDetails, setCurrentTaskDetails] = useState(null);
  const [submissionLink, setSubmissionLink] = useState("");
  const [submissionNotes, setSubmissionNotes] = useState("");
  const [submissionFile, setSubmissionFile] = useState(null);
  const [submittingTask, setSubmittingTask] = useState(false);
  const [submitTaskError, setSubmitTaskError] = useState("");

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewAppId, setReviewAppId] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [submitReviewError, setSubmitReviewError] = useState("");

  // Joining States
  const [isJoiningModalOpen, setIsJoiningModalOpen] = useState(false);
  const [currentJoiningDetails, setCurrentJoiningDetails] = useState(null);
  const [confirmingJoining, setConfirmingJoining] = useState(false);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await getStudentApplicationsAPI(token);
        if (res.success) {
          setApplications(res.data);
        }
      } catch (err) {
        console.error("Error fetching applications:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  const handleWithdraw = async (applicationId) => {
    if (!window.confirm("Are you sure you want to withdraw this application? This action cannot be undone.")) return;

    try {
      const token = localStorage.getItem('token');
      const res = await withdrawApplicationAPI(applicationId, token);
      if (res.success) {
        setApplications(apps => apps.map(app =>
          app.id === applicationId ? { ...app, status: 'Withdrawn' } : app
        ));
      }
    } catch (err) {
      console.error("Error withdrawing application:", err);
      toast.error(err.message || "Failed to withdraw application");
    }
  };

  const handleMessageCompany = async (app) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post("http://localhost:5001/api/messages/conversation", {
        receiverId: app.companyId,
        internshipId: app.internshipId
      }, { headers: { Authorization: `Bearer ${token}` } });
      if(res.data.success) {
         navigate('/student/messages', { state: { selectedConv: res.data.data } });
      }
    } catch (err) {
      console.error("Error starting message:", err);
      toast.error("Failed to start conversation");
    }
  };

  const fetchTaskDetails = async (appId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5001/api/tasks/application/${appId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setCurrentTaskDetails(data.data);
        setSubmissionLink(data.data.submissionLink || "");
        setSubmissionNotes(data.data.submissionNotes || "");
        setSubmissionFile(null);
        setIsTaskModalOpen(true);
      } else {
        toast.error("No task found for this application.");
      }
    } catch (err) {
      console.error("Error fetching task details:", err);
      toast.error("Failed to load task details");
    }
  };

  const fetchJoiningDetails = async (appId) => {
    try {
      const token = localStorage.getItem('token');
      // Import axios just for this, or use fetch
      const response = await fetch(`http://localhost:5001/api/joining/application/${appId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        setCurrentJoiningDetails(data.data);
        setIsJoiningModalOpen(true);
      } else {
        toast.error(data.message || "Failed to load joining details");
      }
    } catch (err) {
      console.error("Error fetching joining details:", err);
      toast.error("Failed to load joining details");
    }
  };

  const handleConfirmJoining = async () => {
    if (!currentJoiningDetails) return;
    try {
      setConfirmingJoining(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5001/api/joining/${currentJoiningDetails._id}/confirm`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Joining Confirmed Successfully!");
        setApplications(apps => apps.map(app => 
          app.id === currentJoiningDetails.application ? { ...app, status: 'Confirmed Joining' } : app
        ));
        setIsJoiningModalOpen(false);
      } else {
        toast.error(data.message || "Failed to confirm joining");
      }
    } catch (err) {
      console.error("Error confirming joining:", err);
      toast.error("An error occurred");
    } finally {
      setConfirmingJoining(false);
    }
  };

  const handleSubmitTask = async () => {
    setSubmitTaskError("");
    if (!currentTaskDetails) return;
    
    if (!submissionLink.trim() && !submissionFile) {
      setSubmitTaskError("Please provide either a submission link or upload a file.");
      return;
    }
    
    try {
      setSubmittingTask(true);
      const token = localStorage.getItem('token');
      
      const formData = new FormData();
      formData.append('submissionLink', submissionLink);
      formData.append('submissionNotes', submissionNotes);
      if (submissionFile) {
        formData.append('submissionFile', submissionFile);
      }

      const res = await fetch(`http://localhost:5001/api/tasks/${currentTaskDetails._id}/submit`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Task Submitted Successfully.");
        setApplications(apps => apps.map(app =>
          app.id === currentTaskDetails.application ? { ...app, status: 'Task Submitted' } : app
        ));
        setIsTaskModalOpen(false);
      } else {
        toast.error(data.message || "Failed to submit task");
      }
    } catch (err) {
      console.error("Error submitting task:", err);
      toast.error("Failed to submit task");
    } finally {
      setSubmittingTask(false);
    }
  };

  const handleDownloadCertificate = (app) => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Internship Certificate</title>
          <style>
            body { font-family: 'Georgia', serif; text-align: center; margin: 0; padding: 50px; background-color: #f9f9f9; }
            .certificate { border: 10px solid #2c3e50; padding: 50px; background-color: white; box-shadow: 0 0 20px rgba(0,0,0,0.1); max-width: 800px; margin: 0 auto; }
            h1 { font-size: 48px; color: #2c3e50; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 2px; }
            h2 { font-size: 24px; color: #7f8c8d; margin-bottom: 40px; font-weight: normal; }
            .student-name { font-size: 42px; color: #2980b9; margin: 30px 0; font-weight: bold; font-style: italic; border-bottom: 2px solid #bdc3c7; display: inline-block; padding: 0 20px 10px; }
            .content { font-size: 20px; color: #34495e; line-height: 1.6; margin-bottom: 40px; }
            .company { font-weight: bold; color: #16a085; font-size: 24px; }
            .role { font-weight: bold; color: #e67e22; }
            .footer { display: flex; justify-content: space-around; margin-top: 60px; }
            .signature { border-top: 1px solid #7f8c8d; padding-top: 10px; width: 200px; color: #7f8c8d; font-size: 16px; }
          </style>
        </head>
        <body>
          <div class="certificate">
            <h1>Certificate of Completion</h1>
            <h2>This is to certify that</h2>
            <div class="student-name">InternHub Student</div>
            <div class="content">
              has successfully completed the Remote Internship for the role of<br>
              <span class="role">${app.title || 'Intern'}</span><br>
              at <span class="company">${app.companyName || 'Company'}</span>.<br><br>
              We appreciate their hard work, dedication, and excellent performance during the internship program.
            </div>
            <div class="footer">
              <div class="signature">Date Completed<br><b>${new Date().toLocaleDateString()}</b></div>
              <div class="signature">${app.companyName || 'Company'}</div>
            </div>
          </div>
        </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Internship_Certificate_${app.companyName || 'Company'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Certificate downloaded successfully!");
  };

  const handleSubmitReview = async () => {
    setSubmitReviewError("");
    if (!reviewAppId) return;
    
    const feedbackText = feedback.trim();
    if (!feedbackText) {
      setSubmitReviewError("Please provide feedback.");
      return;
    }
    if (feedbackText.length < 10) {
      setSubmitReviewError("Feedback must be at least 10 characters long.");
      return;
    }
    if (feedbackText.length > 500) {
      setSubmitReviewError("Feedback cannot exceed 500 characters.");
      return;
    }

    try {
      setSubmittingReview(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5001/api/reviews/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ applicationId: reviewAppId, rating, feedback })
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Thank you for your feedback.");
        setIsReviewModalOpen(false);
        setFeedback("");
        setRating(5);
      } else {
        toast.error(data.message || "Failed to submit review");
      }
    } catch (err) {
      console.error("Error submitting review:", err);
      toast.error("Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const getCategoryFromStatus = (status) => {
    if (['New', 'Applied', 'Under Review', 'Interview'].includes(status)) return 'Applied';
    if (['Shortlisted'].includes(status)) return 'Shortlisted';
    if (['Accepted', 'Task Assigned', 'Task Submitted', 'Joining Details Shared', 'Confirmed Joining', 'Internship In Progress', 'Completed', 'Closed'].includes(status)) return 'Accepted';
    if (['Rejected'].includes(status)) return 'Rejected';
    if (['Withdrawn'].includes(status)) return 'Withdrawn';
    return 'Applied';
  };

  const filteredApplications = applications.filter(app => filter === 'All' || getCategoryFromStatus(app.status) === filter);

  const getStatusBadge = (status) => {
    const styles = {
      Applied: 'text-primary',
      New: 'text-primary',
      Shortlisted: 'text-purple',
      Accepted: 'text-success',
      Rejected: 'text-danger'
    };
    const mappedStatus = status === 'New' ? 'Applied' : status;
    const colors = {
      Applied: '#3b82f6',
      Shortlisted: '#a855f7',
      Accepted: '#22c55e',
      Rejected: '#ef4444',
      Withdrawn: '#ef4444'
    };
    const color = colors[mappedStatus] || '#64748b';

    return (
      <span className="fw-bold d-flex align-items-center gap-2" style={{ fontSize: '0.9rem', color: color }}>
        <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: color }}></span>
        {mappedStatus}
      </span>
    );
  };

  const getWorkTypeBadge = (workType) => {
    const lowerType = workType?.toLowerCase() || '';
    if (lowerType.includes('remote')) return 'Remote';
    if (lowerType.includes('hybrid')) return 'Hybrid';
    return 'On-site';
  };

  const getSkillColor = (skill) => {
    const lower = skill.toLowerCase();
    if (lower.includes('react') || lower.includes('css')) return { bg: '#eff6ff', text: '#3b82f6', border: '#bfdbfe' }; // blue
    if (lower.includes('node') || lower.includes('mongo') || lower.includes('vue')) return { bg: '#f0fdf4', text: '#22c55e', border: '#bbf7d0' }; // green
    if (lower.includes('js') || lower.includes('javascript') || lower.includes('python')) return { bg: '#fefce8', text: '#eab308', border: '#fef08a' }; // yellow
    if (lower.includes('figma') || lower.includes('ui') || lower.includes('design')) return { bg: '#faf5ff', text: '#a855f7', border: '#e9d5ff' }; // purple
    if (lower.includes('html') || lower.includes('angular')) return { bg: '#fef2f2', text: '#ef4444', border: '#fecaca' }; // red
    return { bg: '#f8fafc', text: '#475569', border: '#e2e8f0' }; // gray default
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays} days ago`;

    const options = { day: '2-digit', month: 'short' };
    return date.toLocaleDateString('en-GB', options);
  };

  const renderCompactStepper = (currentStatus, app) => {
    const isRemote = app?.workType?.toLowerCase().includes('remote');
    
    let steps = [];
    let currentIndex = 0;

    if (isRemote) {
      steps = ['Applied', 'Review', 'Shortlist', 'Accepted', 'Task Given', 'Task Done', 'Completed', 'Closed'];
      if (currentStatus === 'New' || currentStatus === 'Applied') currentIndex = 0;
      else if (currentStatus === 'Under Review' || currentStatus === 'Interview') currentIndex = 1;
      else if (currentStatus === 'Shortlisted') currentIndex = 2;
      else if (currentStatus === 'Accepted') currentIndex = 3;
      else if (currentStatus === 'Task Assigned') currentIndex = 4;
      else if (currentStatus === 'Task Submitted') currentIndex = 5;
      else if (currentStatus === 'Completed') currentIndex = 6;
      else if (currentStatus === 'Closed') currentIndex = 7;
    } else {
      steps = ['Applied', 'Review', 'Shortlist', 'Accepted', 'Joining', 'In Progress', 'Completed', 'Closed'];
      if (currentStatus === 'New' || currentStatus === 'Applied') currentIndex = 0;
      else if (currentStatus === 'Under Review' || currentStatus === 'Interview') currentIndex = 1;
      else if (currentStatus === 'Shortlisted') currentIndex = 2;
      else if (currentStatus === 'Accepted') currentIndex = 3;
      else if (currentStatus === 'Joining Details Shared' || currentStatus === 'Confirmed Joining') currentIndex = 4;
      else if (currentStatus === 'Internship In Progress') currentIndex = 5;
      else if (currentStatus === 'Completed') currentIndex = 6;
      else if (currentStatus === 'Closed') currentIndex = 7;
    }

    if (currentStatus === 'Rejected' || currentStatus === 'Withdrawn') return null;

    return (
      <div className="d-flex align-items-center justify-content-between mt-2 position-relative w-100" style={{ padding: '0 5px' }}>
        <div className="position-absolute w-100 px-4" style={{ top: '14px', left: '0' }}>
           <div style={{ height: '3px', backgroundColor: '#e2e8f0', width: '100%' }}></div>
        </div>
        <div className="position-absolute px-4" style={{ top: '14px', left: '0', width: '100%' }}>
           <div className="stepper-progress-line" style={{ height: '3px', backgroundColor: '#3b82f6', width: `${(currentIndex / (steps.length - 1)) * 100}%`, transition: 'all 0.4s ease' }}></div>
        </div>

        <div className="d-flex justify-content-between w-100" style={{ zIndex: 1 }}>
          {steps.map((step, idx) => {
            const isCompleted = idx <= currentIndex;
            const isCurrent = idx === currentIndex;
            return (
              <div key={idx} className="d-flex flex-column align-items-center" style={{ width: '60px' }}>
                <div
                  className={`rounded-circle d-flex align-items-center justify-content-center mb-1 transition-all ${isCompleted ? 'bg-primary text-white shadow-sm' : 'bg-white text-muted border border-2'}`}
                  style={{ width: '28px', height: '28px', fontSize: '1rem', borderColor: isCompleted ? 'transparent' : '#cbd5e1' }}
                >
                  {isCompleted ? <i className="bi bi-check" style={{ WebkitTextStroke: '1px' }}></i> : <span style={{ fontSize: '10px' }}>○</span>}
                </div>
                <span className={`text-center ${isCurrent ? 'fw-bold text-dark' : 'text-muted fw-medium'}`} style={{ fontSize: '0.75rem', lineHeight: '1.1' }}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderDynamicMessage = (app) => {
    const mappedStatus = app.status === 'New' ? 'Applied' : app.status;
    switch (mappedStatus) {
      case 'Applied':
        return (
          <div>
            <strong className="text-dark d-flex align-items-center mb-1"><i className="bi bi-check-circle-fill text-primary me-2"></i> Application Submitted</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>Your application has been received. The company will review it soon.</p>
          </div>
        );
      case 'Under Review':
        return (
          <div>
            <strong className="text-dark d-flex align-items-center mb-1"><i className="bi bi-eye-fill text-primary me-2"></i> Under Review</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>The company is reviewing your application.</p>
          </div>
        );
      case 'Shortlisted':
        return (
          <div>
            <strong className="text-dark d-flex align-items-center mb-1"><i className="bi bi-star-fill text-warning me-2"></i> Great News!</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>You have been shortlisted. Wait for interview details.</p>
          </div>
        );
      case 'Accepted':
        return (
          <div>
            <strong className="text-dark d-flex align-items-center mb-1"><i className="bi bi-trophy-fill text-success me-2"></i> Congratulations!</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>You've been selected. Check your dashboard for onboarding.</p>
          </div>
        );
      case 'Rejected':
        return (
          <div>
            <strong className="text-danger d-flex align-items-center mb-1"><i className="bi bi-x-circle-fill text-danger me-2"></i> Application Closed</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>Unfortunately the company selected another candidate. Feedback wasn't provided.</p>
          </div>
        );
      case 'Task Assigned':
        return (
          <div>
            <strong className="text-primary d-flex align-items-center mb-1"><i className="bi bi-journal-text text-primary me-2"></i> Task Assigned</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>The company has assigned you a task. Complete it to finish the internship.</p>
          </div>
        );
      case 'Task Submitted':
        return (
          <div>
            <strong className="text-success d-flex align-items-center mb-1"><i className="bi bi-file-earmark-check-fill text-success me-2"></i> Task Submitted</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>You have submitted the task. The company will review it shortly.</p>
          </div>
        );
      case 'Completed':
        return (
          <div>
            <strong className="text-success d-flex align-items-center mb-1"><i className="bi bi-award-fill text-success me-2"></i> Internship Completed</strong>
            <p className="text-muted mb-2" style={{ fontSize: '0.85rem' }}>Congratulations! You can now download your certificate.</p>
            {app.stipendStatus === 'Paid' && (
              <div className="d-inline-flex align-items-center bg-success bg-opacity-10 text-success rounded-pill px-3 py-1 mt-1" style={{ fontSize: '0.85rem', border: '1px solid #bbf7d0' }}>
                <i className="bi bi-check-circle-fill me-2"></i> Stipend Paid: ₹{app.stipendAmountPaid}
              </div>
            )}
          </div>
        );
      case 'Joining Details Shared':
        return (
          <div>
            <strong className="text-primary d-flex align-items-center mb-1"><i className="bi bi-envelope-paper text-primary me-2"></i> Joining Details Shared</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>The company has shared your joining details. Please confirm them.</p>
          </div>
        );
      case 'Confirmed Joining':
        return (
          <div>
            <strong className="text-success d-flex align-items-center mb-1"><i className="bi bi-check-circle-fill text-success me-2"></i> Joining Confirmed</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>You have confirmed your joining. Wait for the internship to start.</p>
          </div>
        );
      case 'Internship In Progress':
        return (
          <div>
            <strong className="text-primary d-flex align-items-center mb-1"><i className="bi bi-play-circle-fill text-primary me-2"></i> Internship In Progress</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>Your internship has started! Good luck.</p>
          </div>
        );
      case 'Closed':
        return (
          <div>
            <strong className="text-secondary d-flex align-items-center mb-1"><i className="bi bi-lock-fill text-secondary me-2"></i> Internship Closed</strong>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>This internship has been closed by the company.</p>
          </div>
        );
      default:
        return null;
    }
  };

  // Summary Metrics
  const totalApps = applications.length;
  const shortlistedApps = applications.filter(a => getCategoryFromStatus(a.status) === 'Shortlisted').length;
  const acceptedApps = applications.filter(a => getCategoryFromStatus(a.status) === 'Accepted').length;

  return (
    <div className="container pb-5 mt-5">

      {/* Header Section */}
      <div className="mb-4">
        <h1 className="fw-bolder mb-2" style={{ color: '#0f172a', letterSpacing: '-1px', fontSize: '2.5rem' }}>My Applications</h1>
        <p className="text-secondary fs-5 mb-0">Track and manage your internship journey all in one place.</p>
      </div>

      {/* Top Summary Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="p-3 bg-white rounded-4 border border-light shadow-sm d-flex align-items-center gap-3 transition-all" style={{ cursor: 'default' }}>
            <div className="bg-secondary bg-opacity-10 text-secondary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
              <i className="bi bi-briefcase-fill fs-5"></i>
            </div>
            <div>
              <h4 className="mb-0 fw-bold">{totalApps}</h4>
              <span className="text-muted small fw-medium">Total Applications</span>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="p-3 bg-white rounded-4 border border-light shadow-sm d-flex align-items-center gap-3 transition-all" style={{ cursor: 'default' }}>
            <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
              <i className="bi bi-star-fill fs-5"></i>
            </div>
            <div>
              <h4 className="mb-0 fw-bold">{shortlistedApps}</h4>
              <span className="text-muted small fw-medium">Shortlisted</span>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="p-3 bg-white rounded-4 border border-light shadow-sm d-flex align-items-center gap-3 transition-all" style={{ cursor: 'default' }}>
            <div className="bg-success bg-opacity-10 text-success rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
              <i className="bi bi-check-circle-fill fs-5"></i>
            </div>
            <div>
              <h4 className="mb-0 fw-bold">{acceptedApps}</h4>
              <span className="text-muted small fw-medium">Accepted</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modern Filter Tabs */}
      <div className="d-flex flex-wrap gap-2 p-2 bg-white rounded-4 shadow-sm border mb-4 align-items-center" style={{ borderColor: '#e2e8f0' }}>
        {['All', 'Applied', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn'].map(status => {
          const count = status === 'All' 
            ? applications.length 
            : applications.filter(a => getCategoryFromStatus(a.status) === status).length;
          return (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`btn rounded-pill px-4 py-2 fw-semibold d-flex align-items-center gap-2 transition-all ${filter === status ? 'btn-primary shadow-sm' : 'btn-light text-secondary border-0 hover-bg-light'}`}
              style={{ fontSize: '0.9rem' }}
            >
              {status} <span className={`badge rounded-pill ${filter === status ? 'bg-white text-primary' : 'bg-secondary bg-opacity-25 text-secondary'}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="d-flex justify-content-center py-5 my-5" style={{ minHeight: '60vh' }}>
          <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center py-5 my-5 bg-white rounded-5 shadow-sm border border-light" style={{ padding: '5rem 2rem' }}>
          <div className="d-inline-flex justify-content-center align-items-center rounded-circle bg-primary bg-opacity-10 mb-4" style={{ width: '100px', height: '100px' }}>
            <i className="bi bi-rocket-takeoff display-4 text-primary"></i>
          </div>
          <h2 className="fw-bolder mb-3" style={{ color: '#0f172a' }}>No applications yet</h2>
          <p className="text-secondary fs-5 mb-4 max-w-md mx-auto">You haven't applied to any internships yet. Discover amazing opportunities tailored to your skills.</p>
          <Link to="/student/internships" className="btn btn-primary btn-lg px-5 py-3 rounded-pill fw-bold shadow-sm hover-lift">
            Browse Internships
          </Link>
        </div>
      ) : (
        <div className="row g-4" style={{ minHeight: '60vh', alignContent: 'flex-start' }}>
          {filteredApplications.length === 0 ? (
            <div className="col-12">
              <div className="text-center py-5 bg-white rounded-5 shadow-sm border border-light d-flex flex-column justify-content-center align-items-center h-100" style={{ minHeight: '40vh' }}>
                <div className="d-inline-flex justify-content-center align-items-center rounded-circle bg-secondary bg-opacity-10 mb-4" style={{ width: '80px', height: '80px' }}>
                  <i className="bi bi-search fs-1 text-secondary"></i>
                </div>
                <h3 className="fw-bolder mb-2" style={{ color: '#0f172a' }}>No {filter.toLowerCase()} applications</h3>
                <p className="text-secondary fs-6 mb-4">We couldn't find any applications matching this status.</p>
                <button onClick={() => setFilter('All')} className="btn btn-outline-primary rounded-pill px-4 fw-bold">
                  View All Applications
                </button>
              </div>
            </div>
          ) : (
            filteredApplications.map(app => {
              const isRejected = app.status === 'Rejected' || app.status === 'Withdrawn';
              const isAccepted = app.status === 'Accepted';
              const isShortlisted = app.status === 'Shortlisted';

              let footerBg = '#f8fafc'; // default light gray
              if (app.status === 'New' || app.status === 'Applied') footerBg = '#eff6ff'; // light blue
              else if (app.status === 'Shortlisted') footerBg = '#faf5ff'; // light purple
              else if (app.status === 'Accepted') footerBg = '#f0fdf4'; // light green
              else if (app.status === 'Rejected' || app.status === 'Withdrawn') footerBg = '#f1f5f9'; // light gray for rejected/withdrawn

              return (
                <div className="col-12" key={app.id}>
                  <div className={`internship-card hover-card position-relative ${isRejected ? 'bg-light opacity-75' : ''}`} style={{ transition: 'all 0.3s ease', ...(isShortlisted ? { borderColor: '#a855f7' } : {}) }}>
                    <div className="d-flex flex-column flex-lg-row gap-4">
                      {/* Left Column: Internship Info */}
                      <div className="flex-grow-1">

                        {/* Header: Logo & Title */}
                        <div className="d-flex align-items-start gap-3 mb-3">
                          {app.companyLogo ? (
                            <img
                              src={`http://localhost:5001${app.companyLogo.startsWith('/') ? app.companyLogo : '/' + app.companyLogo}`}
                              alt={app.companyName}
                              className="company-logo-img"
                              style={{ width: '64px', height: '64px', objectFit: 'contain', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#fff' }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                if (e.target.nextSibling) {
                                  e.target.nextSibling.classList.remove('d-none');
                                  e.target.nextSibling.classList.add('d-flex');
                                }
                              }}
                            />
                          ) : null}
                          <div
                            className={`company-logo-placeholder align-items-center justify-content-center text-white fw-bold shadow-sm ${app.companyLogo ? 'd-none' : 'd-flex'}`}
                            style={{ width: '64px', height: '64px', borderRadius: '10px', background: 'linear-gradient(135deg, #1e293b, #334155)', fontSize: '1.75rem' }}
                          >
                            {app.companyName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="card-title mb-1" style={{ fontSize: '1.3rem', letterSpacing: '-0.5px' }}>{app.title}</h3>
                            <div className="company-name d-flex align-items-center gap-2 mb-0">
                              <Link to={`/company/${app.companyId}`} state={{ backText: 'Back to My Applications', backLink: '/student/applications' }} className="text-decoration-none text-primary fw-bold hover-underline"><i className="bi bi-building me-1"></i>{app.companyName}</Link>
                            </div>
                          </div>
                        </div>

                        {/* Meta Info */}
                        <div className="card-meta-list mt-3">
                          <div className="card-meta-item w-100 mb-2 d-flex flex-column align-items-start gap-1">
                            <span className={`badge-custom badge-${app.workType ? app.workType.toLowerCase().replace('-', '') : 'remote'}`} style={{ textTransform: 'capitalize' }}>
                              {app.workType || 'Remote'}
                            </span>
                            {app.workType === 'hybrid' && app.hybridOnsiteDays && (
                              <span className="text-muted small fw-medium mt-1">
                                <i className="bi bi-clock-history me-1"></i>
                                {app.hybridOnsiteDays} days onsite + {app.hybridRemoteDays} days remote ({app.hybridScheType})
                              </span>
                            )}
                          </div>
                          {app.workType !== 'remote' && app.location && <div className="card-meta-item"><i className="bi bi-geo-alt card-meta-icon"></i> {app.location}</div>}
                          {app.stipend && <div className="card-meta-item fw-bold text-success"><i className="bi bi-cash-stack card-meta-icon text-success"></i> {app.stipend.toLowerCase() === 'unpaid' ? 'Unpaid' : (app.stipend.includes('₹') ? app.stipend : `₹${app.stipend}/month`)}</div>}
                          {app.duration && <div className="card-meta-item"><i className="bi bi-calendar2-event card-meta-icon"></i> {app.duration} {/^\d+$/.test(app.duration) ? 'Months' : ''}</div>}
                          <div className="card-meta-item text-muted"><i className="bi bi-clock card-meta-icon"></i> {formatStudentDate(app.status === 'New' || app.status === 'Applied' ? app.rawAppliedAt : app.rawUpdatedAt, app.status)}</div>
                        </div>

                        {/* Skills */}
                        {app.skills && app.skills.length > 0 && (
                          <div className="skills-wrapper mt-2">
                            {app.skills.slice(0, 5).map((skill, idx) => (
                              <span key={idx} className="skill-pill">{skill}</span>
                            ))}
                            {app.skills.length > 5 && (
                              <span className="skill-pill text-muted fw-bold">+{app.skills.length - 5}</span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Right Column: Status & Actions */}
                      <div className="d-flex flex-column" style={{ minWidth: '260px' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3 d-md-none">
                          <div className="text-muted fw-medium small">Match Score</div>
                          <div className="text-warning fw-bold small">{app.matchScore}%</div>
                        </div>

                        <div className="bg-light border rounded-3 p-3 mb-3 d-flex flex-column gap-2">
                          <div className="d-flex justify-content-between align-items-center">
                            <div className="text-muted fw-medium small">Status</div>
                            <div style={{ transform: 'scale(0.95)', transformOrigin: 'right' }}>
                              {getStatusBadge(app.status)}
                            </div>
                          </div>
                          {app.matchScore !== undefined && (
                            <div className="d-flex justify-content-between align-items-center pt-1 mt-1">
                              <div className="text-muted fw-medium small">Match Score</div>
                              <div className="fw-bold small px-2 py-1 rounded-pill d-flex align-items-center gap-1" style={{ backgroundColor: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' }}>
                                <i className="bi bi-lightning-charge-fill text-warning"></i> {app.matchScore}%
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="mt-auto d-flex flex-column gap-2">
                          <Link to={`/internships/${app.internshipId}`} state={{ from: 'applications' }} className="btn btn-saas-primary w-100 d-flex justify-content-center align-items-center gap-2">
                            <i className="bi bi-eye"></i> Internship Details
                          </Link>
                          <div className="d-flex gap-2">
                            <Link to={`/company-profile/${app.companyId}`} className="btn btn-saas-outline flex-grow-1 text-center" style={{ padding: '8px 0' }}>
                              Company Profile
                            </Link>
                            <button onClick={() => handleMessageCompany(app)} className="btn btn-outline-primary flex-grow-1 text-center" style={{ padding: '8px 0' }}>
                              <i className="bi bi-chat-dots me-1"></i> Message
                            </button>
                          </div>
                          
                          {app.status !== 'Rejected' && app.status !== 'Accepted' && app.status !== 'Withdrawn' && app.status !== 'Task Assigned' && app.status !== 'Task Submitted' && app.status !== 'Completed' && app.status !== 'Joining Details Shared' && app.status !== 'Confirmed Joining' && app.status !== 'Internship In Progress' && app.status !== 'Closed' && (
                            <button onClick={() => handleWithdraw(app.id)} className="btn btn-outline-danger w-100 text-center hover-lift mt-1" style={{ borderRadius: '10px', padding: '8px 0', fontWeight: '600', transition: 'all 0.2s ease' }}>
                              Withdraw Application
                            </button>
                          )}

                          {/* Task & Certificate Actions */}
                          {app.status === 'Joining Details Shared' && (
                            <button onClick={() => fetchJoiningDetails(app.id)} className="btn btn-primary w-100 d-flex justify-content-center align-items-center gap-2 shadow-sm" style={{ backgroundColor: '#4f46e5', borderColor: '#4338ca' }}>
                              <i className="bi bi-envelope-open"></i> View Joining Details
                            </button>
                          )}
                          {app.status === 'Confirmed Joining' && (
                            <button onClick={() => fetchJoiningDetails(app.id)} className="btn btn-outline-primary w-100 d-flex justify-content-center align-items-center gap-2 shadow-sm">
                              <i className="bi bi-eye"></i> View Joining Details
                            </button>
                          )}
                          {app.status === 'Task Assigned' && (
                            <button onClick={() => fetchTaskDetails(app.id)} className="btn btn-primary w-100 d-flex justify-content-center align-items-center gap-2 shadow-sm" style={{ backgroundColor: '#4f46e5', borderColor: '#4338ca' }}>
                              <i className="bi bi-cloud-arrow-up"></i> Submit Task
                            </button>
                          )}
                          {app.status === 'Task Submitted' && (
                            <button onClick={() => fetchTaskDetails(app.id)} className="btn btn-outline-primary w-100 d-flex justify-content-center align-items-center gap-2 shadow-sm">
                              <i className="bi bi-eye"></i> View Submission
                            </button>
                          )}
                          {app.status === 'Completed' && (
                            <div className="d-flex flex-column gap-2">
                              <button onClick={() => handleDownloadCertificate(app)} className="btn btn-success w-100 d-flex justify-content-center align-items-center gap-2 shadow-sm">
                                <i className="bi bi-download"></i> Certificate
                              </button>
                              <button onClick={() => { setReviewAppId(app.id); setIsReviewModalOpen(true); }} className="btn btn-warning text-dark w-100 d-flex justify-content-center align-items-center gap-2 shadow-sm fw-bold">
                                <i className="bi bi-star-fill"></i> Review Company
                              </button>
                            </div>
                          )}
                          {app.status === 'Closed' && (
                            <div className="d-flex flex-column gap-2">
                              <button 
                                type="button"
                                className="btn btn-secondary w-100 d-flex justify-content-center align-items-center gap-2 shadow-sm opacity-75" 
                                style={{ cursor: 'not-allowed' }}
                                title="Certificate is locked because the internship is closed."
                                onClick={() => toast.info('Certificate is locked because the internship is closed.')}
                              >
                                <i className="bi bi-file-earmark-lock"></i> Certificate Locked
                              </button>
                              <button 
                                type="button"
                                className="btn btn-secondary w-100 d-flex justify-content-center align-items-center gap-2 shadow-sm opacity-75" 
                                style={{ cursor: 'not-allowed' }}
                                title="Review has already been submitted."
                                onClick={() => toast.info('Review has already been submitted.')}
                              >
                                <i className="bi bi-check-circle-fill text-success"></i> Review Submitted
                              </button>
                            </div>
                          )}
                        </div>

                      </div>
                    </div>

                    {/* Stepper Footer */}
                    <div className="mt-2 rounded-4 p-3 p-md-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-4 stepper-footer-bg" style={{ backgroundColor: footerBg, transition: 'background-color 0.3s' }}>
                      {!isRejected && (
                        <div className="flex-grow-1">
                          {renderCompactStepper(app.status, app)}
                        </div>
                      )}
                      <div className="flex-shrink-0" style={{ width: '320px' }}>
                        {renderDynamicMessage(app)}
                      </div>
                    </div>

                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Submit/View Task Modal */}
      {isTaskModalOpen && currentTaskDetails && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setIsTaskModalOpen(false)}>
          <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
            <div className="modal-content" style={{ borderRadius: '16px', border: 'none', overflow: 'hidden' }}>
              <div className="modal-header border-bottom-0 pb-0 pt-4 px-4">
                <h5 className="modal-title fw-bold" style={{ color: '#0f172a' }}>Internship Task</h5>
                <button type="button" className="btn-close shadow-none" onClick={() => setIsTaskModalOpen(false)}></button>
              </div>
              <div className="modal-body px-4 py-3">
                <div className="mb-4">
                  <h6 className="fw-bold mb-1">{currentTaskDetails.title}</h6>
                  <p className="text-muted mb-2" style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{currentTaskDetails.description}</p>
                  {currentTaskDetails.workMode && currentTaskDetails.workMode !== 'Not Specified' && (
                    <span className={`badge ${currentTaskDetails.workMode === 'Onsite' ? 'bg-primary' : 'bg-info'} bg-opacity-10 ${currentTaskDetails.workMode === 'Onsite' ? 'text-primary' : 'text-info'} border ${currentTaskDetails.workMode === 'Onsite' ? 'border-primary' : 'border-info'}-subtle px-2 py-1`}>
                      <i className={`bi ${currentTaskDetails.workMode === 'Onsite' ? 'bi-building' : 'bi-house-door'} me-1`}></i>
                      {currentTaskDetails.workMode} Work Required
                    </span>
                  )}
                </div>

                {currentTaskDetails.status === 'Assigned' ? (
                  <>
                    {currentTaskDetails.companyFeedback && (
                      <div className="alert alert-warning py-2 mb-3" style={{ fontSize: '0.9rem' }}>
                        <i className="bi bi-exclamation-triangle-fill me-2"></i>
                        <strong>Company Feedback: </strong>
                        {currentTaskDetails.companyFeedback}
                      </div>
                    )}
                    {submitTaskError && (
                      <div className="alert alert-danger py-2 mb-3 d-flex align-items-center" style={{ fontSize: '0.85rem' }}>
                        <i className="bi bi-exclamation-circle-fill me-2"></i>
                        <span>{submitTaskError}</span>
                      </div>
                    )}
                    <div className="mb-3">
                      <label className="form-label fw-bold" style={{ fontSize: '0.85rem' }}>Submission Link (GitHub, Drive, etc.)</label>
                      <input
                        type="url"
                        className={`form-control shadow-none ${submissionLink.trim() && !/^https?:\/\/.+/.test(submissionLink.trim()) ? 'is-invalid' : ''}`}
                        placeholder="https://..."
                        value={submissionLink}
                        onChange={e => setSubmissionLink(e.target.value)}
                        style={{ 
                          borderRadius: '10px',
                          borderColor: submissionLink.trim() && !/^https?:\/\/.+/.test(submissionLink.trim()) ? '#dc3545' : '#cbd5e1'
                        }}
                      />
                      {submissionLink.trim() && !/^https?:\/\/.+/.test(submissionLink.trim()) && (
                        <div className="invalid-feedback d-block mt-1" style={{ fontSize: '0.8rem', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle me-1"></i>
                          Please enter a valid URL (starting with http:// or https://)
                        </div>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold" style={{ fontSize: '0.85rem' }}>Upload PDF/ZIP (Optional)</label>
                      <input
                        type="file"
                        className="form-control shadow-none"
                        accept=".pdf,.zip,.rar"
                        onChange={e => setSubmissionFile(e.target.files[0])}
                        style={{ borderRadius: '10px' }}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold" style={{ fontSize: '0.85rem' }}>Submission Notes (Optional)</label>
                      <textarea
                        className="form-control shadow-none"
                        rows="3"
                        placeholder="Any comments for the reviewer..."
                        value={submissionNotes}
                        onChange={(e) => setSubmissionNotes(e.target.value)}
                        style={{ borderRadius: '12px', border: '1px solid #cbd5e1', resize: 'none' }}
                      ></textarea>
                    </div>
                  </>
                ) : (
                  <>
                    <hr className="my-4" style={{ borderColor: '#e2e8f0' }} />
                    {currentTaskDetails.companyFeedback && (
                      <div className="alert alert-warning py-3 px-4 mb-4 rounded-4" style={{ fontSize: '0.9rem', border: '1px solid #fde68a' }}>
                        <div className="d-flex align-items-center mb-2">
                          <i className="bi bi-exclamation-triangle-fill text-warning fs-5 me-2"></i>
                          <strong className="text-dark">Company Feedback</strong>
                        </div>
                        <p className="mb-0 text-dark">{currentTaskDetails.companyFeedback}</p>
                      </div>
                    )}

                    <div className="bg-light p-4 rounded-4 border" style={{ borderColor: '#f1f5f9' }}>
                      <h6 className="fw-bold mb-4 d-flex align-items-center" style={{ color: '#334155', fontSize: '0.95rem' }}>
                        <i className="bi bi-file-earmark-check-fill text-primary me-2 fs-5"></i> Your Submission
                      </h6>
                      
                      <div className="row g-4">
                        <div className="col-sm-6">
                          <label className="text-muted fw-bold d-block mb-1" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Submission Link</label>
                          {currentTaskDetails.submissionLink ? (
                            <a href={currentTaskDetails.submissionLink} target="_blank" rel="noreferrer" className="d-inline-flex align-items-center px-3 py-2 rounded-3 text-primary text-decoration-none fw-medium" style={{ background: '#eff6ff', wordBreak: 'break-all', fontSize: '0.85rem' }}>
                              <i className="bi bi-link-45deg fs-5 me-1"></i> {currentTaskDetails.submissionLink}
                            </a>
                          ) : (
                            <span className="text-muted fst-italic" style={{ fontSize: '0.85rem' }}>Not provided</span>
                          )}
                        </div>

                        <div className="col-sm-6">
                          <label className="text-muted fw-bold d-block mb-1" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Uploaded File</label>
                          {currentTaskDetails.submissionFile ? (
                            <a href={`http://localhost:5001${currentTaskDetails.submissionFile}`} target="_blank" rel="noreferrer" className="d-inline-flex align-items-center px-3 py-2 rounded-3 text-danger text-decoration-none fw-medium" style={{ background: '#fef2f2', fontSize: '0.85rem' }}>
                              <i className="bi bi-file-earmark-arrow-down-fill me-2 fs-5"></i> View File
                            </a>
                          ) : (
                            <span className="text-muted fst-italic" style={{ fontSize: '0.85rem' }}>No file uploaded</span>
                          )}
                        </div>

                        <div className="col-12">
                          <label className="text-muted fw-bold d-block mb-2" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Submission Notes</label>
                          <div className="p-3 bg-white rounded-3 border" style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap', color: '#475569' }}>
                            {currentTaskDetails.submissionNotes || <span className="text-muted fst-italic">No additional notes provided.</span>}
                          </div>
                        </div>
                      </div>
                    </div>

                    {currentTaskDetails.status === 'Completed' && (
                      <div className="alert alert-success mt-4 mb-0 rounded-4 border-0 d-flex align-items-center gap-3 shadow-sm py-3 px-4">
                        <i className="bi bi-check-circle-fill fs-3 text-success"></i>
                        <div>
                          <h6 className="fw-bold mb-0 text-success">Task Completed!</h6>
                          <small className="text-success">The company has reviewed and approved your submission.</small>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="modal-footer border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end">
                {currentTaskDetails.status === 'Assigned' && (
                  <button
                    type="button"
                    className="btn btn-primary rounded-pill px-4"
                    onClick={handleSubmitTask}
                    disabled={submittingTask}
                  >
                    {submittingTask ? 'Submitting...' : 'Submit Task'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Company Modal */}
      {isReviewModalOpen && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setIsReviewModalOpen(false)}>
          <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
            <div className="modal-content" style={{ borderRadius: '16px', border: 'none', overflow: 'hidden' }}>
              <div className="modal-header border-bottom-0 pb-0 pt-4 px-4">
                <h5 className="modal-title fw-bold" style={{ color: '#0f172a' }}>Review Company</h5>
                <button type="button" className="btn-close shadow-none" onClick={() => setIsReviewModalOpen(false)}></button>
              </div>
              <div className="modal-body px-4 py-3">
                <p className="text-muted mb-4" style={{ fontSize: '0.9rem' }}>
                  Your internship is complete! Please leave a review for the company to help other students.
                </p>
                <div className="mb-4 text-center">
                  <label className="form-label fw-bold d-block mb-2" style={{ fontSize: '0.85rem' }}>Rating</label>
                  <div className="d-flex justify-content-center gap-2 fs-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <i
                        key={star}
                        className={`bi ${star <= rating ? 'bi-star-fill text-warning' : 'bi-star text-secondary'} cursor-pointer`}
                        style={{ cursor: 'pointer', transition: 'transform 0.1s' }}
                        onClick={() => setRating(star)}
                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.2)'}
                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                      ></i>
                    ))}
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold" style={{ fontSize: '0.85rem' }}>Feedback</label>
                  <textarea
                    className={`form-control shadow-none ${submitReviewError ? 'is-invalid' : ''}`}
                    rows="4"
                    placeholder="Share your experience working with this company..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    maxLength={500}
                    style={{ 
                      borderRadius: '12px', 
                      resize: 'none',
                      borderColor: submitReviewError ? '#dc3545' : '#cbd5e1'
                    }}
                  ></textarea>
                  {submitReviewError && (
                    <div className="invalid-feedback d-block mt-1" style={{ fontSize: '0.8rem', paddingLeft: '4px' }}>
                      <i className="bi bi-exclamation-circle me-1"></i>
                      {submitReviewError}
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end">
                <button
                  type="button"
                  className="btn btn-warning text-dark fw-bold rounded-pill px-4"
                  onClick={handleSubmitReview}
                  disabled={submittingReview}
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Joining Details Modal */}
      {isJoiningModalOpen && currentJoiningDetails && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="modal-header border-bottom-0 pb-0 pt-4 px-4 position-relative">
                <h5 className="modal-title fw-bold" style={{ color: '#0f172a' }}>Joining Details</h5>
                <button
                  type="button"
                  className="btn-close position-absolute top-0 end-0 mt-3 me-3"
                  onClick={() => setIsJoiningModalOpen(false)}
                ></button>
              </div>
              <div className="modal-body px-4 pt-4 pb-4">
                <div className="mb-4 text-center">
                  <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                    <i className="bi bi-calendar-check fs-2"></i>
                  </div>
                  <h4 className="fw-bold mb-1">Internship Onboarding</h4>
                  <p className="text-muted small">Please review your joining schedule.</p>
                </div>
                <div className="bg-light p-3 rounded-3 mb-4" style={{ border: '1px solid #e2e8f0' }}>
                  <div className="row g-3">
                    <div className="col-6">
                      <div className="text-muted small fw-medium mb-1">Joining Date</div>
                      <div className="fw-bold text-dark"><i className="bi bi-calendar me-2 text-primary"></i>{currentJoiningDetails.joiningDate ? new Date(currentJoiningDetails.joiningDate).toLocaleDateString() : 'N/A'}</div>
                    </div>
                    <div className="col-6">
                      <div className="text-muted small fw-medium mb-1">Reporting Time</div>
                      <div className="fw-bold text-dark"><i className="bi bi-clock me-2 text-primary"></i>{currentJoiningDetails.reportingTime || 'N/A'}</div>
                    </div>
                    <div className="col-12">
                      <div className="text-muted small fw-medium mb-1">Work Type & Schedule</div>
                      <div className="fw-bold text-dark">
                        <i className="bi bi-house-door me-2 text-primary"></i>
                        {(() => {
                          const app = applications.find(a => a.id === currentJoiningDetails.application);
                          if (!app || !app.workType) return 'Remote';
                          
                          if (app.workType === 'hybrid') {
                            const onsite = app.hybridOnsiteDays || '?';
                            const remote = app.hybridRemoteDays || '?';
                            const schedule = app.hybridScheType || 'Flexible';
                            return `Hybrid • ${onsite} days onsite + ${remote} days remote • ${schedule}`;
                          }
                          
                          return app.workType.charAt(0).toUpperCase() + app.workType.slice(1);
                        })()}
                      </div>
                    </div>
                    {applications.find(a => a.id === currentJoiningDetails.application)?.workType !== 'remote' && (
                      <div className="col-12">
                        <div className="text-muted small fw-medium mb-1">Office Address</div>
                        <div className="fw-bold text-dark"><i className="bi bi-geo-alt me-2 text-primary"></i>{currentJoiningDetails.officeAddress || 'N/A'}</div>
                      </div>
                    )}
                    <div className="col-6">
                      <div className="text-muted small fw-medium mb-1">HR Name</div>
                      <div className="fw-bold text-dark"><i className="bi bi-person me-2 text-primary"></i>{currentJoiningDetails.hrName || 'N/A'}</div>
                    </div>
                    <div className="col-6">
                      <div className="text-muted small fw-medium mb-1">Company Contact Number</div>
                      <div className="fw-bold text-dark"><i className="bi bi-telephone me-2 text-primary"></i>{currentJoiningDetails.companyMobileNo || 'N/A'}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end">
                {currentJoiningDetails.status === 'Pending' ? (
                  <button
                    type="button"
                    className="btn btn-success fw-bold rounded-pill px-4 d-flex align-items-center gap-2"
                    onClick={handleConfirmJoining}
                    disabled={confirmingJoining}
                  >
                    {confirmingJoining ? 'Confirming...' : <><i className="bi bi-check-circle-fill"></i> Confirm Joining</>}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary fw-bold rounded-pill px-4 d-flex align-items-center gap-2"
                    disabled
                  >
                    <i className="bi bi-check-circle-fill"></i> Confirmed
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Custom Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .hover-card {
          transition: all 0.2s ease;
          border: 1px solid #e2e8f0 !important;
        }
        .hover-card:hover {
          box-shadow: 0 0.5rem 1.5rem rgba(0, 0, 0, 0.08) !important;
          border-color: #3b82f6 !important;
        }
        .hover-lift {
          transition: box-shadow 0.2s ease;
        }
        .hover-lift:hover {
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.08) !important;
        }
        .hover-underline:hover {
          text-decoration: underline !important;
        }
        .border-start-md {
          border-left: none;
        }
        @media (min-width: 768px) {
          .border-start-md {
            border-left: 1px solid #e2e8f0;
          }
        }
      `}} />
    </div>
  );
};

export default StudentApplications;
