const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');

// Helper to attach names from profiles since User model only has role/email
const attachNamesToUser = async (userObj) => {
  if (!userObj) return userObj;
  const u = userObj.toObject ? userObj.toObject() : { ...userObj };
  
  if (u.role === 'student') {
    const sp = await StudentProfile.findOne({ user: u._id }).select('firstName lastName profilePhoto');
    u.firstName = sp?.firstName || 'Student';
    u.lastName = sp?.lastName || '';
    u.profilePicture = sp?.profilePhoto || null;
  } else if (u.role === 'company') {
    const cp = await CompanyProfile.findOne({ user: u._id }).select('companyName logo');
    u.companyName = cp?.companyName || 'Company';
    u.profilePicture = cp?.logo || null;
  }
  return u;
};

const enrichConversation = async (convObj) => {
  const c = convObj.toObject ? convObj.toObject() : { ...convObj };
  if (c.participants && Array.isArray(c.participants)) {
    c.participants = await Promise.all(c.participants.map(p => attachNamesToUser(p)));
  }
  
  // Ensure unreadCounts is a plain object so it serializes correctly to JSON
  if (c.unreadCounts instanceof Map) {
    c.unreadCounts = Object.fromEntries(c.unreadCounts);
  } else if (c.unreadCounts && typeof c.unreadCounts.get === 'function') {
    c.unreadCounts = Object.fromEntries(c.unreadCounts);
  } else if (convObj.unreadCounts && typeof convObj.unreadCounts.get === 'function') {
    c.unreadCounts = Object.fromEntries(convObj.unreadCounts);
  }
  
  return c;
};

