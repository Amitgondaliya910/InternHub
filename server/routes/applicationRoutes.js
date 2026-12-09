const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getInternshipApplicants, updateApplicationStatus, updateApplicationNotes, updateApplicationStipend } = require('../controllers/applicationController');

// @route   GET /api/applications/internship/:id
// @desc    Get all applicants for a specific internship
// @access  Private (Company)
router.get('/internship/:id', authMiddleware, getInternshipApplicants);

// @route   PUT /api/applications/:id/status
// @desc    Update application status
// @access  Private (Company)
router.put('/:id/status', authMiddleware, updateApplicationStatus);

// @route   PUT /api/applications/:id/notes
// @desc    Update application notes
// @access  Private (Company)
router.put('/:id/notes', authMiddleware, updateApplicationNotes);

// @route   PUT /api/applications/:id/pay-stipend
// @desc    Pay stipend to student
// @access  Private (Company)
router.put('/:id/pay-stipend', authMiddleware, updateApplicationStipend);

module.exports = router;
