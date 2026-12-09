import React, { useState, useEffect } from 'react';

const AdminContactUs = () => {
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5001/api/admin/contacts', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setMessages(data.data);
      }
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMessages = messages.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) || 
                        m.email.toLowerCase().includes(search.toLowerCase()) ||
                        m.subject.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  // Ensure that if a user searches and the selected message is filtered out, we don't crash, 
  // but if the list is empty, selectedMessage is null
  const selectedMessage = messages.find(m => m._id === selectedMessageId) || (filteredMessages.length > 0 ? filteredMessages[0] : null);

  const handleReply = async () => {
    if (!replyText.trim() || !selectedMessage) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5001/api/admin/contacts/${selectedMessage._id}/resolve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ replyText })
      });
      const data = await res.json();
      if (data.success) {
        // Update local state
        setMessages(messages.map(m => m._id === selectedMessage._id ? data.data : m));
        setReplyText('');
      } else {
        alert(data.message || 'Failed to resolve message');
      }
    } catch (error) {
      console.error('Error resolving contact:', error);
      alert('Error connecting to server');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString('en-US', { day: 'numeric', month: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
  };

  return (
    <div className="container-fluid p-0 mt-4">
      <div className="mb-4">
        <h3 className="fw-bolder text-dark mb-1" style={{ letterSpacing: '-0.5px' }}>InternHub Helpdesk</h3>
        <p className="text-secondary" style={{ fontSize: '0.95rem' }}>Manage student inquiries, company onboarding, and platform support messages.</p>
      </div>

      <div className="row g-4">
        {/* Left Pane - Message List */}
        <div className="col-12 col-xl-4">
          <div className="saas-card h-100 p-4" style={{ minHeight: '600px' }}>
            <div className="d-flex align-items-center gap-2 mb-4">
              <i className="bi bi-headset text-primary fs-5"></i>
              <h6 className="fw-bold mb-0">Support Requests</h6>
            </div>

            <div className="position-relative mb-4">
              <i className="bi bi-search position-absolute text-muted" style={{ top: '50%', left: '16px', transform: 'translateY(-50%)' }}></i>
              <input 
                type="text" 
                className="form-control ps-5 py-2 border-light shadow-none bg-light rounded-pill fw-medium" 
                placeholder="Search user or subject..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ fontSize: '0.9rem' }}
              />
            </div>

            <div className="d-flex flex-column gap-3 overflow-auto" style={{ maxHeight: '600px' }}>
              {loading ? (
                <div className="text-center text-muted py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              ) : filteredMessages.length === 0 ? (
                <div className="text-muted fw-medium fs-5 mt-2">No messages found.</div>
              ) : (
                filteredMessages.map(msg => (
                  <div 
                    key={msg._id} 
                    className={`p-3 rounded-4 cursor-pointer transition-all border ${selectedMessageId === msg._id ? 'border-primary bg-primary bg-opacity-10 shadow-sm' : 'border-transparent bg-light hover-bg-light'}`}
                    onClick={() => setSelectedMessageId(msg._id)}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-bold text-muted" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>
                        {msg.category?.toUpperCase() || 'OTHER'}
                      </span>
                      <span className={`fw-semibold`} style={{ fontSize: '0.7rem', color: msg.status === 'Resolved' ? '#10b981' : (msg.status === 'Unread' ? '#3b82f6' : '#6b7280') }}>
                        {msg.status}
                      </span>
                    </div>
                    <h6 className="fw-bold text-dark mb-2 text-truncate" style={{ fontSize: '0.95rem' }}>{msg.subject?.trim()}</h6>
                    <div className="d-flex justify-content-between align-items-center text-muted" style={{ fontSize: '0.8rem' }}>
                      <span className="text-truncate" style={{ maxWidth: '60%' }}>{msg.name}</span>
                      <span>{formatDate(msg.createdAt)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Pane - Message Details */}
        <div className="col-12 col-xl-8">
          {selectedMessage ? (
            <div className="saas-card h-100 p-4 p-md-5">
              <div className="d-flex align-items-center gap-2 mb-4 pb-3 border-bottom border-light">
                <i className="bi bi-file-earmark-text text-primary fs-5"></i>
                <h6 className="fw-bold mb-0">Request Details</h6>
              </div>

              <div className="fw-semibold mb-1" style={{ fontSize: '0.85rem', color: '#64748b' }}>
                {(selectedMessage.category || 'OTHER').charAt(0).toUpperCase() + (selectedMessage.category || 'OTHER').slice(1).toLowerCase().replace('_', ' ')} &bull; Received on {formatDate(selectedMessage.createdAt)}
              </div>
              <div className="fw-bolder text-dark lh-1" style={{ fontSize: '1.75rem', margin: '0.25rem 0 0 0', padding: 0, display: 'block', wordBreak: 'break-word' }}>{selectedMessage.subject?.replace(/^[\s\uFEFF\xA0]+/g, '')}</div>
              <div className="text-secondary fw-medium mb-3 mt-2" style={{ fontSize: '0.95rem' }}>
                From: <span className="text-dark fw-bold">{selectedMessage.name}</span> <span className="text-muted" style={{ fontSize: '0.85rem' }}>({selectedMessage.email})</span>
              </div>

              <hr className="opacity-50 mb-4" style={{ borderColor: '#94a3b8', borderWidth: '1px' }} />

              <div className="p-4 rounded-3 mb-5 text-dark" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.95rem', lineHeight: '1.6', boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.02)' }}>
                {selectedMessage.message}
              </div>

              <h6 className="fw-bold text-muted mb-3" style={{ fontSize: '0.8rem', letterSpacing: '1px' }}>INTERNHUB HELPDESK ACTIVITY</h6>
              
              {selectedMessage.activities && selectedMessage.activities.length > 0 && (
                <div className="d-flex flex-column gap-3 mb-4">
                  {selectedMessage.activities.map((act, idx) => (
                    <div key={idx} className="p-4 rounded-4 bg-light">
                      <div className="d-flex align-items-center gap-2 text-muted fw-semibold mb-2" style={{ fontSize: '0.8rem' }}>
                        <i className="bi bi-person-circle fs-6"></i>
                        {act.sender} &bull; {formatDateTime(act.time)}
                      </div>
                      <div className="text-dark" style={{ fontSize: '0.95rem' }}>
                        {act.text}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedMessage.status === 'Resolved' ? (
                <div className="p-3 rounded-4 d-flex align-items-center gap-3 mt-4" style={{ backgroundColor: '#ecfdf5', border: '1px solid #10b981' }}>
                  <i className="bi bi-check-circle-fill fs-5" style={{ color: '#10b981' }}></i>
                  <span className="fw-medium" style={{ color: '#065f46', fontSize: '0.9rem' }}>
                    This message has been resolved and closed. No further actions are required.
                  </span>
                </div>
              ) : (
                <div className="mt-4">
                  <div className={`border rounded-4 p-3 bg-light ${replyError ? 'border-danger' : ''}`}>
                    <textarea 
                      className="form-control border-0 bg-transparent shadow-none mb-3" 
                      rows="3" 
                      placeholder="Type your reply to the user here..."
                      value={replyText}
                      onChange={(e) => { setReplyText(e.target.value); setReplyError(''); }}
                      style={{ fontSize: '0.95rem', resize: 'none' }}
                    ></textarea>
                    <div className="d-flex justify-content-end">
                      <button 
                        className="btn btn-primary rounded-pill px-4 fw-medium"
                        onClick={() => {
                          if (!replyText.trim()) {
                            setReplyError('Please provide a reply before resolving.');
                          } else {
                            handleReply();
                          }
                        }}
                      >
                        Send Reply &amp; Resolve
                      </button>
                    </div>
                  </div>
                  {replyError && (
                    <div className="text-danger mt-2 px-2 d-flex align-items-center" style={{ fontSize: '0.85rem' }}>
                      <i className="bi bi-exclamation-circle-fill me-2"></i>
                      {replyError}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="saas-card h-100 p-5 d-flex align-items-center justify-content-center">
              <div className="text-center text-muted">
                <i className="bi bi-inbox fs-1 mb-3"></i>
                <h5>Select a message</h5>
                <p>Choose a message from the list to view its details.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminContactUs;
