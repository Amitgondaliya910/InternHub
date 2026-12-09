const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getNotifications, markAsRead } = require('../controllers/notificationController');

// All routes require authentication
router.use(authMiddleware);

router.get('/', getNotifications);
router.put('/read', markAsRead);

module.exports = router;
