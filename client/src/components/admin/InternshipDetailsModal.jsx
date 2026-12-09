import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getInternshipByIdAPI } from '../../services/api';

const InternshipDetailsModal = ({ show, onHide, internshipId }) => {
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!show || !internshipId) return;

    const fetchInternshipDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await getInternshipByIdAPI(internshipId, token);
        if (res.success) {
          setInternship(res.data);
        } else {
          setError("Failed to fetch internship details.");
        }
      } catch (err) {
        setError("Failed to load internship.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchInternshipDetails();
  }, [show, internshipId]);

  if (!show) return null;

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const parseText = (text) => {
    if (!text) return [];
    return text.split('\n').filter(line => line.trim().length > 0);
  };
  
  const getStatusConfig = (statusStr) => {
    const s = (statusStr || '').toLowerCase();
    if (s === 'posted' || s === 'active') return { bg: 'bg-success bg-opacity-10', text: 'text-success', border: 'border-success border-opacity-25' };
    if (s === 'closed' || s === 'expired') return { bg: 'bg-danger bg-opacity-10', text: 'text-danger', border: 'border-danger border-opacity-25' };
    return { bg: 'bg-secondary bg-opacity-10', text: 'text-secondary', border: 'border-secondary border-opacity-25' };
  };

  return (
    <>
      <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>
      <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1050 }} role="dialog">
        <div className="modal-dialog modal-dialog-scrollable modal-lg modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden" style={{ maxHeight: '90vh' }}>
            
            <div className="modal-header border-bottom-0 position-absolute w-100 p-4" style={{ zIndex: 10 }}>
              <button 
                type="button" 
                className="btn-close bg-white rounded-circle p-2 shadow-sm" 
                onClick={onHide}
                style={{ opacity: 0.9 }}
              ></button>
            </div>

            {loading ? (
              <div className="modal-body d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : error || !internship ? (
              <div className="modal-body d-flex flex-column justify-content-center align-items-center bg-light" style={{ minHeight: '400px' }}>
                <h4 className="text-danger mb-3">{error || "Internship not found"}</h4>
                <button className="btn btn-outline-primary rounded-pill px-4" onClick={onHide}>Close</button>
              </div>
            ) : (
              <div className="modal-body p-0" style={{ backgroundColor: '#f8fafc' }}>
                
                {/* Header Section */}
                <div className="position-relative">
                  {/* Banner */}
                  <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #8b5cf6 50%, #4f46e5 100%)', height: '140px', width: '100%' }}></div>
                </div>
                
                <div className="px-4 px-md-5 pb-4 bg-white position-relative">
                  {/* Company Logo Badge */}
                  <div 
                    className="rounded-4 shadow-sm d-flex justify-content-center align-items-center bg-white position-relative overflow-hidden mb-3"
                    style={{ width: '80px', height: '80px', fontSize: '2rem', fontWeight: 'bold', color: '#8b5cf6', border: '3px solid #ffffff', marginTop: '-40px' }}
                  >
                    <i className="bi bi-building"></i>
                  </div>
                  
                  {/* Title & Status */}
                  <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-start gap-3 mb-4">
                    <div>
                      <h2 className="fw-bolder text-dark mb-1" style={{ letterSpacing: '-0.5px' }}>
                        {internship.title}
                      </h2>
                      <p className="text-secondary mb-0 fs-5">
                        {internship.company?.profile?.companyName || 'Unknown Company'}
                      </p>
                    </div>
                    {(() => {
                      const st = getStatusConfig(internship.status);
                      return (
                        <span className={`badge ${st.bg} ${st.text} rounded-pill px-3 py-2 border ${st.border} fw-bold`} style={{ fontSize: '0.9rem' }}>
                          <span className={`d-inline-block rounded-circle bg-current me-2`} style={{ width: '8px', height: '8px', backgroundColor: 'currentColor' }}></span>
                          {internship.status}
                        </span>
                      );
                    })()}
                  </div>

                  {/* Badges / Highlights */}
                  <div className="d-flex flex-wrap gap-2 mb-4">
                    <span className="badge bg-light text-dark border px-3 py-2 rounded-pill fw-medium d-flex align-items-center gap-2">
                      <i className="bi bi-tag text-muted"></i> {internship.category}
                    </span>
                    <span className="badge bg-light text-dark border px-3 py-2 rounded-pill fw-medium d-flex align-items-center gap-2">
                      <i className="bi bi-clock text-muted"></i> {internship.internshipType}
                    </span>
                    <span className="badge bg-light text-dark border px-3 py-2 rounded-pill fw-medium d-flex align-items-center gap-2">
                      <i className="bi bi-geo-alt text-muted"></i> {internship.location || 'Remote'}
                    </span>
                    <span className="badge bg-light text-dark border px-3 py-2 rounded-pill fw-medium d-flex align-items-center gap-2">
                      <i className="bi bi-cash-stack text-muted"></i> 
                      {internship.stipend?.type === 'unpaid' ? 'Unpaid' : `₹${internship.stipend?.amount}${internship.stipend?.type === 'performance-based' ? ' (Perf.)' : '/mo'}`}
                    </span>
                  </div>
                  
                  {/* Key Details Row */}
                  <div className="p-3 bg-light rounded-4 border row g-3 m-0">
                    <div className="col-6 col-md-3">
                      <div className="text-muted text-uppercase fw-bold mb-1" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>Duration</div>
                      <div className="fw-semibold text-dark">{internship.duration}</div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="text-muted text-uppercase fw-bold mb-1" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>Positions</div>
                      <div className="fw-semibold text-dark">{internship.openings || 'Not specified'}</div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="text-muted text-uppercase fw-bold mb-1" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>Posted</div>
                      <div className="fw-semibold text-dark">{formatDate(internship.createdAt)}</div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="text-muted text-uppercase fw-bold mb-1" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>Deadline</div>
                      <div className="fw-semibold text-dark">{formatDate(internship.applicationDeadline)}</div>
                    </div>
                  </div>
                </div>

                <hr className="m-0 border-opacity-25" style={{ borderColor: '#cbd5e1' }} />

                <div className="px-4 px-md-5 py-4 bg-white">
                  
                  {/* Description Section */}
                  {internship.description && (
                    <div className="mb-4">
                      <h6 className="fw-bold mb-3 text-uppercase text-muted" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>About the Internship</h6>
                      <p className="mb-0 text-dark" style={{ lineHeight: '1.7', fontSize: '0.95rem', whiteSpace: 'pre-wrap' }}>
                        {internship.description}
                      </p>
                    </div>
                  )}

                  {/* Requirements & Responsibilities */}
                  <div className="row g-4 mb-4">
                    <div className="col-md-6">
                      <div className="h-100 p-4 rounded-4 bg-light border">
                        <h6 className="fw-bold mb-3 text-uppercase" style={{ color: '#0f172a', letterSpacing: '0.5px', fontSize: '0.85rem' }}>
                          <i className="bi bi-list-check text-primary me-2"></i>Responsibilities
                        </h6>
                        <ul className="mb-0 ps-3 text-dark" style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
                          {parseText(internship.responsibilities).map((item, i) => (
                            <li key={i} className="mb-2">{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="h-100 p-4 rounded-4 bg-light border">
                        <h6 className="fw-bold mb-3 text-uppercase" style={{ color: '#0f172a', letterSpacing: '0.5px', fontSize: '0.85rem' }}>
                          <i className="bi bi-person-check text-primary me-2"></i>Requirements
                        </h6>
                        <ul className="mb-0 ps-3 text-dark" style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
                          {parseText(internship.requirements).map((item, i) => (
                            <li key={i} className="mb-2">{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Required Skills Section */}
                  {internship.skillsRequired && internship.skillsRequired.length > 0 && (
                    <div className="mb-4">
                      <h6 className="fw-bold mb-3 text-uppercase text-muted" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>Skills Required</h6>
                      <div className="d-flex flex-wrap gap-2">
                        {internship.skillsRequired.map((skill, index) => (
                          <span key={index} className="badge bg-white text-dark border px-3 py-2 rounded-pill fw-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Perks Section */}
                  {internship.perks && internship.perks.length > 0 && (
                    <div className="mb-2">
                      <h6 className="fw-bold mb-3 text-uppercase text-muted" style={{ letterSpacing: '1px', fontSize: '0.8rem' }}>Perks</h6>
                      <div className="d-flex flex-wrap gap-2">
                        {internship.perks.map((perk, index) => (
                          <span key={index} className="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25 px-3 py-2 rounded-pill fw-medium d-flex align-items-center gap-1">
                            <i className="bi bi-check2-circle"></i> {perk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}
            
            <div className="modal-footer bg-light border-top-0 py-3 px-4">
              <button type="button" className="btn btn-secondary rounded-pill px-4 fw-medium" onClick={onHide}>Close</button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default InternshipDetailsModal;
