import React, { useState, useRef, useEffect } from 'react';
import { changePasswordAPI } from '../services/api';
import { toast } from 'react-toastify';

const ChangePasswordModal = ({ show, onClose }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Validation state
  const [touched, setTouched] = useState({ current: false, new: false, confirm: false });
  const confirmRef = useRef(null);

  useEffect(() => {
    if (!show) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTouched({ current: false, new: false, confirm: false });
      if (confirmRef.current) {
        confirmRef.current.setCustomValidity('');
      }
    }
  }, [show]);

  if (!show) return null;

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleConfirmChange = (e) => {
    setConfirmPassword(e.target.value);
    setTouched(prev => ({ ...prev, confirm: true }));
    if (confirmRef.current) {
      confirmRef.current.setCustomValidity('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Mark all as touched on submit
    setTouched({ current: true, new: true, confirm: true });
    
    const form = e.currentTarget;
    
    // Custom match validation
    if (newPassword !== confirmPassword) {
      if (confirmRef.current) {
        confirmRef.current.setCustomValidity('Passwords do not match');
      }
    } else {
      if (confirmRef.current) {
        confirmRef.current.setCustomValidity('');
      }
    }

    if (form.checkValidity() === false) {
      e.stopPropagation();
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await changePasswordAPI(currentPassword, newPassword, token);
      if (res.success) {
        toast.success(res.message || 'Password updated successfully');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTouched({ current: false, new: false, confirm: false });
        onClose();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="modal-backdrop fade show" style={{ zIndex: 1050 }}></div>
      <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1051 }}>
        <div className="modal-dialog modal-dialog-centered modal-lg" style={{ maxWidth: '600px' }}>
          <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
            <div className="modal-header bg-light border-0 pt-4 pb-3 px-4 px-md-5">
              <h4 className="modal-title fw-bold text-dark d-flex align-items-center gap-2">
                <i className="bi bi-shield-lock text-primary fs-3"></i>
                Change Password
              </h4>
              <button type="button" className="btn-close shadow-none" onClick={onClose} disabled={loading}></button>
            </div>
            <div className="modal-body px-4 px-md-5 py-4">
              <form onSubmit={handleSubmit} autoComplete="off" noValidate onInvalidCapture={(e) => e.preventDefault()}>
                
                <div className="field-group mb-4">
                  <label className="field-label">Current Password <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-shield-lock field-icon"></i>
                    <input
                      type="password"
                      className={`field-input ${touched.current ? 'user-touched' : ''}`}
                      placeholder="Enter current password"
                      value={currentPassword}
                      onChange={(e) => { setCurrentPassword(e.target.value); setTouched(prev => ({ ...prev, current: true })); }}
                      onBlur={() => handleBlur('current')}
                      required
                      disabled={loading}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                    <i className="bi bi-exclamation-circle"></i> Current password is required.
                  </div>
                </div>

                <div className="field-group mb-4">
                  <label className="field-label">New Password <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-key field-icon"></i>
                    <input
                      type="password"
                      className={`field-input ${touched.new ? 'user-touched' : ''}`}
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => { setNewPassword(e.target.value); setTouched(prev => ({ ...prev, new: true })); }}
                      onBlur={() => handleBlur('new')}
                      required
                      minLength="4"
                      disabled={loading}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px', alignItems: 'flex-start' }}>
                    <i className="bi bi-shield-lock" style={{ marginTop: '2px' }}></i>
                    <div style={{ marginLeft: '4px' }}>
                      Password must be at least 4 characters.
                    </div>
                  </div>
                </div>

                <div className="field-group mb-5">
                  <label className="field-label">Confirm New Password <span className="required-asterisk">*</span></label>
                  <div className="field-input-wrap">
                    <i className="bi bi-shield-check field-icon"></i>
                    <input
                      ref={confirmRef}
                      type="password"
                      className={`field-input ${touched.confirm ? 'user-touched' : ''}`}
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={handleConfirmChange}
                      onBlur={() => handleBlur('confirm')}
                      required
                      minLength="4"
                      disabled={loading}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                    <i className="bi bi-exclamation-circle"></i> {confirmPassword.length < 4 ? 'Password must be at least 4 characters.' : 'Passwords do not match.'}
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 pb-2">
                  <button type="button" className="btn btn-light fw-medium px-4 py-2 rounded-3" onClick={onClose} disabled={loading}>
                    Cancel
                  </button>
                  <button type="submit" className="submit-btn" style={{ width: 'auto', padding: '10px 24px' }} disabled={loading}>
                    {loading ? (
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    ) : (
                      <i className="bi bi-check-lg me-2"></i>
                    )}
                    Update Password
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ChangePasswordModal;