// @desc    Get all conversations for the logged-in user
// @route   GET /api/messages/conversations
// @access  Private (Student & Company)
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user;
    
    // Find conversations where the user is a participant
    const conversations = await Conversation.find({ participants: userId })
      .populate('participants', 'role email')
      .populate('internship', 'title company')
      .sort({ lastMessageTime: -1 });

    const enrichedConversations = await Promise.all(conversations.map(c => enrichConversation(c)));

    res.status(200).json({ success: true, data: enrichedConversations });
  } catch (error) {
    console.error("Error getting conversations:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create or get existing conversation
// @route   POST /api/messages/conversation
// @access  Private
exports.createOrGetConversation = async (req, res) => {
  try {
    const { receiverId, internshipId } = req.body;
    const senderId = req.user;

    if (!receiverId || !internshipId) {
      return res.status(400).json({ success: false, message: 'receiverId and internshipId are required' });
    }

    // Check if conversation already exists
    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
      internship: internshipId
    });

    if (!conversation) {
      // Create new conversation
      conversation = new Conversation({
        participants: [senderId, receiverId],
        internship: internshipId,
        unreadCounts: {
          [senderId.toString()]: 0,
          [receiverId.toString()]: 0
        }
      });
      await conversation.save();
    }

    // Populate for response
    const populatedConvo = await Conversation.findById(conversation._id)
      .populate('participants', 'role email')
      .populate('internship', 'title company');

    const enrichedConvo = await enrichConversation(populatedConvo);

    res.status(200).json({ success: true, data: enrichedConvo });
  } catch (error) {
    console.error("Error creating/getting conversation:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get messages for a conversation
// @route   GET /api/messages/:conversationId
// @access  Private
exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user;

    // Verify conversation exists and user is part of it
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }
    
    if (!conversation.participants.includes(userId)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this conversation' });
    }

    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'role email')
      .populate('replyTo', 'text sender fileUrl fileName fileType')
      .sort({ createdAt: 1 });

    const enrichedMessages = await Promise.all(messages.map(async (msg) => {
      const m = msg.toObject();
      m.sender = await attachNamesToUser(m.sender);
      return m;
    }));

    // Mark as read
    if (conversation.unreadCounts && conversation.unreadCounts.get(userId.toString()) > 0) {
      conversation.unreadCounts.set(userId.toString(), 0);
      await conversation.save();
    }

    res.status(200).json({ success: true, data: enrichedMessages });
  } catch (error) {
    console.error("Error getting messages:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Send a new message (text and/or file attachment)
// @route   POST /api/messages/:conversationId
// @access  Private (Student & Company)
exports.sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text, replyToId } = req.body;
    const senderId = req.user;
    const uploadedFile = req.file;

    const cleanText = text ? text.trim() : "";

    if (!cleanText && !uploadedFile) {
      return res.status(400).json({ success: false, message: 'Please enter a message or attach a file.' });
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    if (!conversation.participants.includes(senderId)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Save message
    const messageData = {
      conversation: conversationId,
      sender: senderId,
      text: cleanText,
      replyTo: replyToId || null
    };

    if (uploadedFile) {
      messageData.fileUrl = uploadedFile.path.replace(/\\/g, '/');
      messageData.fileName = uploadedFile.originalname;
      messageData.fileType = uploadedFile.mimetype;
      messageData.fileSize = uploadedFile.size;
    }

    const message = new Message(messageData);
    await message.save();

    // Update conversation last message and unread count
    const receiverId = conversation.participants.find(p => p.toString() !== senderId.toString());
    const lastMessagePreview = cleanText || (uploadedFile ? `📎 ${uploadedFile.originalname}` : '');
    
    conversation.lastMessage = lastMessagePreview;
    conversation.lastMessageTime = Date.now();
    
    if (!conversation.unreadCounts) {
      conversation.unreadCounts = new Map();
    }
    let currentUnread = conversation.unreadCounts.get(receiverId.toString()) || 0;
    conversation.unreadCounts.set(receiverId.toString(), currentUnread + 1);
    
    await conversation.save();

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'role email')
      .populate('replyTo', 'text sender fileUrl fileName fileType');
      
    const enrichedMessage = populatedMessage.toObject();
    enrichedMessage.sender = await attachNamesToUser(populatedMessage.sender);

    // Emit via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(conversationId).emit('newMessage', enrichedMessage);
      // Also emit to user's general room to update conversation list preview
      io.to(receiverId.toString()).emit('conversationUpdated', {
        conversationId,
        lastMessage: lastMessagePreview,
        lastMessageTime: conversation.lastMessageTime
      });
    }

    res.status(201).json({ success: true, data: enrichedMessage });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete a message
// @route   DELETE /api/messages/:messageId
// @access  Private
exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    if (message.sender.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this message' });
    }

    const conversationId = message.conversation;

    // Hard delete for simplicity
    await Message.findByIdAndDelete(messageId);

    // Update conversation's lastMessage and lastMessageTime to the new latest message
    const conversation = await Conversation.findById(conversationId);
    let updatedLastMessage = "";
    let updatedLastMessageTime = conversation ? conversation.createdAt : Date.now();

    if (conversation) {
      const latestMsg = await Message.findOne({ conversation: conversationId }).sort({ createdAt: -1 });
      if (latestMsg) {
        updatedLastMessage = latestMsg.text || (latestMsg.fileName ? `📎 ${latestMsg.fileName}` : '');
        updatedLastMessageTime = latestMsg.createdAt;
      }
      conversation.lastMessage = updatedLastMessage;
      conversation.lastMessageTime = updatedLastMessageTime;

      if (Array.isArray(conversation.participants)) {
        if (!conversation.unreadCounts) {
          conversation.unreadCounts = new Map();
        }
        for (const participantId of conversation.participants) {
          const unreadForParticipant = await Message.countDocuments({
            conversation: conversationId,
            sender: { $ne: participantId },
            isRead: false
          });
          conversation.unreadCounts.set(participantId.toString(), unreadForParticipant);
        }
      }

      await conversation.save();
    }

    // Emit via socket
    const io = req.app.get('io');
    if (io) {
      io.to(conversationId.toString()).emit('messageDeleted', {
        messageId,
        conversationId: conversationId.toString(),
        lastMessage: updatedLastMessage,
        lastMessageTime: updatedLastMessageTime
      });
      if (conversation && Array.isArray(conversation.participants)) {
        conversation.participants.forEach(p => {
          io.to(p.toString()).emit('conversationUpdated', {
            conversationId: conversationId.toString(),
            lastMessage: updatedLastMessage,
            lastMessageTime: updatedLastMessageTime
          });
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Message deleted',
      lastMessage: updatedLastMessage,
      lastMessageTime: updatedLastMessageTime
    });
  } catch (error) {
    console.error("Error deleting message:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete an entire conversation and its messages
// @route   DELETE /api/messages/conversation/:conversationId
// @access  Private
exports.deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    if (!conversation.participants.some(p => p.toString() === userId.toString())) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this conversation' });
    }

    await Message.deleteMany({ conversation: conversationId });
    await Conversation.findByIdAndDelete(conversationId);

    const io = req.app.get('io');
    if (io) {
      conversation.participants.forEach(p => {
        io.to(p.toString()).emit('conversationDeleted', conversationId);
      });
    }

    res.status(200).json({ success: true, message: 'Conversation deleted successfully' });
  } catch (error) {
    console.error("Error deleting conversation:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Mark all messages in a conversation as read
// @route   PUT /api/messages/:conversationId/read
// @access  Private
exports.markAsRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user;

    // Update messages
    await Message.updateMany(
      { conversation: conversationId, sender: { $ne: userId }, isRead: false },
      { $set: { isRead: true } }
    );

    // Reset unread count
    const conversation = await Conversation.findById(conversationId);
    if (conversation && conversation.unreadCounts) {
      conversation.unreadCounts.set(userId.toString(), 0);
      await conversation.save();
    }

    // Emit socket event to notify the sender that their messages were read
    const io = req.app.get('io');
    if (io) {
      io.to(conversationId).emit('messagesRead', { conversationId, readBy: userId });
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error marking messages as read:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Mark a message file attachment as downloaded/opened by current user
// @route   PUT /api/messages/file-downloaded/:messageId
// @access  Private
exports.markFileDownloaded = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user;

    const message = await Message.findByIdAndUpdate(
      messageId,
      { $addToSet: { downloadedBy: userId } },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    res.status(200).json({ success: true, downloadedBy: message.downloadedBy });
  } catch (error) {
    console.error("Error marking file as downloaded:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
