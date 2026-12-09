const express = require('express');
const router = express.Router();
const { toggleSaveInternship, getSavedInternships, getAppliedInternships, getRecommendedInternships, applyForInternship, getStudentDashboardStats } = require('../controllers/studentController');
const authMiddleware = require('../middleware/authMiddleware');

// Get student dashboard stats
router.get('/dashboard-stats', authMiddleware, getStudentDashboardStats);

// Toggle save internship
router.post('/internships/:id/save', authMiddleware, toggleSaveInternship);

// Apply for internship
router.post('/internships/:id/apply', authMiddleware, applyForInternship);

// Get saved internships
router.get('/internships/saved', authMiddleware, getSavedInternships);

// Get applied internships
router.get('/internships/applied', authMiddleware, getAppliedInternships);

// Get recommended internships
router.get('/internships/recommended', authMiddleware, getRecommendedInternships);

const upload = require('../middleware/upload');
const { updateResume, deleteResume, getMyProfile, getStudentProfileById, getMyApplications, withdrawApplication } = require('../controllers/studentController');

// Upload/Update Resume
router.post('/resume', authMiddleware, upload.single('resume'), updateResume);

// Delete Resume
router.delete('/resume', authMiddleware, deleteResume);

// Get student's own profile
router.get('/profile/me', authMiddleware, getMyProfile);

// Get student profile by user ID (Accessible by employers/companies to view applicant profile)
router.get('/profile/:userId', authMiddleware, getStudentProfileById);

// Get detailed applications for the student
router.get('/applications', authMiddleware, getMyApplications);

// Withdraw application
router.put('/applications/:id/withdraw', authMiddleware, withdrawApplication);

module.exports = router;
