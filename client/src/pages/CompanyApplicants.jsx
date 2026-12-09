import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { formatCompanyDate } from '../utils/dateUtils';
import Footer from '../components/Footer';
import '../styles/CompanyApplicants.css';

const CompanyApplicants = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedInternshipId, setSelectedInternshipId] = useState(id || null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('All'); // Default to Highest Score
  
  // Tooltip UI State
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return sessionStorage.getItem('hideApplicantsOnboarding') !== 'true';
  });

  useEffect(() => {
    let timer;
    if (showOnboarding) {
      // Auto-hide after 3 seconds
      timer = setTimeout(() => {
        setShowOnboarding(false);
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [showOnboarding]);

  const handleDismissOnboarding = (e) => {
    if (e) e.stopPropagation();
    setShowOnboarding(false);
    sessionStorage.setItem('hideApplicantsOnboarding', 'true');
  };

  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [currentNotesAppId, setCurrentNotesAppId] = useState(null);
  const [notesText, setNotesText] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const [internshipsList, setInternshipsList] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Task Flow States
  const [isAssignTaskModalOpen, setIsAssignTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskWorkMode, setTaskWorkMode] = useState("");
  const [currentTaskAppId, setCurrentTaskAppId] = useState(null);
  const [assigningTask, setAssigningTask] = useState(false);

  const [isReviewTaskModalOpen, setIsReviewTaskModalOpen] = useState(false);
  const [currentTaskDetails, setCurrentTaskDetails] = useState(null);
  const [completingTask, setCompletingTask] = useState(false);
  const [requestingChanges, setRequestingChanges] = useState(false);

  // Joining Flow States
  const [isShareJoiningModalOpen, setIsShareJoiningModalOpen] = useState(false);
  const [joiningDate, setJoiningDate] = useState("");
  const [reportingTime, setReportingTime] = useState("");
  const [officeAddress, setOfficeAddress] = useState("");
  const [companyContactName, setCompanyContactName] = useState("");
  const [companyMobileNo, setCompanyMobileNo] = useState("");
  const [sharingJoining, setSharingJoining] = useState(false);

  // Review Student Flow States
  const [isReviewStudentModalOpen, setIsReviewStudentModalOpen] = useState(false);
  const [reviewAppId, setReviewAppId] = useState(null);
  const [studentRating, setStudentRating] = useState(5);
  const [studentFeedback, setStudentFeedback] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Stipend Payment Flow States
  const [isPayStipendModalOpen, setIsPayStipendModalOpen] = useState(false);
  const [stipendAppId, setStipendAppId] = useState(null);
  const [stipendAmount, setStipendAmount] = useState("");
  const [payingStipend, setPayingStipend] = useState(false);

  // Validation Error States
  const [assignTaskError, setAssignTaskError] = useState('');
  const [reviewTaskError, setReviewTaskError] = useState('');
  const [shareJoiningError, setShareJoiningError] = useState('');
  const [reviewStudentError, setReviewStudentError] = useState('');
  const [payStipendError, setPayStipendError] = useState('');

  // Fetch company's internships on mount
  useEffect(() => {
    const fetchInternships = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5001/api/internships/company", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setInternshipsList(res.data.data);
          if (res.data.data.length > 0) {
            if (!selectedInternshipId) {
              setSelectedInternshipId(res.data.data[0].id || res.data.data[0]._id);
            }
          } else {
            setLoading(false);
          }
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error("Error fetching internships:", err);
        setLoading(false);
      }
    };
    fetchInternships();
  }, [selectedInternshipId]);

  // Fetch applicants when selected internship changes
  useEffect(() => {
    const fetchApplicants = async () => {
      if (!selectedInternshipId) return;
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`http://localhost:5001/api/applications/internship/${selectedInternshipId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setApplicants(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching applicants:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplicants();
  }, [selectedInternshipId]);

  const updateApplicantStatus = async (appId, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(`http://localhost:5001/api/applications/${appId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setApplicants(prev => prev.map(app => app.id === appId ? { ...app, status: newStatus } : app));
      }
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status");
    }
  };

  const handleSaveNotes = async () => {
    if (!currentNotesAppId) return;
    try {
      setSavingNotes(true);
      const token = localStorage.getItem("token");
      const res = await axios.put(`http://localhost:5001/api/applications/${currentNotesAppId}/notes`,
        { notes: notesText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setApplicants(prev => prev.map(app => app.id === currentNotesAppId ? { ...app, notes: notesText } : app));
        setIsNotesModalOpen(false);
      }
    } catch (err) {
      console.error("Error saving notes:", err);
      alert("Failed to save notes");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleAssignTask = async () => {
    setAssignTaskError('');
    if (!currentTaskAppId) return;

    const title = taskTitle.trim();
    const desc = taskDescription.trim();
    
    const isTitleEmpty = !title;
    const isDescEmpty = !desc;
    const isWorkModeEmpty = mockInternship?.workType === 'hybrid' && !taskWorkMode;

    if (isTitleEmpty && isDescEmpty && isWorkModeEmpty) {
      setAssignTaskError("Please provide task title, description, and work mode.");
      return;
    }
    if (isTitleEmpty && isDescEmpty) {
      setAssignTaskError("Please provide both task title and description.");
      return;
    }
    
    // Title Validation
    if (isTitleEmpty) {
      setAssignTaskError("Task title is required.");
      return;
    }
    if (title.length < 2) {
      setAssignTaskError("Task title must be at least 5 characters long.");
      return;
    }
    if (title.length > 100) {
      setAssignTaskError("Task title cannot exceed 100 characters.");
      return;
    }

    // Description Validation
    if (isDescEmpty) {
      setAssignTaskError("Task description is required.");
      return;
    }
    if (desc.length < 20) {
      setAssignTaskError("Task description must be at least 20 characters long.");
      return;
    }
    if (desc.length > 1000) {
      setAssignTaskError("Task description cannot exceed 1000 characters.");
      return;
    }

    // Work Mode Validation
    if (isWorkModeEmpty) {
      setAssignTaskError("Please select a task work mode.");
      return;
    }
    try {
      setAssigningTask(true);
      const token = localStorage.getItem("token");
      const res = await axios.post(`http://localhost:5001/api/tasks/assign`,
        { applicationId: currentTaskAppId, title: taskTitle, description: taskDescription, workMode: taskWorkMode },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        toast.success("Task Assigned Successfully.");
        setApplicants(prev => prev.map(app => app.id === currentTaskAppId ? { ...app, status: 'Task Assigned' } : app));
        setIsAssignTaskModalOpen(false);
        setTaskTitle("");
        setTaskDescription("");
        setTaskWorkMode("");
      }
    } catch (err) {
      console.error("Error assigning task:", err);
      toast.error(err.response?.data?.message || "Failed to assign task");
    } finally {
      setAssigningTask(false);
    }
  };

  const handleMessageStudent = async (app) => {
    try {
      const token = localStorage.getItem('token');
      const receiver = app.student.userId || app.student._id || app.student.id;
      
      const res = await axios.post("http://localhost:5001/api/messages/conversation", {
        receiverId: receiver,
        internshipId: selectedInternshipId
      }, { headers: { Authorization: `Bearer ${token}` } });
      if(res.data.success) {
         navigate('/company/messages', { state: { selectedConv: res.data.data } });
      }
    } catch (err) {
      console.error("Error starting message:", err);
      toast.error("Failed to start conversation");
    }
  };

  const [companyFeedback, setCompanyFeedback] = useState("");

  const fetchTaskDetails = async (appId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5001/api/tasks/application/${appId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success && res.data.data) {
        setCurrentTaskDetails(res.data.data);
        setCompanyFeedback(""); // reset
        setReviewTaskError('');
        setIsReviewTaskModalOpen(true);
      }
    } catch (err) {
      console.error("Error fetching task details:", err);
      toast.error("Failed to load task details");
    }
  };

  const handleCompleteTask = async () => {
    if (!currentTaskDetails) return;
    try {
      setCompletingTask(true);
      const token = localStorage.getItem("token");
      const res = await axios.put(`http://localhost:5001/api/tasks/${currentTaskDetails._id}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        toast.success("Task marked as Completed.");
        setApplicants(prev => prev.map(app => app.id === currentTaskDetails.application ? { ...app, status: 'Completed' } : app));
        setIsReviewTaskModalOpen(false);
      }
    } catch (err) {
      console.error("Error completing task:", err);
      toast.error("Failed to complete task");
    } finally {
      setCompletingTask(false);
    }
  };

  const handleRequestChanges = async () => {
    setReviewTaskError('');
    if (!currentTaskDetails) return;
    const feedback = companyFeedback.trim();
    if (!feedback) {
      setReviewTaskError("Please provide feedback explaining the requested changes.");
      return;
    }
    if (feedback.length < 10) {
      setReviewTaskError("Feedback must be at least 10 characters long.");
      return;
    }
    if (feedback.length > 500) {
      setReviewTaskError("Feedback cannot exceed 500 characters.");
      return;
    }
    try {
      setRequestingChanges(true);
      const token = localStorage.getItem("token");
      const res = await axios.put(`http://localhost:5001/api/tasks/${currentTaskDetails._id}/request-changes`,
        { feedback: companyFeedback },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        toast.success("Changes requested successfully.");
        setApplicants(prev => prev.map(app => app.id === currentTaskDetails.application ? { ...app, status: 'Task Assigned' } : app));
        setIsReviewTaskModalOpen(false);
      }
    } catch (err) {
      console.error("Error requesting changes:", err);
      toast.error("Failed to request changes");
    } finally {
      setRequestingChanges(false);
    }
  };

  const handleShareJoiningDetails = async () => {
    setShareJoiningError('');
    if (!currentTaskAppId) return;

    if (!joiningDate) {
      setShareJoiningError("Joining Date is required.");
      return;
    }
    const selectedDate = new Date(joiningDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      setShareJoiningError("Joining Date cannot be in the past.");
      return;
    }

    if (!reportingTime) {
      setShareJoiningError("Reporting Time is required.");
      return;
    }

    const address = officeAddress.trim();
    if (!address) {
      setShareJoiningError("Office Address is required.");
      return;
    }
    if (address.length < 3) {
      setShareJoiningError("Office Address is too short (min 3 characters).");
      return;
    }

    const hrName = companyContactName.trim();
    if (!hrName) {
      setShareJoiningError("Contact Person (HR) name is required.");
      return;
    }
    if (hrName.length < 3) {
      setShareJoiningError("Contact Person name must be at least 3 characters.");
      return;
    }
    if (!/^[A-Za-z\s]+$/.test(hrName)) {
      setShareJoiningError("Contact Person name can only contain letters and spaces.");
      return;
    }

    const phone = companyMobileNo.trim();
    if (!phone) {
      setShareJoiningError("Company Contact Number is required.");
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      setShareJoiningError("Please enter a valid 10-digit mobile number.");
      return;
    }
    try {
      setSharingJoining(true);
      const token = localStorage.getItem("token");
      const res = await axios.post(`http://localhost:5001/api/joining/share`,
        {
          applicationId: currentTaskAppId,
          joiningDate,
          reportingTime,
          officeAddress,
          hrName: companyContactName,
          companyMobileNo
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        toast.success("Joining Details Shared Successfully.");
        setApplicants(prev => prev.map(app => app.id === currentTaskAppId ? { ...app, status: 'Joining Details Shared' } : app));
        setIsShareJoiningModalOpen(false);
        setJoiningDate("");
        setReportingTime("");
        setOfficeAddress("");
        setCompanyContactName("");
        setCompanyMobileNo("");
      }
    } catch (err) {
      console.error("Error sharing joining details:", err);
      toast.error(err.response?.data?.message || "Failed to share joining details");
    } finally {
      setSharingJoining(false);
    }
  };

  const handleSubmitStudentReview = async () => {
    setReviewStudentError('');
    const feedback = studentFeedback.trim();
    if (!reviewAppId || !feedback) {
      setReviewStudentError("Please provide feedback.");
      return;
    }
    if (feedback.length < 5) {
      setReviewStudentError("Feedback must be at least 5 characters long.");
      return;
    }
    if (feedback.length > 500) {
      setReviewStudentError("Feedback cannot exceed 500 characters.");
      return;
    }
    try {
      setSubmittingReview(true);
      const token = localStorage.getItem("token");
      const res = await axios.post(`http://localhost:5001/api/reviews/company-submit`,
        {
          applicationId: reviewAppId,
          rating: studentRating,
          feedback: studentFeedback
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        toast.success("Student reviewed successfully.");
        setApplicants(prev => prev.map(app => app.id === reviewAppId ? { ...app, status: 'Closed' } : app));
        setIsReviewStudentModalOpen(false);
        setStudentFeedback("");
        setStudentRating(5);
      }
    } catch (err) {
      console.error("Error submitting review:", err);
      toast.error(err.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handlePayStipend = async () => {
    setPayStipendError('');
    if (!stipendAppId) return;
    
    if (!stipendAmount) {
      setPayStipendError("Stipend amount is required.");
      return;
    }
    
    const amount = Number(stipendAmount);
    if (isNaN(amount)) {
      setPayStipendError("Please enter a valid number.");
      return;
    }
    
    if (amount <= 0) {
      setPayStipendError("Stipend amount must be greater than 0.");
      return;
    }
    
    if (mockInternship?.stipendType === 'paid' && amount !== Number(mockInternship.stipendAmount)) {
      setPayStipendError("Amount must exactly match the fixed stipend.");
      return;
    }
    
    if (amount > 1000000) {
      setPayStipendError("Stipend amount cannot exceed ₹10,00,000.");
      return;
    }
    
    try {
      setPayingStipend(true);
      const token = localStorage.getItem("token");
      const res = await axios.put(`http://localhost:5001/api/applications/${stipendAppId}/pay-stipend`,
        { amount: amount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        toast.success("Stipend paid successfully!");
        setApplicants(prev => prev.map(app => app.id === stipendAppId ? { ...app, stipendStatus: 'Paid', stipendAmountPaid: res.data.data.stipendAmountPaid, stipendPaidAt: res.data.data.stipendPaidAt } : app));
        setIsPayStipendModalOpen(false);
      }
    } catch (err) {
      console.error("Error paying stipend:", err);
      toast.error(err.response?.data?.message || "Failed to process stipend payment");
    } finally {
      setPayingStipend(false);
    }
  };

  const mockInternship = internshipsList.find(i => i._id === selectedInternshipId || i.id === selectedInternshipId) || internshipsList[0] || null;

  const FILTER_TABS = [
    { name: 'All', count: applicants.length },
    { name: 'New', count: applicants.filter(a => a.status === 'New').length },
    { name: 'Shortlisted', count: applicants.filter(a => a.status === 'Shortlisted').length },
    { name: 'Accepted', count: applicants.filter(a => a.status === 'Accepted').length },
    { name: 'Rejected', count: applicants.filter(a => a.status === 'Rejected').length },
    { name: 'Withdrawn', count: applicants.filter(a => a.status === 'Withdrawn').length }
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleFilterChange = (status) => {
    setFilterStatus(status);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const filteredApplicants = applicants
    .filter(app => {
      const matchesStatus = filterStatus === 'All' || app.status === filterStatus;
      if (!matchesStatus) return false;

      if (!searchQuery) return true;

      const q = searchQuery.toLowerCase();
      const nameMatch = `${app.student?.firstName || ''} ${app.student?.lastName || ''}`.toLowerCase().includes(q);
      const collegeMatch = (app.student?.collegeName || '').toLowerCase().includes(q);
      const skillMatch = Array.isArray(app.student?.skills) && app.student.skills.some(skill => (skill || '').toLowerCase().includes(q));

      return nameMatch || collegeMatch || skillMatch;
    })
    .sort((a, b) => {
      if (sortBy === 'all') return 0;
      if (sortBy === 'highest_score') return b.matchScore - a.matchScore;
      if (sortBy === 'lowest_score') return a.matchScore - b.matchScore;
      if (sortBy === 'newest') return new Date(b.rawAppliedAt) - new Date(a.rawAppliedAt);
      if (sortBy === 'oldest') return new Date(a.rawAppliedAt) - new Date(b.rawAppliedAt);
      return 0;
    });

  const getInitials = (f, l) => `${f?.charAt(0) || ''}${l?.charAt(0) || ''}`.toUpperCase();

  const getStatusClass = (status) => {
    if (status === 'New') return 'ca-status-new';
    if (status === 'Under Review' || status === 'Interview' || status === 'Task Assigned' || status === 'Joining Details Shared' || status === 'Internship In Progress') return 'ca-status-interview';
    if (status === 'Shortlisted' || status === 'Task Submitted') return 'ca-status-shortlisted';
    if (status === 'Accepted' || status === 'Completed' || status === 'Confirmed Joining') return 'ca-status-accepted';
    if (status === 'Rejected' || status === 'Withdrawn') return 'ca-status-rejected';
    if (status === 'Closed') return 'bg-secondary bg-opacity-10 text-secondary rounded-pill border border-secondary-subtle px-3 py-1 fw-bold';
    return 'bg-light text-secondary rounded-pill border px-3 py-1 fw-bold';
  };

  const getStatusIcon = (status) => {
    if (status === 'New') return <i className="bi bi-star-fill me-1"></i>;
    if (status === 'Under Review' || status === 'Interview') return <i className="bi bi-eye-fill me-1"></i>;
    if (status === 'Shortlisted') return <i className="bi bi-bookmark-star-fill me-1"></i>;
    if (status === 'Accepted' || status === 'Confirmed Joining') return <i className="bi bi-check-circle-fill me-1"></i>;
    if (status === 'Rejected' || status === 'Withdrawn') return <i className="bi bi-x-circle-fill me-1"></i>;
    if (status === 'Task Assigned') return <i className="bi bi-journal-text me-1"></i>;
    if (status === 'Task Submitted') return <i className="bi bi-file-earmark-check-fill me-1"></i>;
    if (status === 'Joining Details Shared') return <i className="bi bi-envelope-paper me-1"></i>;
    if (status === 'Internship In Progress') return <i className="bi bi-play-circle-fill me-1"></i>;
    if (status === 'Completed') return <i className="bi bi-award-fill me-1"></i>;
    if (status === 'Closed') return <i className="bi bi-lock-fill me-1"></i>;
    return null;
  };

  if (loading && internshipsList.length === 0) {
    return <div className="min-vh-100 d-flex justify-content-center align-items-center"><h4>Loading...</h4></div>;
  }

  if (!loading && internshipsList.length === 0) {
    return (
      <>
        <div className="min-vh-100 py-5 d-flex flex-column">
          <div className="container px-4 px-xl-5 flex-grow-1 d-flex flex-column" style={{ maxWidth: '1400px' }}>
            <div className="mb-4">
              <button
                onClick={() => navigate('/company/dashboard')}
                className="btn btn-link text-decoration-none p-0"
                style={{ color: '#64748b', fontWeight: 600 }}
              >
                <i className="bi bi-arrow-left me-2"></i>Back to Dashboard
              </button>
            </div>
            <div className="bg-white rounded-4 shadow-sm border p-5 text-center my-auto mx-auto w-100" style={{ maxWidth: '620px', borderColor: '#e2e8f0' }}>
              <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4" style={{ width: '80px', height: '80px', backgroundColor: '#eff6ff', color: '#2563eb' }}>
                <i className="bi bi-people-fill" style={{ fontSize: '2.25rem' }}></i>
              </div>
              <h3 className="fw-bold text-dark mb-2">No Internships Posted Yet</h3>
              <p className="text-muted mb-4" style={{ fontSize: '1.05rem' }}>
                You haven't posted any internships yet. Post your first internship to start receiving and managing student applications here.
              </p>
              <button
                onClick={() => navigate('/company/post-internship')}
                className="btn btn-primary px-4 py-2 rounded-pill shadow-sm fw-semibold"
                style={{ backgroundColor: '#2563eb', border: 'none' }}
              >
                <i className="bi bi-plus-lg me-2"></i>Post New Internship
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
    <div className="min-vh-100 py-5">
      <div className="container px-4 px-xl-5" style={{ maxWidth: '1400px' }}>

        {/* Top Navigation */}
        <div className="mb-4">
          <button
            onClick={() => navigate('/company/dashboard')}
            className="btn btn-link text-decoration-none p-0"
            style={{ color: '#64748b', fontWeight: 600 }}
          >
            <i className="bi bi-arrow-left me-2"></i>Back to Dashboard
          </button>
        </div>

        {/* Floating Internship Selector (Modern FAB) */}
        <div
          className="ca-floating-selector"
          data-bs-toggle="offcanvas"
          data-bs-target="#internshipOffcanvas"
          title="Switch Internship"
          onClick={() => setShowOnboarding(false)}
        >
          <div className="ca-floating-selector-icon">
            <i className="bi bi-layout-sidebar-inset"></i>
          </div>
          <div className="ca-floating-selector-text">
            Internships
          </div>
        </div>

        {/* Onboarding Toast */}
        {showOnboarding && (
          <div className="ca-onboarding-toast shadow-lg d-none d-md-block">
            <div className="d-flex gap-3">
              <div className="text-primary mt-1" style={{ fontSize: '1.2rem' }}>
                <i className="bi bi-arrow-left-circle-fill ca-bounce-left"></i>
              </div>
              <div>
                <h6 className="fw-bold mb-1" style={{ color: '#0f172a' }}>View Applicants</h6>
                <p className="text-muted mb-0" style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                  Click here or swipe right to select a specific internship and view its applicants.
                </p>
              </div>
              <button onClick={handleDismissOnboarding} className="btn-close ms-auto flex-shrink-0" style={{ fontSize: '0.6rem' }}></button>
            </div>
          </div>
        )}

        {/* Offcanvas Sidebar for Selecting Internships */}
        <div className="offcanvas offcanvas-start" tabIndex="-1" id="internshipOffcanvas" aria-labelledby="internshipOffcanvasLabel" style={{ width: '350px', borderRight: 'none', boxShadow: '5px 0 15px rgba(0,0,0,0.05)' }}>
          <div className="offcanvas-header border-bottom px-4 py-3">
            <h5 className="offcanvas-title fw-bold" id="internshipOffcanvasLabel" style={{ color: '#0f172a' }}>Your Internships</h5>
            <button type="button" className="btn-close shadow-none" data-bs-dismiss="offcanvas" aria-label="Close"></button>
          </div>
          <div className="offcanvas-body p-0">
            <div className="list-group list-group-flush">
              {internshipsList.length === 0 ? (
                <div className="p-4 text-muted text-center">No internships found.</div>
              ) : internshipsList.map(internship => (
                <button
                  key={internship.id || internship._id}
                  onClick={() => {
                    setSelectedInternshipId(internship.id || internship._id);
                    navigate(`/company/applicants/${internship.id || internship._id}`, { replace: true });
                  }}
                  data-bs-dismiss="offcanvas"
                  className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center p-4 border-bottom ${(selectedInternshipId === internship.id || selectedInternshipId === internship._id) ? 'active' : ''}`}
                  style={(selectedInternshipId === internship.id || selectedInternshipId === internship._id) ? { backgroundColor: '#eff6ff', borderColor: '#bfdbfe', color: '#1e40af', borderLeft: '4px solid #3b82f6' } : { borderLeft: '4px solid transparent' }}
                >
                  <div className="overflow-hidden pe-3">
                    <h6 className="mb-1 text-truncate fw-bold" style={(selectedInternshipId === internship.id || selectedInternshipId === internship._id) ? { color: '#1e40af' } : { color: '#334155' }}>
                      {internship.title}
                    </h6>
                    <small className={(selectedInternshipId === internship.id || selectedInternshipId === internship._id) ? "text-primary opacity-75 fw-medium text-capitalize" : "text-muted fw-medium text-capitalize"}>
                      {internship.workType} &bull; {internship.location}
                    </small>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={`badge rounded-pill ${internship.status === 'Posted' ? ((selectedInternshipId === internship.id || selectedInternshipId === internship._id) ? 'bg-primary text-white' : 'bg-success bg-opacity-10 text-success border border-success-subtle') : 'bg-secondary bg-opacity-10 text-secondary border border-secondary-subtle'}`}>
                      {internship.status}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Internship Summary Card - Professional Redesign */}
        {mockInternship && (
          <div className="ca-premium-card mb-4" style={{ padding: '2rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)' }}>
            <div className="d-flex flex-column flex-xl-row justify-content-between align-items-xl-center gap-4">

              {/* Left: Identity */}
              <div className="d-flex align-items-center gap-4">
                {/* Company Logo */}
                {mockInternship.logo ? (
                  <img
                    src={`http://localhost:5001${mockInternship.logo.startsWith('/') ? mockInternship.logo : '/' + mockInternship.logo}`}
                    alt={`${mockInternship.companyName} Logo`}
                    className="d-none d-sm-block rounded-4 shadow-sm flex-shrink-0 object-fit-cover"
                    style={{ width: '72px', height: '72px' }}
                  />
                ) : (
                  <div
                    className="d-none d-sm-flex align-items-center justify-content-center rounded-4 shadow-sm flex-shrink-0"
                    style={{ width: '72px', height: '72px', background: 'linear-gradient(135deg, #1e40af, #3b82f6)', color: 'white', fontSize: '1.8rem', fontWeight: 700 }}
                  >
                    {mockInternship.companyName ? mockInternship.companyName.charAt(0).toUpperCase() : 'C'}
                  </div>
                )}

                <div>
                  <div className="d-flex align-items-center gap-3 mb-2">
                    <h1 className="mb-0 fw-bolder text-dark" style={{ fontSize: '1.75rem', letterSpacing: '-0.5px' }}>{mockInternship.title}</h1>
                    <span className="badge rounded-pill px-3 py-1" style={{ backgroundColor: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', fontWeight: 600 }}>{mockInternship.status}</span>
                  </div>

                  <div className="d-flex flex-wrap align-items-center text-muted gap-3 gap-md-4" style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                    <span className="d-flex align-items-center gap-2">
                      <i className="bi bi-building"></i> {mockInternship.companyName}
                    </span>
                    <span className="d-flex align-items-center gap-2">
                      <i className="bi bi-geo-alt"></i> {mockInternship.location || 'Remote'}
                    </span>
                    <span className="d-flex align-items-center gap-2 text-capitalize">
                      <i className="bi bi-laptop"></i>
                      {mockInternship.workType || 'Remote'}
                    </span>
                    <span className="d-flex align-items-center gap-2">
                      <i className="bi bi-calendar3"></i> {mockInternship.duration} months
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Premium Stats */}
              <div className="d-flex gap-3 mt-3 mt-xl-0">
                {/* Stat 1: Total */}
                <div className="d-flex flex-column justify-content-center px-4 py-3 rounded-4" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', minWidth: '110px' }}>
                  <div className="text-secondary fw-bold mb-1" style={{ fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase' }}>Applicants</div>
                  <div className="fs-3 fw-bolder" style={{ color: '#0f172a', lineHeight: 1 }}>{FILTER_TABS.find(t => t.name === 'All')?.count || 0}</div>
                </div>

                {/* Stat 2: Shortlisted */}
                <div className="d-flex flex-column justify-content-center px-4 py-3 rounded-4" style={{ backgroundColor: '#fdf4ff', border: '1px solid #fae8ff', minWidth: '110px' }}>
                  <div className="fw-bold mb-1" style={{ color: '#a21caf', fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase' }}>Shortlisted</div>
                  <div className="fs-3 fw-bolder" style={{ color: '#86198f', lineHeight: 1 }}>{FILTER_TABS.find(t => t.name === 'Shortlisted')?.count || 0}</div>
                </div>

                {/* Stat 3: Accepted */}
                <div className="d-flex flex-column justify-content-center px-4 py-3 rounded-4" style={{ backgroundColor: '#f0fdf4', border: '1px solid #dcfce3', minWidth: '110px' }}>
                  <div className="fw-bold mb-1" style={{ color: '#15803d', fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase' }}>Accepted</div>
                  <div className="fs-3 fw-bolder" style={{ color: '#166534', lineHeight: 1 }}>{FILTER_TABS.find(t => t.name === 'Accepted')?.count || 0}</div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Toolbar Section (All 3 on one line) */}
        <div className="d-flex flex-column flex-xl-row justify-content-between align-items-xl-center gap-3 mb-5">

          {/* 1. Segmented Control Tabs */}
          <div className="overflow-auto pb-1 pb-xl-0 ca-hide-scrollbar flex-grow-1">
            <ul className="nav nav-pills bg-white p-1 rounded-pill shadow-sm border d-inline-flex flex-nowrap mb-0" style={{ borderColor: '#f8fafc' }}>
              {FILTER_TABS.map(tab => (
                <li className="nav-item" key={tab.name}>
                  <button
                    className={`nav-link text-nowrap rounded-pill px-3 py-1 fw-semibold ${filterStatus === tab.name ? 'active bg-primary text-white shadow-sm' : 'text-secondary ca-hover-bg'}`}
                    style={{ transition: 'all 0.2s ease', fontSize: '0.85rem' }}
                    onClick={() => handleFilterChange(tab.name)}
                  >
                    {tab.name}
                    <span className="ms-1" style={{ opacity: filterStatus === tab.name ? 0.9 : 0.6, fontSize: '0.8em', fontVariantNumeric: 'tabular-nums', display: 'inline-block', minWidth: '22px', textAlign: 'center' }}>
                      ({tab.count})
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* 2 & 3. Search & Sort */}
          <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-3 flex-shrink-0">

            {/* Search Bar */}
            <div className="input-group bg-white shadow-sm" style={{ width: '100%', minWidth: '320px', maxWidth: '450px', borderRadius: '12px', border: '1px solid #e2e8f0', transition: 'border-color 0.2s', overflow: 'hidden' }}>
              <span className="input-group-text bg-transparent border-0 text-muted px-3">
                <i className="bi bi-search" style={{ fontSize: '1.1rem' }}></i>
              </span>
              <input
                type="text"
                name="searchQuery"
                className="form-control border-0 shadow-none bg-transparent py-2 px-1 ca-search-input"
                placeholder="Search by Name, College, Skills..."
                value={searchQuery}
                onChange={handleSearchChange}
                style={{ fontSize: '0.95rem', fontWeight: 500 }}
                onFocus={(e) => e.target.parentElement.style.borderColor = '#93c5fd'}
                onBlur={(e) => e.target.parentElement.style.borderColor = '#e2e8f0'}
              />
            </div>

            {/* Sort Dropdown */}
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bolder d-none d-md-block" style={{ color: '#475569', fontSize: '0.75rem', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>SORT BY:</span>
              <select
                className="form-select bg-white shadow-sm text-secondary"
                style={{ width: 'auto', minWidth: '180px', borderRadius: '12px', fontWeight: 500, cursor: 'pointer', border: '1px solid #e2e8f0', fontSize: '0.95rem', padding: '0.55rem 2.25rem 0.55rem 1rem' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="all">All</option>
                <option value="highest_score">Highest Score</option>
                <option value="lowest_score">Lowest Score</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

          </div>
        </div>

        {/* Applicant List */}
        <div>
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : filteredApplicants.map(app => (
            <div key={app.id} className="ca-premium-card">
              <div className="ca-grid-layout">

                {/* Section 1: Left (Identity & Status) */}
                <div className="d-flex align-items-center gap-3 h-100 pe-3">
                  <div className="ca-avatar-ring flex-shrink-0" style={app.student.profilePhoto ? { padding: 0, overflow: 'hidden' } : {}}>
                    {app.student.profilePhoto ? (
                      <img src={app.student.profilePhoto.startsWith('http') ? app.student.profilePhoto : `http://localhost:5001/${app.student.profilePhoto.startsWith('/') ? app.student.profilePhoto.slice(1) : app.student.profilePhoto}`} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      getInitials(app.student.firstName, app.student.lastName)
                    )}
                  </div>
                  <div className="d-flex flex-column justify-content-center h-100">
                    <h2 className="ca-applicant-name mb-1">
                      {app.student.firstName} {app.student.lastName}
                    </h2>
                    <div className="ca-applicant-degree mb-2">
                      {app.student.degree} <span className="text-muted mx-1">•</span> {app.student.collegeName}
                    </div>

                    <div className="d-flex flex-wrap align-items-center text-muted" style={{ fontSize: '0.85rem', fontWeight: 500, gap: '6px 16px' }}>
                      <span className="d-flex align-items-center gap-1">
                        <i className="bi bi-geo-alt-fill" style={{ fontSize: '0.9rem', color: '#64748b' }}></i> {app.student.location}
                      </span>
                      <span className="d-flex align-items-center gap-1">
                        <i className="bi bi-clock" style={{ fontSize: '0.9rem', color: '#64748b' }}></i> {app.status === 'New' ? 'Applied' : 'Updated'} {formatCompanyDate(app.status === 'New' ? app.rawAppliedAt : app.rawUpdatedAt)}
                      </span>
                      <span className="d-flex align-items-center gap-1">
                        <i className="bi bi-mortarboard-fill" style={{ fontSize: '0.9rem', color: '#64748b' }}></i> {app.student.year}
                      </span>
                      <span className="d-flex align-items-center gap-1">
                        <i className="bi bi-briefcase-fill" style={{ fontSize: '0.9rem', color: '#64748b' }}></i> {app.student.experience}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Section 2: Middle (Qualifications & Status) */}
                <div className="d-flex flex-column h-100 justify-content-center px-3 py-2 gap-3">

                  <div className="d-flex align-items-center">
                    <span className="text-muted fw-bold me-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px', width: '60px' }}>STATUS</span>
                    <div className={`ca-status-badge mb-0 px-2 py-1 ${getStatusClass(app.status)}`}>
                      {getStatusIcon(app.status)} {app.status}
                    </div>
                  </div>

                  <div className="d-flex align-items-start">
                    <span className="text-muted fw-bold me-3 mt-1" style={{ fontSize: '0.75rem', letterSpacing: '0.5px', width: '60px' }}>SKILLS</span>
                    <div className="d-flex flex-wrap gap-2 flex-grow-1">
                      {app.student.skills?.slice(0, 2).map(skill => (
                        <span key={skill} className="ca-skill-chip flex-shrink-0">
                          {skill}
                        </span>
                      ))}
                      {app.student.skills?.length > 2 && (
                        <span className="ca-skill-chip flex-shrink-0" style={{ background: '#2563eb', color: 'white', border: 'none' }}>
                          +{app.student.skills.length - 2}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="d-flex align-items-start mt-1">
                    <span className="text-muted fw-bold me-3 mt-1" style={{ fontSize: '0.75rem', letterSpacing: '0.5px', width: '60px' }}>DOCS</span>
                    <div className="d-flex flex-wrap gap-2 flex-grow-1">
                      {app.student.hasResume ? (
                        <div className="ca-asset-pill mb-0 py-1 px-2" style={{ color: '#10b981', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                          <i className="bi bi-file-earmark-text-fill me-1"></i> Resume Available
                        </div>
                      ) : (
                        <div className="ca-asset-pill mb-0 py-1 px-2 text-muted">
                          <i className="bi bi-file-earmark-x me-1"></i> No Resume
                        </div>
                      )}

                      {app.notes && (
                        <div className="ca-asset-pill mb-0 py-1 px-2" style={{ color: '#d97706', background: '#fef3c7', border: '1px solid #fde68a' }} title={app.notes}>
                          <i className="bi bi-sticky-fill me-1"></i> Has Notes
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section 3: Right (Score & Actions) */}
                <div className="d-flex flex-column h-100 justify-content-between ps-3 py-2">
                  <div className="mb-3 text-end">
                    <div className="text-muted fw-bold mb-1" style={{ fontSize: '0.75rem', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Match Score</div>
                    <div className="ca-score-value">{app.matchScore}%</div>
                  </div>

                  <div className="ca-btn-group w-100 d-flex justify-content-end flex-nowrap mt-auto">
                    <button className="ca-btn ca-btn-primary" title="View Profile" onClick={() => navigate(`/company/student-profile/${app.student.userId}`, { state: { backText: 'Back to Applicants' } })}>
                      <i className="bi bi-eye-fill me-2"></i>View Profile
                    </button>
                    <button className="ca-btn ca-btn-outline-primary" title="Message Student" onClick={() => handleMessageStudent(app)}>
                      <i className="bi bi-chat-dots-fill me-2"></i>Message
                    </button>

                    {/* Status Workflow Action Buttons */}
                    {app.status === 'New' && (
                      <>
                        <button className="ca-btn ca-btn-primary" title="Review Application" onClick={() => updateApplicantStatus(app.id, 'Under Review')} style={{ backgroundColor: '#e0e7ff', color: '#4338ca', borderColor: '#c7d2fe' }}>
                          <i className="bi bi-search me-2"></i>Review
                        </button>
                        <button className="ca-btn ca-btn-danger" title="Reject Candidate" onClick={() => updateApplicantStatus(app.id, 'Rejected')}>
                          <i className="bi bi-x-circle-fill me-2"></i>Reject
                        </button>
                      </>
                    )}

                    {app.status === 'Under Review' && (
                      <>
                        <button className="ca-btn ca-btn-success" title="Shortlist Candidate" onClick={() => updateApplicantStatus(app.id, 'Shortlisted')}>
                          <i className="bi bi-person-check-fill me-2"></i>Shortlist
                        </button>
                        <button className="ca-btn ca-btn-danger" title="Reject Candidate" onClick={() => updateApplicantStatus(app.id, 'Rejected')}>
                          <i className="bi bi-x-circle-fill me-2"></i>Reject
                        </button>
                      </>
                    )}

                    {app.status === 'Shortlisted' && (
                      <>
                        <button className="ca-btn ca-btn-success" title="Accept Candidate" onClick={() => updateApplicantStatus(app.id, 'Accepted')}>
                          <i className="bi bi-check-circle-fill me-2"></i>Accept
                        </button>
                        <button className="ca-btn ca-btn-danger" title="Reject Candidate" onClick={() => updateApplicantStatus(app.id, 'Rejected')}>
                          <i className="bi bi-x-circle-fill me-2"></i>Reject
                        </button>
                      </>
                    )}

                    {app.status === 'Accepted' && (
                      <>
                        {mockInternship?.workType?.toLowerCase().includes('remote') ? (
                          <button className="ca-btn ca-btn-outline-success" title="Assign Task" onClick={() => { setCurrentTaskAppId(app.id); setTaskTitle(''); setTaskDescription(''); setTaskWorkMode(''); setAssignTaskError(''); setIsAssignTaskModalOpen(true); }}>
                            <i className="bi bi-journal-plus me-2"></i>Assign Task
                          </button>
                        ) : (
                          <button className="ca-btn ca-btn-outline-success" title="Share Joining Details" onClick={() => { 
                            setCurrentTaskAppId(app.id); 
                            setJoiningDate(''); 
                            setReportingTime(''); 
                            setOfficeAddress(mockInternship?.location && mockInternship.location.toLowerCase() !== 'remote' ? mockInternship.location : (mockInternship?.fallbackLocation || '')); 
                            setCompanyContactName(mockInternship?.hrName || ''); 
                            setCompanyMobileNo(mockInternship?.mobile || ''); 
                            setShareJoiningError(''); 
                            setIsShareJoiningModalOpen(true); 
                          }}>
                            <i className="bi bi-envelope-paper me-2"></i>Share Joining Details
                          </button>
                        )}
                        <button className="ca-btn ca-btn-primary" title="Change Status" onClick={() => updateApplicantStatus(app.id, 'Shortlisted')}>
                          <i className="bi bi-arrow-repeat me-2"></i>Revert to Shortlist
                        </button>
                      </>
                    )}

                    {app.status === 'Task Assigned' && (
                      <>
                        <button className="ca-btn ca-btn-secondary" title="Waiting for Student" disabled>
                          <i className="bi bi-hourglass-split me-2"></i>Waiting for Submission
                        </button>
                      </>
                    )}

                    {app.status === 'Task Submitted' && (
                      <>
                        <button className="ca-btn ca-btn-outline-success" title="Review Submission" onClick={() => fetchTaskDetails(app.id)}>
                          <i className="bi bi-check2-circle me-2"></i>Review Submission
                        </button>
                      </>
                    )}

                    {app.status === 'Joining Details Shared' && (
                      <>
                        <button className="ca-btn ca-btn-secondary" title="Waiting for Student" disabled>
                          <i className="bi bi-hourglass-split me-2"></i>Waiting for Confirmation
                        </button>
                      </>
                    )}

                    {app.status === 'Confirmed Joining' && (
                      <>
                        <button className="ca-btn ca-btn-success" title="Start Internship" onClick={() => updateApplicantStatus(app.id, 'Internship In Progress')}>
                          <i className="bi bi-play-circle-fill me-2"></i>Start Internship
                        </button>
                      </>
                    )}

                    {app.status === 'Internship In Progress' && (
                      <>
                        <button className="ca-btn ca-btn-success" title="Mark as Completed" onClick={() => updateApplicantStatus(app.id, 'Completed')}>
                          <i className="bi bi-award-fill me-2"></i>Mark as Completed
                        </button>
                      </>
                    )}

                    {app.status === 'Completed' && (
                      <>
                        <button className="ca-btn ca-btn-primary" title="Review Student" onClick={() => { 
                          const isPaidInternship = mockInternship?.stipendType === 'paid' || mockInternship?.stipendType === 'performance' || (mockInternship?.stipendType !== 'unpaid' && mockInternship?.stipendAmount > 0);
                          if (isPaidInternship && app.stipendStatus !== 'Paid') {
                            toast.error("Please pay the stipend before reviewing the student.");
                            return;
                          }
                          setReviewAppId(app.id); setStudentRating(5); setStudentFeedback(''); setReviewStudentError(''); setIsReviewStudentModalOpen(true); 
                        }}>
                          <i className="bi bi-star-fill me-2"></i>Review Student
                        </button>

                        {(mockInternship?.stipendType === 'paid' || mockInternship?.stipendType === 'performance' || (mockInternship?.stipendType !== 'unpaid' && mockInternship?.stipendAmount > 0)) && (
                          app.stipendStatus === 'Paid' ? (
                            <button className="ca-btn ca-btn-solid-success" disabled title={`Stipend Paid: ₹${app.stipendAmountPaid}`}>
                              <i className="bi bi-check-circle-fill me-2"></i>Stipend Paid
                            </button>
                          ) : (
                            <button className="ca-btn ca-btn-outline-success" title="Pay Stipend" onClick={() => { setStipendAppId(app.id); setStipendAmount(mockInternship?.stipendAmount || ""); setPayStipendError(''); setIsPayStipendModalOpen(true); }}>
                              <i className="bi bi-cash-stack me-2"></i>Pay Stipend
                            </button>
                          )
                        )}
                      </>
                    )}

                    {app.status === 'Closed' && (
                      <>
                        <button className="ca-btn ca-btn-primary" title="Internship Closed" disabled style={{ backgroundColor: '#ecfdf5', color: '#059669', borderColor: '#a7f3d0' }}>
                          <i className="bi bi-award-fill me-2"></i>Closed
                        </button>
                      </>
                    )}

                    {app.status === 'Rejected' && (
                      <>
                        <button className="ca-btn ca-btn-solid-primary" title="Move to Shortlist (Reconsider)" onClick={() => updateApplicantStatus(app.id, 'Shortlisted')}>
                          <i className="bi bi-arrow-counterclockwise me-2"></i>Move to Shortlist
                        </button>
                      </>
                    )}

                    <div className="dropdown d-inline-block">
                      <button className="ca-btn ca-btn-icon flex-shrink-0" type="button" data-bs-toggle="dropdown" aria-expanded="false" title="More Options">
                        <i className="bi bi-three-dots-vertical"></i>
                      </button>
                      <ul className="dropdown-menu dropdown-menu-end shadow-sm" style={{ border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem', minWidth: '220px', zIndex: 1050 }}>
                        {app.student.hasResume && app.student.resumeUrl && (
                          <>
                            <li>
                              <a
                                href={app.student.resumeUrl.startsWith('http') ? app.student.resumeUrl : `http://localhost:5001/${app.student.resumeUrl.replace(/\\/g, '/')}`}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="dropdown-item py-2 d-flex align-items-center"
                              >
                                <i className="bi bi-download text-success me-3 fs-5"></i> Download Resume
                              </a>
                            </li>
                            <li><hr className="dropdown-divider" /></li>
                          </>
                        )}
                        <li>
                          <button
                            className="dropdown-item py-2 d-flex align-items-center"
                            onClick={() => {
                              setCurrentNotesAppId(app.id);
                              setNotesText(app.notes || "");
                              setIsNotesModalOpen(true);
                            }}
                          >
                            <i className="bi bi-pencil-square text-warning me-3 fs-5"></i> {app.notes ? "Edit Notes" : "Add Notes"}
                          </button>
                        </li>
                        <li>
                          <button
                            className="dropdown-item py-2 d-flex align-items-center"
                            onClick={() => {
                              navigator.clipboard.writeText(`${window.location.origin}/company/student-profile/${app.student.userId}`);
                              alert("Profile link copied to clipboard!");
                            }}
                          >
                            <i className="bi bi-link-45deg text-secondary me-3 fs-5"></i> Copy Profile Link
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          ))}

          {!loading && filteredApplicants.length === 0 && (
            <div className="text-center py-5">
              <i className="bi bi-folder-x" style={{ fontSize: '4rem', color: '#64748b' }}></i>
              <h3 className="mt-3 ca-page-title">No applicants found</h3>
              <p className="ca-page-subtitle">Try selecting a different filter status or adjusting your search.</p>
            </div>
          )}

        </div>

        {/* Notes Modal */}
        {isNotesModalOpen && (
          <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setIsNotesModalOpen(false)}>
            <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
              <div className="modal-content" style={{ borderRadius: '16px', border: 'none', overflow: 'hidden' }}>
                <div className="modal-header border-bottom-0 pb-0 pt-4 px-4">
                  <h5 className="modal-title fw-bold" style={{ color: '#0f172a' }}>Application Notes</h5>
                  <button type="button" className="btn-close shadow-none" onClick={() => setIsNotesModalOpen(false)}></button>
                </div>
                <div className="modal-body px-4 py-3">
                  <p className="text-muted mb-3" style={{ fontSize: '0.9rem' }}>
                    Add private notes about this candidate. Only your team can see this.
                  </p>
                  <textarea
                    className="form-control shadow-none"
                    rows="5"
                    placeholder="E.g., Great communication skills, willing to relocate..."
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    style={{ borderRadius: '12px', border: '1px solid #cbd5e1', resize: 'none' }}
                  ></textarea>
                </div>
                <div className="modal-footer border-top-0 pt-0 pb-4 px-4">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setIsNotesModalOpen(false)}>Cancel</button>
                  <button
                    type="button"
                    className="btn btn-primary rounded-pill px-4"
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                  >
                    {savingNotes ? 'Saving...' : 'Save Notes'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Assign Task Modal */}
      {isAssignTaskModalOpen && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
            <div className="modal-content" style={{ borderRadius: '16px', border: 'none', overflow: 'hidden' }}>
              <div className="modal-header border-bottom-0 pb-0 pt-4 px-4">
                <h5 className="modal-title fw-bold" style={{ color: '#0f172a' }}>Assign Internship Task</h5>
                <button type="button" className="btn-close shadow-none" onClick={() => {setIsAssignTaskModalOpen(false); setTaskTitle(''); setTaskDescription(''); setTaskWorkMode(''); setAssignTaskError('');}}></button>
              </div>
              <div className="modal-body px-4 py-3">
                <p className="text-muted mb-4" style={{ fontSize: '0.9rem' }}>
                  Assign a final task to this candidate. Once they submit it, you can review it and mark the internship as completed.
                </p>
                <div className="mb-3">
                  <label className="form-label fw-bold" style={{ fontSize: '0.85rem' }}>Task Title <span className="text-danger">*</span></label>
                  <input type="text" className={`form-control shadow-none ${assignTaskError && assignTaskError.toLowerCase().includes('title') ? 'border border-danger bg-white' : 'border-0 bg-light'}`} placeholder="e.g. Build a landing page..." value={taskTitle} onChange={e => {setTaskTitle(e.target.value); setAssignTaskError('');}} style={{ borderRadius: '10px' }} />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold" style={{ fontSize: '0.85rem' }}>Task Description & Instructions <span className="text-danger">*</span></label>
                  <textarea
                    className={`form-control shadow-none ${assignTaskError && assignTaskError.toLowerCase().includes('description') ? 'border border-danger bg-white' : 'border-0 bg-light'}`}
                    rows="4"
                    placeholder="Provide clear instructions for the candidate..."
                    value={taskDescription}
                    onChange={(e) => {setTaskDescription(e.target.value); setAssignTaskError('');}}
                    style={{ borderRadius: '12px', resize: 'none' }}
                  ></textarea>
                </div>
                {mockInternship?.workType === 'hybrid' && (
                  <div className="mb-3">
                    <label className="form-label fw-bold" style={{ fontSize: '0.85rem' }}>Task Work Mode <span className="text-danger">*</span></label>
                    <select
                      className={`form-select shadow-none ${assignTaskError && assignTaskError.toLowerCase().includes('work mode') ? 'border border-danger bg-white' : 'border-0 bg-light'}`}
                      style={{ borderRadius: '10px' }}
                      value={taskWorkMode}
                      onChange={(e) => {setTaskWorkMode(e.target.value); setAssignTaskError('');}}
                    >
                      <option value="">Select Work Mode</option>
                      <option value="Remote">Remote</option>
                      <option value="Onsite">Onsite</option>
                    </select>
                  </div>
                )}
                {assignTaskError && (
                  <div className="alert alert-danger d-flex align-items-start py-2 px-3 mb-0" style={{ fontSize: '0.85rem' }}>
                    <i className="bi bi-exclamation-circle-fill me-2" style={{ marginTop: '2px' }}></i>
                    <div>{assignTaskError}</div>
                  </div>
                )}
              </div>
              <div className="modal-footer border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end">
                <button
                  type="button"
                  className="btn btn-primary rounded-pill px-4"
                  onClick={handleAssignTask}
                  disabled={assigningTask}
                >
                  {assigningTask ? 'Assigning...' : 'Assign Task'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Task Modal */}
      {isReviewTaskModalOpen && currentTaskDetails && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
            <div className="modal-content" style={{ borderRadius: '16px', border: 'none', overflow: 'hidden' }}>
              <div className="modal-header border-bottom-0 pb-0 pt-4 px-4">
                <h5 className="modal-title fw-bold" style={{ color: '#0f172a' }}>Review Task Submission</h5>
                <button type="button" className="btn-close shadow-none" onClick={() => {setIsReviewTaskModalOpen(false); setReviewTaskError(''); setCompanyFeedback('');}}></button>
              </div>
              <div className="modal-body px-4 py-3">
                <div className="mb-4">
                  <h6 className="fw-bold mb-1">{currentTaskDetails.title}</h6>
                  <p className="text-muted mb-2" style={{ fontSize: '0.9rem' }}>{currentTaskDetails.description}</p>
                  {currentTaskDetails.workMode && currentTaskDetails.workMode !== 'Not Specified' && (
                    <span className={`badge ${currentTaskDetails.workMode === 'Onsite' ? 'bg-primary' : 'bg-info'} bg-opacity-10 ${currentTaskDetails.workMode === 'Onsite' ? 'text-primary' : 'text-info'} border ${currentTaskDetails.workMode === 'Onsite' ? 'border-primary' : 'border-info'}-subtle px-2 py-1`}>
                      <i className={`bi ${currentTaskDetails.workMode === 'Onsite' ? 'bi-building' : 'bi-house-door'} me-1`}></i>
                      {currentTaskDetails.workMode} Work
                    </span>
                  )}
                </div>
                <hr />
                <div className="mb-3">
                  <label className="form-label fw-bold text-muted mb-1" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Submission Link</label>
                  <div>
                    {currentTaskDetails.submissionLink ? (
                      <a href={currentTaskDetails.submissionLink} target="_blank" rel="noreferrer" className="text-primary fw-medium text-decoration-none" style={{ wordBreak: 'break-all' }}>
                        <i className="bi bi-link-45deg me-1"></i>{currentTaskDetails.submissionLink}
                      </a>
                    ) : (
                      <span className="text-muted">No link provided</span>
                    )}
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold text-muted mb-1" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Uploaded File</label>
                  <div>
                    {currentTaskDetails.submissionFile ? (
                      <a href={`http://localhost:5001${currentTaskDetails.submissionFile}`} target="_blank" rel="noreferrer" className="text-primary fw-medium text-decoration-none d-inline-flex align-items-center gap-1">
                        <i className="bi bi-file-earmark-arrow-down-fill text-danger"></i> View Uploaded File
                      </a>
                    ) : (
                      <span className="text-muted">No file uploaded</span>
                    )}
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold text-muted mb-1" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Student Notes</label>
                  <div className="p-3 bg-light rounded-3 border" style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                    {currentTaskDetails.submissionNotes || <span className="text-muted fst-italic">No additional notes provided.</span>}
                  </div>
                </div>
                <hr />
                <div className="mb-3">
                  <label className="form-label fw-bold text-muted mb-1" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Feedback (Optional, required for changes) <span className="text-danger">*</span></label>
                  <textarea
                    className={`form-control shadow-none ${reviewTaskError ? 'border border-danger bg-white' : 'border-0 bg-light'}`}
                    rows="3"
                    placeholder="Provide feedback or request changes..."
                    value={companyFeedback}
                    onChange={(e) => {setCompanyFeedback(e.target.value); setReviewTaskError('');}}
                    maxLength={500}
                    style={{ borderRadius: '12px', resize: 'none' }}
                  ></textarea>
                  {reviewTaskError && (
                    <div className="alert alert-danger d-flex align-items-start py-2 px-3 mt-2 mb-0" style={{ fontSize: '0.85rem' }}>
                      <i className="bi bi-exclamation-circle-fill me-2" style={{ marginTop: '2px' }}></i>
                      <div>{reviewTaskError}</div>
                    </div>
                  )}
                  <div className="text-end mt-2">
                    <button
                      type="button"
                      className="btn btn-outline-warning rounded-pill px-4 btn-sm fw-bold"
                      onClick={handleRequestChanges}
                      disabled={requestingChanges}
                    >
                      {requestingChanges ? 'Requesting...' : 'Request Changes'}
                    </button>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end">
                <button
                  type="button"
                  className="btn btn-success rounded-pill px-4 d-flex align-items-center gap-2"
                  onClick={handleCompleteTask}
                  disabled={completingTask}
                >
                  {completingTask ? (
                    'Completing...'
                  ) : (
                    <><i className="bi bi-check-circle"></i> Mark as Completed</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Share Joining Details Modal */}
      {isShareJoiningModalOpen && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="modal-header border-bottom-0 pb-0 pt-4 px-4 position-relative">
                <h5 className="modal-title fw-bold" style={{ color: '#0f172a' }}>Share Joining Details</h5>
                <button type="button" className="btn-close position-absolute top-0 end-0 mt-3 me-3" onClick={() => setIsShareJoiningModalOpen(false)}></button>
              </div>
              <div className="modal-body px-4 pt-3">
                <div className="mb-3">
                  <label className="form-label fw-bold text-muted mb-1" style={{ fontSize: '0.85rem' }}>Joining Date <span className="text-danger">*</span></label>
                  <input type="date" className={`form-control shadow-none ${shareJoiningError && shareJoiningError.toLowerCase().includes('joining date') ? 'border border-danger bg-white' : 'border-0 bg-light'}`} value={joiningDate} onChange={(e) => {setJoiningDate(e.target.value); setShareJoiningError('');}} style={{ borderRadius: '10px' }} />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold text-muted mb-1" style={{ fontSize: '0.85rem' }}>Reporting Time <span className="text-danger">*</span></label>
                  <input type="time" className={`form-control shadow-none ${shareJoiningError && shareJoiningError.toLowerCase().includes('reporting time') ? 'border border-danger bg-white' : 'border-0 bg-light'}`} value={reportingTime} onChange={(e) => {setReportingTime(e.target.value); setShareJoiningError('');}} style={{ borderRadius: '10px' }} />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold text-muted mb-1" style={{ fontSize: '0.85rem' }}>Office Address <span className="text-danger">*</span></label>
                  <textarea className={`form-control shadow-none ${shareJoiningError && shareJoiningError.toLowerCase().includes('office address') ? 'border border-danger bg-white' : 'border-0 bg-light'}`} rows="2" value={officeAddress} onChange={(e) => {setOfficeAddress(e.target.value); setShareJoiningError('');}} style={{ borderRadius: '10px', resize: 'none' }}></textarea>
                </div>
                <div className="row">
                  <div className="col-6 mb-3">
                    <label className="form-label fw-bold text-muted mb-1" style={{ fontSize: '0.85rem' }}>Contact Person (HR) <span className="text-danger">*</span></label>
                    <input type="text" className={`form-control shadow-none ${shareJoiningError && shareJoiningError.toLowerCase().includes('contact person') ? 'border border-danger bg-white' : 'border-0 bg-light'}`} value={companyContactName} onChange={(e) => {setCompanyContactName(e.target.value); setShareJoiningError('');}} style={{ borderRadius: '10px' }} />
                  </div>
                  <div className="col-6 mb-3">
                    <label className="form-label fw-bold text-muted mb-1" style={{ fontSize: '0.85rem' }}>Company Contact Number <span className="text-danger">*</span></label>
                    <input 
                      type="tel" 
                      className={`form-control shadow-none ${shareJoiningError && shareJoiningError.toLowerCase().includes('number') ? 'border border-danger bg-white' : 'border-0 bg-light'}`} 
                      value={companyMobileNo} 
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setCompanyMobileNo(val); 
                        setShareJoiningError('');
                      }} 
                      style={{ borderRadius: '10px' }} 
                    />
                  </div>
                </div>
                {shareJoiningError && (
                  <div className="alert alert-danger d-flex align-items-start py-2 px-3 mb-0" style={{ fontSize: '0.85rem' }}>
                    <i className="bi bi-exclamation-circle-fill me-2" style={{ marginTop: '2px' }}></i>
                    <div>{shareJoiningError}</div>
                  </div>
                )}
              </div>
              <div className="modal-footer border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end">
                <button type="button" className="btn btn-primary rounded-pill px-4 d-flex align-items-center gap-2" onClick={handleShareJoiningDetails} disabled={sharingJoining}>
                  {sharingJoining ? 'Sharing...' : <><i className="bi bi-send-fill"></i> Share Details</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Student Modal */}
      {isReviewStudentModalOpen && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="modal-header border-bottom-0 pb-0 pt-4 px-4 position-relative">
                <h5 className="modal-title fw-bold" style={{ color: '#0f172a' }}>Review Student Performance</h5>
                <button type="button" className="btn-close position-absolute top-0 end-0 mt-3 me-3" onClick={() => setIsReviewStudentModalOpen(false)}></button>
              </div>
              <div className="modal-body px-4 pt-3">
                <div className="mb-4 text-center">
                  <label className="form-label fw-bold text-muted mb-2 d-block" style={{ fontSize: '0.85rem' }}>Rating</label>
                  <div className="d-flex justify-content-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <i
                        key={star}
                        className={`bi bi-star-fill fs-3 ${star <= studentRating ? 'text-warning' : 'text-secondary'}`}
                        style={{ cursor: 'pointer', transition: 'color 0.2s' }}
                        onClick={() => {setStudentRating(star); setReviewStudentError('');}}
                      ></i>
                    ))}
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold text-muted mb-1" style={{ fontSize: '0.85rem' }}>Feedback / Review <span className="text-danger">*</span></label>
                  <textarea
                    className={`form-control shadow-none ${reviewStudentError ? 'border border-danger bg-white' : 'border-0 bg-light'}`}
                    rows="4"
                    placeholder="How did the student perform during this internship?..."
                    value={studentFeedback}
                    onChange={(e) => {setStudentFeedback(e.target.value); setReviewStudentError('');}}
                    maxLength={500}
                    style={{ borderRadius: '12px', resize: 'none' }}
                  ></textarea>
                </div>
                {reviewStudentError && (
                  <div className="alert alert-danger d-flex align-items-start py-2 px-3 mb-0" style={{ fontSize: '0.85rem' }}>
                    <i className="bi bi-exclamation-circle-fill me-2" style={{ marginTop: '2px' }}></i>
                    <div>{reviewStudentError}</div>
                  </div>
                )}
              </div>
              <div className="modal-footer border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end">
                <button type="button" className="btn btn-primary rounded-pill px-4 d-flex align-items-center gap-2" onClick={handleSubmitStudentReview} disabled={submittingReview}>
                  {submittingReview ? 'Submitting...' : <><i className="bi bi-star-fill"></i> Submit Review</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Pay Stipend Modal */}
      {isPayStipendModalOpen && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="modal-header border-bottom-0 pb-0 pt-4 px-4 position-relative">
                <h5 className="modal-title fw-bold" style={{ color: '#0f172a' }}>Pay Internship Stipend</h5>
                <button type="button" className="btn-close shadow-none position-absolute top-0 end-0 mt-3 me-3" onClick={() => setIsPayStipendModalOpen(false)}></button>
              </div>
              <div className="modal-body px-4 pt-3">
                <div className="alert alert-success d-flex align-items-center mb-4 rounded-3 border-0" style={{ backgroundColor: '#f0fdf4', color: '#166534' }}>
                  <i className="bi bi-info-circle-fill me-3 fs-4 text-success"></i>
                  <div>
                    This action simulates the payment of the stipend to the student. In a real environment, this would redirect to a payment gateway.
                  </div>
                </div>
                <div className="mb-4 text-center">
                  <div className="ca-avatar-ring mx-auto mb-3" style={{ width: '80px', height: '80px', background: '#e0e7ff', color: '#4338ca', fontSize: '2rem' }}>
                    <i className="bi bi-cash-stack"></i>
                  </div>
                  <h6 className="fw-bold text-dark mb-1">Process Payment</h6>
                  <p className="text-muted small">Please confirm the amount to be paid.</p>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold text-muted mb-2" style={{ fontSize: '0.85rem' }}>Stipend Amount (₹) <span className="text-danger">*</span></label>
                  <div className={`input-group ${payStipendError ? 'border border-danger' : 'border border-secondary-subtle'}`} style={{ borderRadius: '12px', overflow: 'hidden' }}>
                    <span className={`input-group-text border-0 ${payStipendError ? 'bg-white text-danger' : 'bg-light'}`}><i className="bi bi-currency-rupee"></i></span>
                    <input
                      type="number"
                      className={`form-control shadow-none border-0 py-2 fw-bold ${payStipendError ? 'bg-white' : 'bg-light'}`}
                      value={stipendAmount}
                      onChange={(e) => {setStipendAmount(e.target.value); setPayStipendError('');}}
                      onKeyDown={(e) => {
                        if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      style={{ fontSize: '1.1rem' }}
                      placeholder="e.g. 10000"
                    />
                  </div>
                </div>
                {payStipendError && (
                  <div className="alert alert-danger d-flex align-items-start py-2 px-3 mb-0" style={{ fontSize: '0.85rem' }}>
                    <i className="bi bi-exclamation-circle-fill me-2" style={{ marginTop: '2px' }}></i>
                    <div>{payStipendError}</div>
                  </div>
                )}
              </div>
              <div className="modal-footer border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end">
                <button type="button" className="btn btn-light rounded-pill px-4 me-2" onClick={() => setIsPayStipendModalOpen(false)}>Cancel</button>
                <button type="button" className="btn btn-success rounded-pill px-4 d-flex align-items-center gap-2" onClick={handlePayStipend} disabled={payingStipend}>
                  {payingStipend ? 'Processing...' : <><i className="bi bi-shield-check"></i> Confirm Payment</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
    <Footer />
    </>
  );
};

export default CompanyApplicants;
