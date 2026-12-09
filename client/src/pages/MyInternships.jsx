import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getCompanyInternshipsAPI, updateInternshipStatusAPI, deleteInternshipAPI, extendInternshipDeadlineAPI } from '../services/api';
import Footer from '../components/Footer';
import '../styles/MyInternships.css';

const MyInternships = () => {
  const navigate = useNavigate();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [sortFilter, setSortFilter] = useState('All');

  // Publish Modal State
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [selectedDraft, setSelectedDraft] = useState(null);
  const [publishDeadline, setPublishDeadline] = useState('');
  const [publishError, setPublishError] = useState('');

  const fetchInternships = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await getCompanyInternshipsAPI(token);
      if (res.success) {
        setInternships(res.data);
      }
    } catch (err) {
      toast.error('Failed to fetch internships');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInternships();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await updateInternshipStatusAPI(id, newStatus, token);
      if (res.success) {
        toast.success(`Internship marked as ${newStatus}`);
        fetchInternships();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this internship?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await deleteInternshipAPI(id, token);
      if (res.success) {
        toast.success('Internship deleted successfully');
        setInternships(internships.filter(i => i.id !== id && i._id !== id));
      }
    } catch (err) {
      toast.error('Failed to delete internship');
    }
  };

  const handleExtendDeadline = async (id) => {
    if (!window.confirm('Extend the deadline by 30 days?')) return;
    try {
      const token = localStorage.getItem('token');
      // Calculate new deadline (30 days from now)
      const newDeadline = new Date();
      newDeadline.setDate(newDeadline.getDate() + 30);
      
      const res = await extendInternshipDeadlineAPI(id, newDeadline.toISOString(), token);
      if (res.success) {
        toast.success('Deadline extended and internship reposted successfully');
        fetchInternships();
      }
    } catch (err) {
      toast.error('Failed to extend deadline');
    }
  };

  const handleOpenPublishModal = (internship) => {
    setSelectedDraft(internship);
    
    if (internship.applicationDeadline) {
      const date = new Date(internship.applicationDeadline);
      const formatted = date.toISOString().split('T')[0];
      setPublishDeadline(formatted);
      validateDeadline(formatted);
    } else {
      setPublishDeadline('');
      setPublishError('Please select a deadline.');
    }
    
    setShowPublishModal(true);
  };

  const validateDeadline = (dateString) => {
    if (!dateString) {
      setPublishError('Please select a deadline.');
      return false;
    }
    const selectedDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day for accurate comparison
    
    if (selectedDate < today) {
      setPublishError('The selected application deadline has passed. Please update the deadline before publishing this internship.');
      return false;
    }
    
    setPublishError('');
    return true;
  };

  const handlePublishDraft = async () => {
    if (!validateDeadline(publishDeadline)) return;

    try {
      const token = localStorage.getItem('token');
      const res = await updateInternshipStatusAPI(selectedDraft.id || selectedDraft._id, 'Posted', token, publishDeadline);
      if (res.success) {
        toast.success('Internship published successfully!');
        setShowPublishModal(false);
        fetchInternships();
      }
    } catch (err) {
      toast.error('Failed to publish internship');
    }
  };

  // Reopen Modal State
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [selectedReopen, setSelectedReopen] = useState(null);
  const [reopenOpenings, setReopenOpenings] = useState('');
  const [reopenDeadline, setReopenDeadline] = useState('');
  const [reopenError, setReopenError] = useState('');

  const handleOpenReopenModal = (internship) => {
    setSelectedReopen(internship);
    setReopenOpenings('');
    setReopenError('');
    
    if (internship.applicationDeadline) {
      const date = new Date(internship.applicationDeadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) {
        setReopenDeadline(''); // Require new date if expired
      } else {
        const formatted = date.toISOString().split('T')[0];
        setReopenDeadline(formatted);
      }
    } else {
      setReopenDeadline('');
    }
    
    setShowReopenModal(true);
  };

  const handleReopenInternship = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    setReopenError('');

    if (reopenOpenings === '') {
      setReopenError('Additional openings are required.');
      return;
    }

    if (parseInt(reopenOpenings) < 0) {
      setReopenError('Additional openings cannot be negative.');
      return;
    }

    let finalDeadline = reopenDeadline;
    
    if (!reopenDeadline) {
      finalDeadline = null;
    } else {
      if (new Date(reopenDeadline) < today) {
        setReopenError('Deadline must be a future date.');
        return;
      }
    }

    try {
      const token = localStorage.getItem('token');
      const internshipId = selectedReopen.id || selectedReopen._id;
      const currentOpenings = selectedReopen.openings || 1;
      const totalOpenings = currentOpenings + parseInt(reopenOpenings || 0);
      
      const res = await updateInternshipStatusAPI(internshipId, 'Posted', token, finalDeadline, totalOpenings);
      if (res.success) {
        toast.success('Internship reopened successfully!');
        setShowReopenModal(false);
        fetchInternships();
      }
    } catch (err) {
      toast.error('Failed to reopen internship');
    }
  };

  // Summary counts
  const total = internships.length;
  const postedCount = internships.filter(i => i.status === 'Posted').length;
  const draftCount = internships.filter(i => i.status === 'Draft').length;
  const closedCount = internships.filter(i => i.status === 'Closed').length;
  const expiredCount = internships.filter(i => i.status === 'Expired').length;

   // Extract unique categories from actual internships
  const uniqueCategories = Array.from(new Set(internships.map(i => i.category))).filter(Boolean).sort();

  // Filter logic
  let filteredInternships = internships.filter(internship => {
    const matchesSearch = internship.title.toLowerCase().includes(searchTerm.trim().toLowerCase());
    const matchesStatus = statusFilter === 'All' || internship.status === statusFilter;
    const matchesCategory = categoryFilter === 'All Categories' || internship.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Sort logic
  filteredInternships.sort((a, b) => {
    if (sortFilter === 'Newest First') {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    } else if (sortFilter === 'Oldest First') {
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    } else if (sortFilter === 'Applicants High') {
      return (b.applicants || 0) - (a.applicants || 0);
    }
    return 0;
  });

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'Posted': return 'status-posted';
      case 'Draft': return 'status-draft';
      case 'Closed': return 'status-closed';
      case 'Expired': return 'status-expired';
      case 'Full': return 'status-closed'; // reuse closed styling for Full
      default: return 'status-draft';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Posted': return 'bi-check-circle-fill';
      case 'Draft': return 'bi-pencil-fill';
      case 'Closed': return 'bi-lock-fill';
      case 'Expired': return 'bi-clock-fill';
      case 'Full': return 'bi-people-fill';
      default: return 'bi-circle-fill';
    }
  };

  const renderActionButtons = (internship) => {
    const { status, id, _id } = internship;
    const internshipId = id || _id;

    // Define common buttons that will be enabled/disabled based on status
    let canView = true;
    let viewTooltip = "";
    let canViewApplicants = true;
    let applicantsTooltip = "";
    let canEdit = true;
    let editTooltip = "";
    let dropdownItems = null;

    if (status === 'Draft') {
      canView = false;
      viewTooltip = "Drafts cannot be viewed publicly.";
      canViewApplicants = false;
      applicantsTooltip = "Drafts do not have applicants.";
      dropdownItems = (
        <>
          <li><button onClick={() => handleOpenPublishModal(internship)} className="dropdown-item custom-dropdown-item text-success"><i className="bi bi-check-circle me-2"></i> Post Now</button></li>
          <li><hr className="dropdown-divider" /></li>
          <li><button onClick={() => handleDelete(internshipId)} className="dropdown-item custom-dropdown-item text-danger"><i className="bi bi-trash me-2"></i> Delete</button></li>
        </>
      );
    } else if (status === 'Posted') {
      dropdownItems = (
        <>
          <li><button onClick={() => handleUpdateStatus(internshipId, 'Full')} className="dropdown-item custom-dropdown-item"><i className="bi bi-people-fill me-2"></i> Mark as Full</button></li>
          <li><button onClick={() => handleUpdateStatus(internshipId, 'Closed')} className="dropdown-item custom-dropdown-item"><i className="bi bi-x-circle me-2"></i> Close Internship</button></li>
          <li><hr className="dropdown-divider" /></li>
          <li><button onClick={() => handleDelete(internshipId)} className="dropdown-item custom-dropdown-item text-danger"><i className="bi bi-trash me-2"></i> Delete</button></li>
        </>
      );
    } else if (status === 'Full') {
      dropdownItems = (
        <>
          <li><button onClick={() => handleUpdateStatus(internshipId, 'Closed')} className="dropdown-item custom-dropdown-item"><i className="bi bi-x-circle me-2"></i> Close Internship</button></li>
          <li><button onClick={() => handleOpenReopenModal(internship)} className="dropdown-item custom-dropdown-item text-success"><i className="bi bi-arrow-counterclockwise me-2"></i> Reopen (Accept More)</button></li>
          <li><hr className="dropdown-divider" /></li>
          <li><button onClick={() => handleDelete(internshipId)} className="dropdown-item custom-dropdown-item text-danger"><i className="bi bi-trash me-2"></i> Delete</button></li>
        </>
      );
    } else if (status === 'Closed') {
      canEdit = false;
      editTooltip = "Closed internships cannot be edited.";
      dropdownItems = (
        <>
          <li><button onClick={() => handleUpdateStatus(internshipId, 'Posted')} className="dropdown-item custom-dropdown-item text-success"><i className="bi bi-arrow-counterclockwise me-2"></i> Reopen</button></li>
          <li><hr className="dropdown-divider" /></li>
          <li><button onClick={() => handleDelete(internshipId)} className="dropdown-item custom-dropdown-item text-danger"><i className="bi bi-trash me-2"></i> Delete</button></li>
        </>
      );
    } else if (status === 'Expired') {
      canEdit = false;
      editTooltip = "Expired internships cannot be edited.";
      dropdownItems = (
        <>
          <li><button onClick={() => handleExtendDeadline(internshipId)} className="dropdown-item custom-dropdown-item text-success"><i className="bi bi-calendar-plus me-2"></i> Extend Deadline</button></li>
          <li><button onClick={() => handleExtendDeadline(internshipId)} className="dropdown-item custom-dropdown-item text-success"><i className="bi bi-arrow-repeat me-2"></i> Repost</button></li>
          <li><hr className="dropdown-divider" /></li>
          <li><button onClick={() => handleDelete(internshipId)} className="dropdown-item custom-dropdown-item text-danger"><i className="bi bi-trash me-2"></i> Delete</button></li>
        </>
      );
    }

    return (
      <>
        <button 
          className="action-btn action-btn-primary" 
          disabled={!canView} 
          title={viewTooltip}
          style={!canView ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
          onClick={() => {
            if (canView) {
              navigate(`/company/view-internship/${internship.id || internship._id}`);
            }
          }}
        >
          <i className="bi bi-eye"></i> View
        </button>
        <button 
          className="action-btn action-btn-applicants" 
          disabled={!canViewApplicants} 
          title={applicantsTooltip}
          style={!canViewApplicants ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
          onClick={() => {
            if (canViewApplicants) {
              navigate(`/company/applicants/${internshipId}`);
            }
          }}
        >
          <i className="bi bi-people"></i> Applicants
        </button>
        <button 
          className="action-btn action-btn-edit" 
          disabled={!canEdit} 
          title={editTooltip}
          style={!canEdit ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
          onClick={() => {
            if (canEdit) {
              navigate(`/company/update-internship/${internship.id || internship._id}`);
            }
          }}
        >
          <i className="bi bi-pencil"></i> Edit
        </button>
        <div className="dropdown">
          <button className="action-btn action-btn-more action-btn-icon" data-bs-toggle="dropdown"><i className="bi bi-three-dots-vertical m-0"></i></button>
          <ul className="dropdown-menu custom-dropdown-menu dropdown-menu-end">
            {dropdownItems}
          </ul>
        </div>
      </>
    );
  };

  if (loading) {
    return (
      <div className="d-flex flex-column min-vh-100 bg-light">
        <div className="container-fluid py-4 flex-grow-1 d-flex justify-content-center align-items-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="my-internships-container">
      <div className="container pt-4 pt-lg-5">
        
        {/* Header Section */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5">
          <div>
            <h1 className="fw-bold mb-1 display-6 text-dark">My Internships</h1>
            <p className="text-secondary mb-0">Manage your postings and track applicants.</p>
          </div>
          <div className="mt-3 mt-md-0">
            <Link to="/company/post-internship" className="btn btn-primary px-4 py-2 rounded-pill shadow-sm fw-semibold" style={{ backgroundColor: '#2563eb', border: 'none' }}>
              <i className="bi bi-plus-lg me-2"></i> Post New Internship
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="row g-3 mb-5 row-cols-2 row-cols-md-3 row-cols-xl-5">
          {/* Card 1: Total */}
          <div className="col">
            <div className="summary-card">
              <div className="summary-card-icon text-primary bg-primary bg-opacity-10 d-flex align-items-center justify-content-center mb-3" style={{ width: '52px', height: '52px', borderRadius: '14px' }}>
                <i className="bi bi-folder-fill" style={{ fontSize: '24px' }}></i>
              </div>
              <div className="fw-bold text-dark m-0 lh-1 mb-2" style={{ fontSize: '2.2rem', letterSpacing: '-1px' }}>{total}</div>
              <h6 className="text-dark fw-semibold m-0" style={{ fontSize: '0.95rem' }}>Total Internships</h6>
              <p className="text-muted mt-1 mb-0" style={{ fontSize: '0.8rem' }}>All internships created</p>
            </div>
          </div>
          
          {/* Card 2: Active */}
          <div className="col">
            <div className="summary-card">
              <div className="summary-card-icon text-success bg-success bg-opacity-10 d-flex align-items-center justify-content-center mb-3" style={{ width: '52px', height: '52px', borderRadius: '14px' }}>
                <i className="bi bi-check-circle-fill" style={{ fontSize: '24px' }}></i>
              </div>
              <div className="fw-bold text-dark m-0 lh-1 mb-2" style={{ fontSize: '2.2rem', letterSpacing: '-1px' }}>{postedCount}</div>
              <h6 className="text-dark fw-semibold m-0" style={{ fontSize: '0.95rem' }}>Active</h6>
              <p className="text-muted mt-1 mb-0" style={{ fontSize: '0.8rem' }}>Accepting applications</p>
            </div>
          </div>
          
          {/* Card 3: Drafts */}
          <div className="col">
            <div className="summary-card">
              <div className="summary-card-icon text-secondary bg-secondary bg-opacity-10 d-flex align-items-center justify-content-center mb-3" style={{ width: '52px', height: '52px', borderRadius: '14px' }}>
                <i className="bi bi-pencil-fill" style={{ fontSize: '24px' }}></i>
              </div>
              <div className="fw-bold text-dark m-0 lh-1 mb-2" style={{ fontSize: '2.2rem', letterSpacing: '-1px' }}>{draftCount}</div>
              <h6 className="text-dark fw-semibold m-0" style={{ fontSize: '0.95rem' }}>Drafts</h6>
              <p className="text-muted mt-1 mb-0" style={{ fontSize: '0.8rem' }}>Not published</p>
            </div>
          </div>

          {/* Card 4: Closed */}
          <div className="col">
            <div className="summary-card">
              <div className="summary-card-icon text-warning bg-warning bg-opacity-10 d-flex align-items-center justify-content-center mb-3" style={{ width: '52px', height: '52px', borderRadius: '14px' }}>
                <i className="bi bi-lock-fill" style={{ fontSize: '24px' }}></i>
              </div>
              <div className="fw-bold text-dark m-0 lh-1 mb-2" style={{ fontSize: '2.2rem', letterSpacing: '-1px' }}>{closedCount}</div>
              <h6 className="text-dark fw-semibold m-0" style={{ fontSize: '0.95rem' }}>Closed</h6>
              <p className="text-muted mt-1 mb-0" style={{ fontSize: '0.8rem' }}>Hiring completed</p>
            </div>
          </div>

          {/* Card 5: Expired */}
          <div className="col">
            <div className="summary-card">
              <div className="summary-card-icon text-danger bg-danger bg-opacity-10 d-flex align-items-center justify-content-center mb-3" style={{ width: '52px', height: '52px', borderRadius: '14px' }}>
                <i className="bi bi-alarm-fill" style={{ fontSize: '24px' }}></i>
              </div>
              <div className="fw-bold text-dark m-0 lh-1 mb-2" style={{ fontSize: '2.2rem', letterSpacing: '-1px' }}>{expiredCount}</div>
              <h6 className="text-dark fw-semibold m-0" style={{ fontSize: '0.95rem' }}>Expired</h6>
              <p className="text-muted mt-1 mb-0" style={{ fontSize: '0.8rem' }}>Deadline passed</p>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar d-flex flex-column flex-lg-row gap-3 mb-4 w-100">
          <div className="position-relative flex-grow-1">
            <i className="bi bi-search position-absolute text-muted" style={{ left: '1.25rem', top: '50%', transform: 'translateY(-50%)' }}></i>
            <input 
              type="text" 
              className="filter-input w-100 ps-5" 
              placeholder="Search by title..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select className="filter-select flex-shrink-0" style={{ minWidth: '160px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">Status: All</option>
            <option value="Posted">Posted</option>
            <option value="Draft">Draft</option>
            <option value="Closed">Closed</option>
            <option value="Expired">Expired</option>
          </select>
          <select className="filter-select flex-shrink-0" style={{ minWidth: '180px' }} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="All Categories">Category: All</option>
            {uniqueCategories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))} 
          </select>
          <select className="filter-select flex-shrink-0" style={{ minWidth: '170px' }} value={sortFilter} onChange={(e) => setSortFilter(e.target.value)}>
            <option value="All">Sort: All</option>
            <option value="Newest First">Sort: Newest</option>
            <option value="Oldest First">Sort: Oldest</option>
            <option value="Applicants High">Applicants: High</option>
          </select>
        </div>

        {/* Table Layout */}
        {filteredInternships.length > 0 ? (
          <>
            <div className="table-responsive-xl bg-white rounded-4 shadow-sm border border-light mb-4" style={{ paddingBottom: '120px' }}>
              <table className="table table-hover align-middle custom-table mb-0">
                <thead className="table-light">
                  <tr>
                    <th scope="col" className="py-4 text-uppercase text-muted fw-bold text-center" style={{fontSize: '0.75rem', letterSpacing: '0.05em', width: '5%'}}>No.</th>
                    <th scope="col" className="py-4 text-uppercase text-muted fw-bold" style={{fontSize: '0.75rem', letterSpacing: '0.05em', width: '25%', minWidth: '200px'}}>Role</th>
                    <th scope="col" className="py-4 text-uppercase text-muted fw-bold" style={{fontSize: '0.75rem', letterSpacing: '0.05em', width: '12%'}}>Status</th>
                    <th scope="col" className="py-4 text-uppercase text-muted fw-bold" style={{fontSize: '0.75rem', letterSpacing: '0.05em', whiteSpace: 'nowrap', width: '12%'}}>Posted</th>
                    <th scope="col" className="py-4 text-uppercase text-muted fw-bold" style={{fontSize: '0.75rem', letterSpacing: '0.05em', whiteSpace: 'nowrap', width: '12%'}}>Deadline</th>
                    <th scope="col" className="py-4 text-uppercase text-muted fw-bold text-start" style={{fontSize: '0.75rem', letterSpacing: '0.05em', width: '10%'}}>Applications</th>
                    <th scope="col" className="py-4 text-uppercase text-muted fw-bold text-center" style={{fontSize: '0.75rem', letterSpacing: '0.05em', whiteSpace: 'nowrap', width: '24%', minWidth: '320px'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInternships.map((internship, index) => (
                    <tr key={internship.id} className="internship-row">
                      <td className="py-3 text-muted fw-medium text-center" style={{fontSize: '0.9rem'}}>
                        {index + 1}
                      </td>
                      <td className="py-3">
                        <div className="d-flex flex-column">
                          <span className="fw-bold text-dark fs-6 mb-1">{internship.title}</span>
                          <span className="text-muted" style={{fontSize: '0.85rem'}}>
                            {internship.category}
                          </span>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className={`status-badge ${getStatusBadgeClass(internship.status)}`}>
                          <i className={`bi ${getStatusIcon(internship.status)}`}></i> {internship.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="fw-medium" style={{fontSize: '0.9rem', color: '#475569'}}>
                          {internship.status !== 'Draft' && internship.createdAt
                            ? new Date(internship.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) 
                            : '-'}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="fw-medium" style={{fontSize: '0.9rem', color: '#475569'}}>
                          {internship.applicationDeadline ? new Date(internship.applicationDeadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                        </span>
                      </td>
                      <td className="py-3 text-center">
                        {internship.status === 'Draft' ? (
                          <span className="text-muted">-</span>
                        ) : (
                          <span className="fw-bold text-dark" style={{fontSize: '1.05rem'}}>{internship.applicants || 0}</span>
                        )}
                      </td>
                      <td className="py-3 text-center">
                        <div className="d-flex gap-3 justify-content-center align-items-center">
                          {renderActionButtons(internship)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div> 
          </>
        ) : (
          /* Empty State */
          <div className="empty-state">
            <div className="mb-4">
              <i className="bi bi-search" style={{ fontSize: '4rem', color: '#cbd5e1' }}></i>
            </div>
            <h3 className="fw-bold text-dark mb-2">No internships found</h3>
            <p className="text-muted mb-4" style={{ fontSize: '1.1rem' }}>Start hiring students today or adjust your filters.</p>
            <Link to="/company/post-internship" className="btn btn-primary px-4 py-2 rounded-pill shadow-sm fw-semibold" style={{ backgroundColor: '#2563eb', border: 'none' }}>
              <i className="bi bi-plus-lg me-2"></i> Post Internship
            </Link>
          </div>
        )}

      </div>
    </div>

    {/* Publish Modal */}
    {showPublishModal && selectedDraft && (
      <>
        <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
        <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-0 pb-0 pt-4 px-4">
                <h5 className="modal-title fw-bold text-dark fs-4">Post Internship</h5>
                <button type="button" className="btn-close shadow-none" onClick={() => setShowPublishModal(false)}></button>
              </div>
              <div className="modal-body px-4 pt-3 pb-4">
                <p className="text-secondary mb-4" style={{ fontSize: '0.95rem' }}>
                  You are about to post <strong>{selectedDraft.title}</strong>. Please review or update the application deadline before posting.
                </p>
                
                <div className="mb-4">
                  <label className="form-label fw-semibold text-dark mb-2">Application Deadline <span className="text-danger">*</span></label>
                  <input 
                    type="date" 
                    className={`form-control form-control-lg bg-light px-4 rounded-3 ${publishError ? 'is-invalid' : 'border-0'}`}
                    value={publishDeadline}
                    onChange={(e) => {
                      setPublishDeadline(e.target.value);
                      validateDeadline(e.target.value);
                    }}
                    style={{ fontSize: '0.95rem', backgroundImage: publishError ? 'none' : undefined }}
                  />
                </div>
                {publishError && (
                  <div className="alert alert-danger d-flex align-items-start py-2 px-3 mb-0" style={{ fontSize: '0.85rem' }}>
                    <i className="bi bi-exclamation-circle-fill me-2" style={{ marginTop: '2px' }}></i>
                    <div>{publishError}</div>
                  </div>
                )}
              </div>
              <div className="modal-footer border-0 px-4 pb-4 pt-0">
                <button type="button" className="btn btn-light px-4 py-2 rounded-pill fw-semibold text-secondary" onClick={() => setShowPublishModal(false)}>Cancel</button>
                <button 
                  type="button" 
                  className="btn btn-primary px-4 py-2 rounded-pill fw-semibold d-flex align-items-center gap-2" 
                  onClick={handlePublishDraft}
                  disabled={!!publishError}
                  style={{ backgroundColor: '#2563eb', border: 'none' }}
                >
                  <i className="bi bi-send-fill" style={{ fontSize: '0.9rem' }}></i> Post Internship
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    )}

    {/* Reopen Modal */}
    {showReopenModal && selectedReopen && (
      <>
        <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
        <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-0 pb-0 pt-4 px-4">
                <h5 className="modal-title fw-bold text-dark fs-4">Reopen Internship</h5>
                <button type="button" className="btn-close shadow-none" onClick={() => setShowReopenModal(false)}></button>
              </div>
              <div className="modal-body px-4 pt-3 pb-4">
                <p className="text-secondary mb-4" style={{ fontSize: '0.95rem' }}>
                  You are about to reopen <strong>{selectedReopen.title}</strong> to accept more applications. Please update the openings count and deadline.
                </p>
                
                <div className="mb-3">
                  <label className="form-label fw-semibold text-dark mb-2">Additional Openings <span className="text-danger">*</span></label>
                  <input 
                    type="number" 
                    min="0"
                    className={`form-control form-control-lg bg-light px-4 rounded-3 ${reopenError && reopenError.toLowerCase().includes('opening') ? 'is-invalid' : 'border-0'}`}
                    value={reopenOpenings}
                    onChange={(e) => {
                      setReopenOpenings(e.target.value);
                      setReopenError('');
                    }}
                    onKeyDown={(e) => {
                      if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    style={{ fontSize: '0.95rem', backgroundImage: reopenError && reopenError.toLowerCase().includes('opening') ? 'none' : undefined }}
                    placeholder="e.g., 2"
                  />
                  <small className="text-muted d-block mt-1">
                    Enter the number of <strong>new</strong> candidates you want to hire. (Enter 0 if you only want to extend the deadline).
                  </small>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold text-dark mb-2">New Deadline (Optional)</label>
                  <input 
                    type="date" 
                    className={`form-control form-control-lg bg-light px-4 rounded-3 ${reopenError && reopenError.toLowerCase().includes('deadline') ? 'is-invalid' : 'border-0'}`}
                    value={reopenDeadline}
                    onChange={(e) => {
                      setReopenDeadline(e.target.value);
                      setReopenError('');
                    }}
                    style={{ fontSize: '0.95rem', backgroundImage: reopenError && reopenError.toLowerCase().includes('deadline') ? 'none' : undefined }}
                  />
                </div>
                {reopenError && (
                  <div className="alert alert-danger d-flex align-items-start py-2 px-3 mb-0" style={{ fontSize: '0.85rem' }}>
                    <i className="bi bi-exclamation-circle-fill me-2" style={{ marginTop: '2px' }}></i>
                    <div>{reopenError}</div>
                  </div>
                )}
              </div>
              <div className="modal-footer border-0 px-4 pb-4 pt-0">
                <button type="button" className="btn btn-light px-4 py-2 rounded-pill fw-semibold text-secondary" onClick={() => setShowReopenModal(false)}>Cancel</button>
                <button 
                  type="button" 
                  className="btn btn-primary px-4 py-2 rounded-pill fw-semibold d-flex align-items-center gap-2" 
                  onClick={handleReopenInternship}
                  style={{ backgroundColor: '#2563eb', border: 'none' }}
                >
                  <i className="bi bi-arrow-counterclockwise" style={{ fontSize: '0.9rem' }}></i> Confirm & Reopen
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    )}

    <Footer />
    </>
  );
};

export default MyInternships;
