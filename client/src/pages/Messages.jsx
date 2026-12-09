import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useLocation, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const ENDPOINT = "http://localhost:5001";
var socket;

const Messages = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState(null);
  const [hoveredMessageId, setHoveredMessageId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  
  const userStr = localStorage.getItem('user');
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const myUserId = currentUser?.id || currentUser?._id;
  const token = localStorage.getItem('token');
  const [downloadedFiles, setDownloadedFiles] = useState(() => {
    try {
      const saved = localStorage.getItem(`downloadedMsgFiles_${myUserId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const location = useLocation();

  // Initialize Socket and Fetch Conversations
  useEffect(() => {
    window.scrollTo(0, 0);
    
    socket = io(ENDPOINT);
    
    if (currentUser) {
      socket.emit("joinUserRoom", currentUser.id || currentUser._id);
    }

    socket.on("conversationUpdated", () => {
      fetchConversations();
    });

    socket.on("conversationDeleted", (deletedConvId) => {
      setConversations(prev => prev.filter(c => c._id !== deletedConvId));
      setSelectedConversation(prev => (prev && prev._id === deletedConvId ? null : prev));
    });

    socket.on("messageDeleted", (payload) => {
      const deletedId = typeof payload === 'object' ? payload.messageId : payload;
      setMessages(prev => prev.filter(m => m._id !== deletedId));
      if (typeof payload === 'object' && payload.conversationId) {
        setConversations(prevConvs => prevConvs.map(c =>
          c._id === payload.conversationId
            ? { ...c, lastMessage: payload.lastMessage, lastMessageTime: payload.lastMessageTime }
            : c
        ));
      }
    });

    socket.on("messagesRead", ({ conversationId, readBy }) => {
      setMessages(prev => prev.map(m => {
        if ((m.sender._id || m.sender) !== readBy) {
          return { ...m, isRead: true };
        }
        return m;
      }));
    });

    fetchConversations();

    return () => {
      socket.disconnect();
    };
  }, []);

  // Clean up object URL when file preview changes
  useEffect(() => {
    return () => {
      if (filePreviewUrl) {
        URL.revokeObjectURL(filePreviewUrl);
      }
    };
  }, [filePreviewUrl]);

  const fetchConversations = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/messages/conversations", {
        headers: { Authorization: "Bearer " + token }
      });
      if (res.data.success) {
        setConversations(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching conversations:", err);
    } finally {
      setLoading(false);
    }
  };

  // Sync total unread messages count with StudentNavbar / CompanyNavbar in real-time
  useEffect(() => {
    if (!loading && myUserId) {
      const totalUnread = conversations.reduce(
        (sum, c) => sum + (c.unreadCounts?.[myUserId] || 0),
        0
      );
      window.dispatchEvent(new CustomEvent('unreadMessagesUpdated', { detail: totalUnread }));
    }
  }, [conversations, loading, myUserId]);

  // When a conversation is selected
  useEffect(() => {
    if (selectedConversation) {
      // Immediately clear unread count locally so sidebar and navbar badges decrease right away
      setConversations((prev) =>
        prev.map((c) =>
          c._id === selectedConversation._id
            ? { ...c, unreadCounts: { ...c.unreadCounts, [myUserId]: 0 } }
            : c
        )
      );
      socket.emit("joinConversation", selectedConversation._id);
      fetchMessages(selectedConversation._id);
      setReplyingTo(null);
      clearSelectedFile();
    }
  }, [selectedConversation?._id]);

  // Handle auto-selecting conversation from navigation state
  useEffect(() => {
    if (location.state?.selectedConv && conversations.length > 0) {
      const conv = conversations.find(c => c._id === location.state.selectedConv._id);
      if (conv) setSelectedConversation(conv);
    }
  }, [location.state, conversations]);

  // Handle incoming new messages
  useEffect(() => {
    const messageHandler = (message) => {
      if (selectedConversation && message.conversation === selectedConversation._id) {
        setMessages((prev) => {
          if (prev.some(m => m._id === message._id)) return prev;
          return [...prev, message];
        });
        const previewText = message.text || (message.fileName ? `📎 ${message.fileName}` : '');
        // Also update local conversation list preview
        setConversations(prevConvs => prevConvs.map(c => 
          c._id === selectedConversation._id 
            ? { ...c, lastMessage: previewText, lastMessageTime: message.createdAt }
            : c
        ));
        
        // Auto-mark as read since we have it open
        if ((message.sender._id || message.sender) !== (currentUser.id || currentUser._id)) {
           axios.put(`http://localhost:5001/api/messages/${selectedConversation._id}/read`, {}, {
             headers: { Authorization: "Bearer " + token }
           }).catch(err => console.error(err));
        }
      }
    };
    
    socket.on("newMessage", messageHandler);
    return () => {
      socket.off("newMessage", messageHandler);
    };
  }, [selectedConversation]);

  // Scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      const parent = messagesEndRef.current.parentNode;
      parent.scrollTo({
        top: parent.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  const fetchMessages = async (conversationId) => {
    try {
      const res = await axios.get(`http://localhost:5001/api/messages/${conversationId}`, {
        headers: { Authorization: "Bearer " + token }
      });
      if (res.data.success) {
        setMessages(res.data.data);
        
        // Call markAsRead when opening conversation
        await axios.put(`http://localhost:5001/api/messages/${conversationId}/read`, {}, {
          headers: { Authorization: "Bearer " + token }
        });

        // Reset unread count locally if any
        setConversations(prev => prev.map(c => 
          c._id === conversationId ? { ...c, unreadCounts: { ...c.unreadCounts, [currentUser.id || currentUser._id]: 0 } } : c
        ));
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error("File size exceeds 5MB limit. Please choose a smaller file.");
      e.target.value = "";
      return;
    }

    const allowedTypes = [
      'image/svg+xml',
      'image/png',
      'image/jpeg',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'application/zip',
      'application/x-zip-compressed'
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Unsupported file type. Allowed: Images (PNG, JPG, GIF, WEBP, SVG) and Documents (PDF, DOC, DOCX, TXT, ZIP).");
      e.target.value = "";
      return;
    }

    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }

    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      setFilePreviewUrl(URL.createObjectURL(file));
    } else {
      setFilePreviewUrl(null);
    }
  };

  const clearSelectedFile = () => {
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    setSelectedFile(null);
    setFilePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (fileType, fileName) => {
    const ext = (fileName || '').split('.').pop()?.toLowerCase();
    if (fileType === 'application/pdf' || ext === 'pdf') return 'bi-file-earmark-pdf-fill text-danger';
    if (ext === 'doc' || ext === 'docx' || fileType?.includes('word')) return 'bi-file-earmark-word-fill text-primary';
    if (ext === 'zip' || fileType?.includes('zip')) return 'bi-file-earmark-zip-fill text-warning';
    if (ext === 'txt' || fileType === 'text/plain') return 'bi-file-earmark-text-fill text-secondary';
    return 'bi-file-earmark-arrow-down-fill text-primary';
  };

  const markAttachmentOpened = (messageId) => {
    if (!messageId) return;
    setDownloadedFiles((prev) => {
      if (prev.includes(messageId)) return prev;
      const updated = [...prev, messageId];
      try {
        localStorage.setItem(`downloadedMsgFiles_${myUserId}`, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
    setMessages((prev) =>
      prev.map((m) =>
        m._id === messageId
          ? { ...m, downloadedBy: Array.from(new Set([...(m.downloadedBy || []), myUserId])) }
          : m
      )
    );
    axios
      .put(
        `http://localhost:5001/api/messages/file-downloaded/${messageId}`,
        {},
        { headers: { Authorization: "Bearer " + token } }
      )
      .catch((err) => console.error("Error marking file opened:", err));
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if ((!newMessage.trim() && !selectedFile) || !selectedConversation || isSending) return;

    setIsSending(true);
    try {
      const formData = new FormData();
      if (newMessage.trim()) {
        formData.append('text', newMessage.trim());
      }
      if (replyingTo) {
        formData.append('replyToId', replyingTo._id);
      }
      if (selectedFile) {
        formData.append('messageFile', selectedFile);
      }

      const res = await axios.post(
        `http://localhost:5001/api/messages/${selectedConversation._id}`,
        formData,
        {
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "multipart/form-data"
          }
        }
      );
      
      if (res.data.success) {
        const sentMsg = res.data.data;
        setMessages((prev) => {
          if (prev.some(m => m._id === sentMsg._id)) return prev;
          return [...prev, sentMsg];
        });
        const previewText = sentMsg.text || (sentMsg.fileName ? `📎 ${sentMsg.fileName}` : '');
        setConversations(prevConvs => prevConvs.map(c =>
          c._id === selectedConversation._id
            ? { ...c, lastMessage: previewText, lastMessageTime: sentMsg.createdAt }
            : c
        ));
        setNewMessage("");
        setReplyingTo(null);
        clearSelectedFile();
      }
    } catch (err) {
      console.error("Error sending message:", err);
      toast.error(err.response?.data?.message || "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm("Delete this message?")) return;
    try {
      const res = await axios.delete(`http://localhost:5001/api/messages/${messageId}`, {
        headers: { Authorization: "Bearer " + token }
      });
      if (res.data.success) {
        setMessages(prev => prev.filter(m => m._id !== messageId));
        if (selectedConversation) {
          setConversations(prevConvs => prevConvs.map(c =>
            c._id === selectedConversation._id
              ? { ...c, lastMessage: res.data.lastMessage, lastMessageTime: res.data.lastMessageTime }
              : c
          ));
        }
        toast.success("Message deleted");
      }
    } catch (err) {
      console.error("Error deleting message:", err);
      toast.error("Failed to delete message");
    }
  };

  const handleDeleteConversation = async () => {
    if (!selectedConversation) return;
    if (!window.confirm("Are you sure you want to delete this entire conversation?")) return;
    try {
      const res = await axios.delete(`http://localhost:5001/api/messages/conversation/${selectedConversation._id}`, {
        headers: { Authorization: "Bearer " + token }
      });
      if (res.data.success) {
        setConversations(prev => prev.filter(c => c._id !== selectedConversation._id));
        setSelectedConversation(null);
        setMessages([]);
        toast.success("Conversation deleted");
      }
    } catch (err) {
      console.error("Error deleting conversation:", err);
      toast.error("Failed to delete conversation");
    }
  };

  const getOtherParticipant = (participants) => {
    if (!Array.isArray(participants)) return null;
    return participants.find(p => (p._id || p.id) !== (currentUser.id || currentUser._id));
  };

  const getDisplayName = (user) => {
    if (!user) return 'Unknown User';
    if (user.role === 'company') return user.companyName || 'Company';
    return `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Student';
  };

  const getFileOrImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5001/${url.replace(/\\/g, '/')}`;
  };

  if (loading) {
    return (
      <div className="container py-5 text-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  const canSend = (newMessage.trim().length > 0 || selectedFile !== null) && !isSending;

  return (
    <div
      className="container-fluid py-2 py-md-3 px-2 px-md-4 messages-page-wrapper"
      style={{
        backgroundColor: '#F1F5F9'
      }}
    >
      <div
        className="row g-0 h-100 mx-auto bg-white rounded-4 overflow-hidden messages-card"
        style={{
          maxWidth: '1400px',
          border: '1px solid #CBD5E1',
          boxShadow: '0 12px 32px -4px rgba(15, 23, 42, 0.08)'
        }}
      >
        {/* Left Side: Conversation List */}
        <div
          className={`col-12 col-md-5 col-lg-4 col-xl-3 h-100 d-flex flex-column p-0 ${selectedConversation ? 'd-none d-md-flex' : ''}`}
          style={{ borderRight: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', minWidth: 0 }}
        >
          <div className="p-3 bg-white" style={{ borderBottom: '1px solid #E2E8F0' }}>
            <div className="d-flex justify-content-between align-items-center mb-3 mt-1 px-2">
              <h4 className="mb-0 fw-bold" style={{ color: '#0F172A', letterSpacing: '-0.3px' }}>Messages</h4>
              {conversations.length > 0 && (
                <span
                  className="badge rounded-pill"
                  style={{ backgroundColor: '#EFF6FF', color: '#2563EB', fontSize: '12px', fontWeight: '600', padding: '5px 10px' }}
                >
                  {conversations.length} {conversations.length === 1 ? 'Chat' : 'Chats'}
                </span>
              )}
            </div>
            <div className="position-relative px-1">
              <div 
                className="d-flex align-items-center rounded-pill px-3" 
                style={{
                  height: '42px',
                  border: '1px solid #CBD5E1',
                  transition: 'all 0.2s ease',
                  backgroundColor: '#F8FAFC'
                }}
              >
                <i className="bi bi-search me-2" style={{ fontSize: '14px', color: '#64748B' }}></i>
                <input
                  type="text"
                  className="form-control border-0 shadow-none bg-transparent p-0 w-100"
                  style={{ fontSize: '14px', color: '#0F172A' }}
                  placeholder="Search name or internship..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={(e) => {
                    e.target.parentElement.style.borderColor = '#3B82F6';
                    e.target.parentElement.style.backgroundColor = '#FFFFFF';
                    e.target.parentElement.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.12)';
                  }}
                  onBlur={(e) => {
                    e.target.parentElement.style.borderColor = '#CBD5E1';
                    e.target.parentElement.style.backgroundColor = '#F8FAFC';
                    e.target.parentElement.style.boxShadow = 'none';
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="btn btn-link p-0 text-muted ms-2 text-decoration-none"
                    onClick={() => setSearchQuery('')}
                  >
                    <i className="bi bi-x-circle-fill" style={{ fontSize: '14px', color: '#64748B' }}></i>
                  </button>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex-grow-1 overflow-auto custom-scrollbar p-2" style={{ backgroundColor: '#FFFFFF' }}>
            {conversations.length === 0 ? (
              <div className="p-4 text-center text-muted mt-5">
                <div
                  className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                  style={{ width: '64px', height: '64px', backgroundColor: '#F1F5F9', color: '#64748B' }}
                >
                  <i className="bi bi-chat-dots fs-2"></i>
                </div>
                <h6 className="fw-semibold" style={{ color: '#334155' }}>No messages yet</h6>
                <p className="small text-secondary mb-0">Your internship-related conversations will appear here.</p>
              </div>
            ) : (
              <div className="list-group list-group-flush gap-1">
                {conversations
                  .filter(conv => {
                    const otherUser = getOtherParticipant(conv.participants);
                    const nameMatch = getDisplayName(otherUser).toLowerCase().includes(searchQuery.toLowerCase());
                    const titleMatch = (conv.internship?.title || '').toLowerCase().includes(searchQuery.toLowerCase());
                    return nameMatch || titleMatch;
                  })
                  .map(conv => {
                    const otherUser = getOtherParticipant(conv.participants);
                    const isSelected = selectedConversation?._id === conv._id;
                    const myUnread = conv.unreadCounts?.[currentUser.id || currentUser._id] || 0;
                    const avatarUrl = getFileOrImageUrl(otherUser?.profilePicture);

                    return (
                      <button
                        key={conv._id}
                        onClick={() => setSelectedConversation(conv)}
                        className="list-group-item list-group-item-action d-flex align-items-center p-2 p-sm-3 rounded-3 w-100 overflow-hidden conv-item-btn"
                        style={{ 
                          transition: 'all 0.2s ease', 
                          backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                          border: isSelected ? '1px solid #BFDBFE' : '1px solid transparent',
                          borderLeft: isSelected ? '4px solid #2563EB' : '1px solid transparent',
                          cursor: 'pointer',
                          minWidth: 0
                        }}
                      >
                        <div className="position-relative me-2 me-sm-3 flex-shrink-0">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt="profile"
                              className="rounded-circle object-fit-cover shadow-sm"
                              style={{ width: '48px', height: '48px', border: '2px solid #FFFFFF' }}
                            />
                          ) : (
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                              style={{
                                width: '48px',
                                height: '48px',
                                backgroundColor: isSelected ? '#DBEAFE' : '#EFF6FF',
                                color: '#2563EB',
                                border: '2px solid #FFFFFF'
                              }}
                            >
                              <i className={`bi ${otherUser?.role === 'company' ? 'bi-building' : 'bi-person-fill'} fs-5`}></i>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-grow-1 min-w-0 text-start" style={{ minWidth: 0, overflow: 'hidden' }}>
                          <div className="d-flex justify-content-between align-items-center gap-2 mb-1" style={{ minWidth: 0 }}>
                            <h6
                              className="mb-0 text-truncate flex-grow-1"
                              style={{
                                minWidth: 0,
                                color: isSelected ? '#1E3A8A' : '#0F172A',
                                fontSize: '15px',
                                fontWeight: myUnread > 0 || isSelected ? '700' : '600'
                              }}
                            >
                              {getDisplayName(otherUser)}
                            </h6>
                            {conv.lastMessageTime && (
                              <small
                                className="flex-shrink-0 text-nowrap"
                                style={{
                                  fontSize: '11.5px',
                                  fontWeight: myUnread > 0 ? '700' : '500',
                                  color: myUnread > 0 ? '#059669' : '#64748B'
                                }}
                              >
                                {new Date(conv.lastMessageTime).toLocaleDateString()}
                              </small>
                            )}
                          </div>
                          {conv.internship?.title && (
                            <div
                              className="text-truncate mb-1 d-flex align-items-center gap-1"
                              style={{ fontSize: '12px', color: '#2563EB', fontWeight: '500', minWidth: 0 }}
                            >
                              <i className="bi bi-briefcase-fill flex-shrink-0" style={{ fontSize: '10px' }}></i>
                              <span className="text-truncate d-block" style={{ minWidth: 0 }}>{conv.internship.title}</span>
                            </div>
                          )}
                          <div className="d-flex justify-content-between align-items-center gap-2" style={{ minWidth: 0 }}>
                            <p
                              className="mb-0 text-truncate flex-grow-1"
                              style={{
                                minWidth: 0,
                                fontSize: '13.5px',
                                color: myUnread > 0 ? '#0F172A' : '#475569',
                                fontWeight: myUnread > 0 ? '600' : '400'
                              }}
                            >
                              {conv.lastMessage || 'No messages yet...'}
                            </p>
                            {myUnread > 0 && (
                              <span
                                className="badge rounded-pill d-flex align-items-center justify-content-center flex-shrink-0"
                                style={{
                                  backgroundColor: '#10B981',
                                  color: '#FFFFFF',
                                  minWidth: '20px',
                                  height: '20px',
                                  fontSize: '11px',
                                  fontWeight: '700'
                                }}
                              >
                                {myUnread}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Chat Window */}
        <div
          className={`col-12 col-md-7 col-lg-8 col-xl-9 h-100 p-0 d-flex flex-column min-w-0 ${!selectedConversation ? 'd-none d-md-flex' : ''}`}
          style={{ minWidth: 0 }}
        >
          {!selectedConversation ? (
            <div
              className="h-100 d-flex flex-column align-items-center justify-content-center text-center px-3"
              style={{ backgroundColor: '#F8FAFC' }}
            >
              <div
                className="d-flex align-items-center justify-content-center rounded-circle mb-4 shadow-sm"
                style={{ width: '120px', height: '120px', backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE' }}
              >
                <i className="bi bi-chat-heart-fill" style={{ fontSize: '3.5rem', color: '#2563EB' }}></i>
              </div>
              <h3 className="fw-bold mb-2" style={{ color: '#0F172A' }}>Welcome to Messages</h3>
              <p className=" mb-0" style={{ maxWidth: '400px', fontSize: '1rem', lineHeight: '1.6', color: '#475569' }}>
                Select a conversation from the sidebar to view messages, share documents or images, and collaborate seamlessly.
              </p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div
                className="px-3 py-2 py-md-3 bg-white d-flex align-items-center justify-content-between z-1"
                style={{ borderBottom: '1px solid #E2E8F0', minHeight: '72px', minWidth: 0 }}
              >
                <div className="d-flex align-items-center min-w-0 me-2" style={{ minWidth: 0 }}>
                  <button 
                    type="button"
                    className="btn btn-sm me-2 me-md-3 d-md-none rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: '36px', height: '36px', backgroundColor: '#F1F5F9', color: '#0F172A', border: '1px solid #CBD5E1' }}
                    onClick={() => setSelectedConversation(null)}
                    title="Back to conversations"
                  >
                    <i className="bi bi-arrow-left"></i>
                  </button>
                  
                  {(() => {
                    const otherUser = getOtherParticipant(selectedConversation.participants);
                    const avatarUrl = getFileOrImageUrl(otherUser?.profilePicture);
                    return (
                      <div className="d-flex align-items-center min-w-0" style={{ minWidth: 0 }}>
                        <div className="me-2 me-md-3 flex-shrink-0">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt="profile"
                              className="rounded-circle object-fit-cover shadow-sm"
                              style={{ width: '44px', height: '44px', border: '1px solid #E2E8F0' }}
                            />
                          ) : (
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                              style={{ width: '44px', height: '44px', backgroundColor: '#EFF6FF', color: '#2563EB' }}
                            >
                              <i className={`bi ${otherUser?.role === 'company' ? 'bi-building' : 'bi-person-fill'} fs-5`}></i>
                            </div>
                          )}
                        </div>
                        <div className="min-w-0" style={{ minWidth: 0 }}>
                          <h6 className="mb-0 text-truncate" style={{ color: '#0F172A', fontSize: '17px', fontWeight: '700' }}>
                            {getDisplayName(otherUser)}
                          </h6>
                          {selectedConversation.internship?.title && (
                            <div
                              className="d-flex align-items-center gap-1 mt-1 text-truncate"
                              style={{ fontSize: '13px', color: '#2563EB', fontWeight: '500', minWidth: 0 }}
                            >
                              <i className="bi bi-briefcase-fill flex-shrink-0" style={{ color: '#2563EB', fontSize: '12px' }}></i>
                              <span className="text-truncate d-block" style={{ minWidth: 0 }}>{selectedConversation.internship.title}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
                
                {/* Header Action Buttons */}
                <div className="d-flex gap-2 align-items-center flex-shrink-0">
                  {currentUser.role === 'student' ? (
                    <Link 
                      to={`/internships/${selectedConversation.internship?._id}`} 
                      className="text-decoration-none d-flex align-items-center justify-content-center gap-2 px-2 px-sm-3 py-2"
                      style={{
                        backgroundColor: '#F8FAFC',
                        color: '#0F172A',
                        fontWeight: '600',
                        fontSize: '13px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#EFF6FF'; e.currentTarget.style.borderColor = '#93C5FD'; e.currentTarget.style.color = '#1D4ED8'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#F8FAFC'; e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.color = '#0F172A'; }}
                      title="View Internship"
                    >
                      <i className="bi bi-box-arrow-up-right" style={{ color: '#2563EB' }}></i>
                      <span className="d-none d-sm-inline">View Internship</span>
                    </Link>
                  ) : (
                    <Link 
                      to={`/company/student-profile/${getOtherParticipant(selectedConversation.participants)?._id || getOtherParticipant(selectedConversation.participants)?.id}`} 
                      className="text-decoration-none d-flex align-items-center justify-content-center gap-2 px-2 px-sm-3 py-2"
                      style={{
                        backgroundColor: '#F8FAFC',
                        color: '#0F172A',
                        fontWeight: '600',
                        fontSize: '13px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#EFF6FF'; e.currentTarget.style.borderColor = '#93C5FD'; e.currentTarget.style.color = '#1D4ED8'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#F8FAFC'; e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.color = '#0F172A'; }}
                      title="View Applicant Profile"
                    >
                      <i className="bi bi-person-lines-fill" style={{ color: '#2563EB' }}></i>
                      <span className="d-none d-sm-inline">View Profile</span>
                    </Link>
                  )}

                  <button 
                    type="button"
                    className="btn btn-sm d-flex align-items-center justify-content-center"
                    style={{
                      width: '36px',
                      height: '36px',
                      backgroundColor: '#FEF2F2',
                      color: '#DC2626',
                      borderRadius: '8px',
                      border: '1px solid #FECACA',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#FEE2E2'; e.currentTarget.style.borderColor = '#F87171'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FEF2F2'; e.currentTarget.style.borderColor = '#FECACA'; }}
                    title="Delete Conversation"
                    onClick={handleDeleteConversation}
                  >
                    <i className="bi bi-trash-fill"></i>
                  </button>
                </div>
              </div>

              {/* Chat Messages Area */}
              <div
                className="flex-grow-1 overflow-auto p-3 p-md-4 custom-scrollbar"
                style={{ backgroundColor: '#F8FAFC' }}
              >
                {messages.length === 0 ? (
                  <div
                    className="text-center mt-5 bg-white p-4 rounded-4 mx-auto"
                    style={{ maxWidth: '420px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)' }}
                  >
                    <div
                      className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                      style={{ width: '52px', height: '52px', backgroundColor: '#EFF6FF', color: '#2563EB' }}
                    >
                      <i className="bi bi-send-check-fill fs-4"></i>
                    </div>
                    <h6 className="fw-bold mb-1" style={{ color: '#0F172A' }}>Start the Conversation</h6>
                    <p className="mb-0 small" style={{ color: '#64748B' }}>
                      Send a message or share an image/document to connect!
                    </p>
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isMine = (msg.sender._id || msg.sender) === (currentUser.id || currentUser._id);
                    const fileFullUrl = getFileOrImageUrl(msg.fileUrl);
                    const isImageAttachment = msg.fileType?.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/i.test(msg.fileName || msg.fileUrl || '');
                    const isActionsVisible = hoveredMessageId === msg._id;
                    const isFileOpened =
                      downloadedFiles.includes(msg._id) ||
                      (Array.isArray(msg.downloadedBy) &&
                        msg.downloadedBy.some((u) => (u?._id || u)?.toString() === myUserId?.toString()));
                    const fileExtLabel = (msg.fileName || '').includes('.')
                      ? msg.fileName.split('.').pop().toUpperCase()
                      : 'FILE';

                    return (
                      <div 
                        key={msg._id || index} 
                        className={`d-flex mb-3 align-items-center ${isMine ? 'justify-content-end' : 'justify-content-start'}`}
                        onMouseEnter={() => setHoveredMessageId(msg._id)}
                        onMouseLeave={() => setHoveredMessageId(null)}
                        onClick={() => setHoveredMessageId(prev => (prev === msg._id ? null : msg._id))}
                      >
                        {/* Actions for OWN message */}
                        {isMine && (
                          <div 
                            className={`${isActionsVisible ? 'd-flex' : 'd-none d-sm-flex'} align-items-center gap-1 me-2 flex-shrink-0`} 
                            style={{ 
                              visibility: isActionsVisible ? 'visible' : 'hidden', 
                              opacity: isActionsVisible ? 1 : 0, 
                              transform: isActionsVisible ? 'scale(1)' : 'scale(0.95)',
                              transition: 'all 0.18s ease'
                            }}
                          >
                            <button 
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setReplyingTo(msg); }} 
                              className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center" 
                              style={{ width: '32px', height: '32px', backgroundColor: '#FFFFFF', color: '#475569', border: '1px solid #CBD5E1', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }} 
                              title="Reply"
                            >
                              <i className="bi bi-reply-fill" style={{ fontSize: '14px' }}></i>
                            </button>
                            <button 
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleDeleteMessage(msg._id); }} 
                              className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center" 
                              style={{ width: '32px', height: '32px', backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }} 
                              title="Delete Message"
                            >
                              <i className="bi bi-trash-fill" style={{ fontSize: '13px' }}></i>
                            </button>
                          </div>
                        )}

                        <div 
                          className="p-3 position-relative chat-bubble" 
                          style={{ 
                            background: isMine ? 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' : '#FFFFFF',
                            color: isMine ? '#FFFFFF' : '#0F172A',
                            border: isMine ? 'none' : '1px solid #CBD5E1',
                            boxShadow: isMine ? '0 4px 12px rgba(37, 99, 235, 0.18)' : '0 2px 6px rgba(15, 23, 42, 0.05)',
                            borderBottomRightRadius: isMine ? '4px' : '1.1rem',
                            borderBottomLeftRadius: isMine ? '1.1rem' : '4px',
                            borderTopLeftRadius: '1.1rem',
                            borderTopRightRadius: '1.1rem'
                          }}
                        >
                          {/* Replied Message Preview inside Bubble */}
                          {msg.replyTo && (
                            <div
                              className="mb-2 p-2 rounded-3 text-truncate"
                              style={{ 
                                backgroundColor: isMine ? 'rgba(255, 255, 255, 0.16)' : '#F1F5F9',
                                borderLeft: `3px solid ${isMine ? '#FFFFFF' : '#2563EB'}`,
                                fontSize: '12px'
                              }}
                            >
                              <div
                                className="mb-1"
                                style={{
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  color: isMine ? '#E0F2FE' : '#2563EB'
                                }}
                              >
                                Replying to {(msg.replyTo.sender?._id || msg.replyTo.sender) === (currentUser.id || currentUser._id) ? 'You' : getDisplayName(getOtherParticipant(selectedConversation.participants))}
                              </div>
                              <div className="text-truncate" style={{ color: isMine ? '#F8FAFC' : '#334155' }}>
                                {msg.replyTo.text || (msg.replyTo.fileName ? `📎 ${msg.replyTo.fileName}` : 'Attachment')}
                              </div>
                            </div>
                          )}

                          {/* Attachment Display inside Bubble */}
                          {fileFullUrl && (
                            <div className={msg.text ? 'mb-2' : 'mb-1'}>
                              {isImageAttachment ? (
                                <div
                                  className="rounded-3 overflow-hidden position-relative"
                                  style={{
                                    cursor: 'pointer',
                                    border: isMine ? '1px solid rgba(255,255,255,0.2)' : '1px solid #E2E8F0',
                                    backgroundColor: isMine ? 'rgba(0,0,0,0.1)' : '#F8FAFC'
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setLightboxImage({ url: fileFullUrl, name: msg.fileName || 'image' });
                                  }}
                                >
                                  <img
                                    src={fileFullUrl}
                                    alt={msg.fileName || 'Shared attachment'}
                                    className="img-fluid d-block"
                                    style={{ maxHeight: '250px', width: '100%', objectFit: 'cover' }}
                                  />
                                </div>
                              ) : (
                                <a
                                  href={fileFullUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAttachmentOpened(msg._id);
                                  }}
                                  className="text-decoration-none d-flex align-items-center gap-3 p-2 rounded-3"
                                  style={{
                                    backgroundColor: isMine ? 'rgba(255, 255, 255, 0.16)' : '#F8FAFC',
                                    border: isMine ? '1px solid rgba(255, 255, 255, 0.25)' : '1px solid #E2E8F0',
                                    color: isMine ? '#FFFFFF' : '#0F172A',
                                    transition: 'all 0.2s'
                                  }}
                                >
                                  <div
                                    className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{
                                      width: '40px',
                                      height: '40px',
                                      backgroundColor: isMine ? '#FFFFFF' : '#EFF6FF'
                                    }}
                                  >
                                    <i className={`bi ${getFileIcon(msg.fileType, msg.fileName)} fs-5`}></i>
                                  </div>
                                  <div className="min-w-0 flex-grow-1 pe-1" style={{ minWidth: 0 }}>
                                    <div
                                      className="text-truncate fw-semibold"
                                      style={{ fontSize: '13.5px', color: isMine ? '#FFFFFF' : '#0F172A' }}
                                    >
                                      {msg.fileName || 'Attached File'}
                                    </div>
                                    <div style={{ fontSize: '11px', color: isMine ? '#E0F2FE' : '#64748B' }}>
                                      {msg.fileSize ? `${formatFileSize(msg.fileSize)} • ` : ''}
                                      {isFileOpened ? fileExtLabel : 'Click to open'}
                                    </div>
                                  </div>
                                  {!isFileOpened && (
                                    <i
                                      className="bi bi-download flex-shrink-0 me-1"
                                      style={{ fontSize: '15px', color: isMine ? '#FFFFFF' : '#2563EB' }}
                                      title="Download / Open"
                                    ></i>
                                  )}
                                </a>
                              )}
                            </div>
                          )}

                          {/* Message Text */}
                          {msg.text && (
                            <div className="mb-1" style={{ fontSize: '15px', lineHeight: '1.5', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                              {msg.text}
                            </div>
                          )}
                          
                          {/* Timestamp & Read Status */}
                          <div
                            className="d-flex justify-content-end align-items-center gap-1 mt-1"
                            style={{
                              fontSize: '11px',
                              color: isMine ? '#E0F2FE' : '#64748B',
                              fontWeight: '500'
                            }}
                          >
                            <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            {isMine && (
                              msg.isRead ? (
                                <i
                                  className="bi bi-check2-all"
                                  style={{ fontSize: '15px', color: '#FFFFFF', lineHeight: 1 }}
                                  title="Read"
                                ></i>
                              ) : (
                                <i
                                  className="bi bi-check2"
                                  style={{ fontSize: '14px', color: '#DBEAFE', lineHeight: 1 }}
                                  title="Sent"
                                ></i>
                              )
                            )}
                          </div>
                        </div>

                        {/* Reply Action for OTHERS message (Right side of incoming bubble) */}
                        {!isMine && (
                          <div 
                            className={`${isActionsVisible ? 'd-flex' : 'd-none d-sm-flex'} align-items-center ms-2 flex-shrink-0`} 
                            style={{ 
                              visibility: isActionsVisible ? 'visible' : 'hidden', 
                              opacity: isActionsVisible ? 1 : 0, 
                              transform: isActionsVisible ? 'scale(1)' : 'scale(0.95)',
                              transition: 'all 0.18s ease'
                            }}
                          >
                            <button 
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setReplyingTo(msg); }} 
                              className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center" 
                              style={{ width: '32px', height: '32px', backgroundColor: '#FFFFFF', color: '#475569', border: '1px solid #CBD5E1', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }} 
                              title="Reply"
                            >
                              <i className="bi bi-reply-fill" style={{ fontSize: '14px' }}></i>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Preview Banner Above Input */}
              {replyingTo && (
                <div
                  className="px-3 px-md-4 py-2 d-flex justify-content-between align-items-center gap-2"
                  style={{
                    backgroundColor: '#EFF6FF',
                    borderLeft: '4px solid #2563EB',
                    borderTop: '1px solid #DBEAFE',
                    minWidth: 0
                  }}
                >
                  <div className="text-truncate flex-grow-1 min-w-0" style={{ minWidth: 0 }}>
                    <div className="fw-bold small mb-0" style={{ color: '#1D4ED8' }}>
                      Replying to {(replyingTo.sender?._id || replyingTo.sender) === (currentUser.id || currentUser._id) ? 'yourself' : getDisplayName(getOtherParticipant(selectedConversation.participants))}
                    </div>
                    <div className="text-truncate" style={{ fontSize: '0.84rem', color: '#334155' }}>
                      {replyingTo.text || (replyingTo.fileName ? `📎 ${replyingTo.fileName}` : 'Attachment')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    className="btn btn-sm border-0 flex-shrink-0"
                    style={{ color: '#475569' }}
                    title="Cancel reply"
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                </div>
              )}

              {/* Selected File Attachment Preview Bar Above Input */}
              {selectedFile && (
                <div
                  className="px-3 px-md-4 py-2 d-flex justify-content-between align-items-center gap-2"
                  style={{
                    backgroundColor: '#F8FAFC',
                    borderTop: '1px solid #CBD5E1',
                    borderLeft: '4px solid #10B981',
                    minWidth: 0
                  }}
                >
                  <div className="d-flex align-items-center gap-3 min-w-0 flex-grow-1" style={{ minWidth: 0 }}>
                    {filePreviewUrl ? (
                      <img
                        src={filePreviewUrl}
                        alt="Preview"
                        className="rounded-2 object-fit-cover shadow-sm flex-shrink-0"
                        style={{ width: '44px', height: '44px', border: '1px solid #CBD5E1' }}
                      />
                    ) : (
                      <div
                        className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{ width: '44px', height: '44px', backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE' }}
                      >
                        <i className={`bi ${getFileIcon(selectedFile.type, selectedFile.name)} fs-4`}></i>
                      </div>
                    )}
                    <div className="min-w-0 flex-grow-1" style={{ minWidth: 0 }}>
                      <div className="fw-semibold text-truncate" style={{ fontSize: '13.5px', color: '#0F172A' }}>
                        {selectedFile.name}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                        {formatFileSize(selectedFile.size)} • Ready to send
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={clearSelectedFile}
                    className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: '30px', height: '30px', backgroundColor: '#FEE2E2', color: '#DC2626', border: 'none' }}
                    title="Remove attached file"
                  >
                    <i className="bi bi-x-lg" style={{ fontSize: '12px' }}></i>
                  </button>
                </div>
              )}

              {/* Chat Input Bar */}
              <div className="p-2 p-md-3 bg-white" style={{ borderTop: '1px solid #E2E8F0' }}>
                <form onSubmit={handleSendMessage} className="d-flex gap-2 align-items-center">
                  {/* Hidden File Input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept=".png,.jpg,.jpeg,.gif,.webp,.svg,.pdf,.doc,.docx,.txt,.zip"
                    className="d-none"
                  />

                  {/* Attach File / Image Button */}
                  <button
                    type="button"
                    className="btn rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: '44px',
                      height: '44px',
                      backgroundColor: selectedFile ? '#EFF6FF' : '#F1F5F9',
                      color: selectedFile ? '#2563EB' : '#334155',
                      border: selectedFile ? '1px solid #93C5FD' : '1px solid #CBD5E1',
                      transition: 'all 0.2s ease'
                    }}
                    title="Attach Image or Document (Max 5MB)"
                    onClick={() => fileInputRef.current && fileInputRef.current.click()}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#EFF6FF';
                      e.currentTarget.style.color = '#2563EB';
                      e.currentTarget.style.borderColor = '#93C5FD';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = selectedFile ? '#EFF6FF' : '#F1F5F9';
                      e.currentTarget.style.color = selectedFile ? '#2563EB' : '#334155';
                      e.currentTarget.style.borderColor = selectedFile ? '#93C5FD' : '#CBD5E1';
                    }}
                  >
                    <i className="bi bi-paperclip fs-5"></i>
                  </button>

                  <div className="position-relative flex-grow-1">
                    <input
                      type="text"
                      className="form-control shadow-none px-4 py-2"
                      placeholder={selectedFile ? "Add a caption (optional)..." : "Type a message..."}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      style={{
                        height: '44px',
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2rem',
                        color: '#0F172A',
                        fontSize: '14.5px',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => {
                        e.target.style.backgroundColor = '#FFFFFF';
                        e.target.style.borderColor = '#3B82F6';
                        e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.12)';
                      }}
                      onBlur={(e) => {
                        e.target.style.backgroundColor = '#F8FAFC';
                        e.target.style.borderColor = '#CBD5E1';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn border-0 rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                    disabled={!canSend}
                    style={{ 
                      width: '44px', 
                      height: '44px', 
                      transition: 'all 0.2s ease',
                      background: canSend ? 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' : '#CBD5E1',
                      color: canSend ? '#FFFFFF' : '#64748B',
                      boxShadow: canSend ? '0 4px 10px rgba(37, 99, 235, 0.25)' : 'none',
                      cursor: canSend ? 'pointer' : 'not-allowed'
                    }}
                    title="Send Message"
                  >
                    {isSending ? (
                      <span className="spinner-border spinner-border-sm text-light" role="status"></span>
                    ) : (
                      <i className="bi bi-send-fill" style={{ fontSize: '16px', marginLeft: '-1px' }}></i>
                    )}
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Fullscreen Image Lightbox Modal */}
      {lightboxImage && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.85)', zIndex: 2050, backdropFilter: 'blur(4px)' }}
          onClick={() => setLightboxImage(null)}
        >
          <div className="d-flex justify-content-end gap-2 mb-3 w-100" style={{ maxWidth: '900px' }}>
            <a
              href={lightboxImage.url}
              download={lightboxImage.name}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="btn btn-sm d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
              style={{ backgroundColor: '#2563EB', color: '#FFFFFF', fontWeight: '600', border: 'none' }}
            >
              <i className="bi bi-download"></i> Open / Download
            </a>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: '36px', height: '36px', backgroundColor: '#FFFFFF', color: '#0F172A' }}
              title="Close preview"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
          <img
            src={lightboxImage.url}
            alt={lightboxImage.name}
            className="rounded-3 shadow-lg"
            style={{ maxHeight: '80vh', maxWidth: '92vw', objectFit: 'contain' }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default Messages;
