const express = require('express');
const router = express.Router();
const joiningController = require('../controllers/joiningController');
const authMiddleware = require('../middleware/authMiddleware');

// @route   POST /api/joining/share
// @desc    Company shares joining details
// @access  Private (Company only)
router.post('/share', authMiddleware, joiningController.shareJoiningDetails);

// @route   GET /api/joining/application/:applicationId
// @desc    Get joining details for a specific application
// @access  Private
router.get('/application/:applicationId', authMiddleware, joiningController.getJoiningDetails);

// @route   PUT /api/joining/:id/confirm
// @desc    Student confirms joining
// @access  Private (Student only)
router.put('/:id/confirm', authMiddleware, joiningController.confirmJoining);

module.exports = router;
