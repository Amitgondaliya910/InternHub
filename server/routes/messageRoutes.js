const express = require('express');
const router = express.Router();
const { 
  getConversations, 
  createOrGetConversation, 
  getMessages, 
  sendMessage,
  deleteMessage,
  deleteConversation,
  markAsRead,
  markFileDownloaded
} = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.use(authMiddleware); // All message routes require authentication

const uploadMessageFile = (req, res, next) => {
  upload.single('messageFile')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'File size exceeds the 5MB limit.' });
      }
      return res.status(400).json({ success: false, message: err.message || 'File upload failed.' });
    }
    next();
  });
};

router.get('/conversations', getConversations);
router.post('/conversation', createOrGetConversation);
router.delete('/conversation/:conversationId', deleteConversation);
router.put('/file-downloaded/:messageId', markFileDownloaded);
router.get('/:conversationId', getMessages);
router.post('/:conversationId', uploadMessageFile, sendMessage);
router.put('/:conversationId/read', markAsRead);
router.delete('/:messageId', deleteMessage);

module.exports = router;
