const express = require('express');
const router = express.Router();
const { getMyCompanyProfile, getCompanyProfileById, getCompanyDashboard } = require('../controllers/companyController');
const authMiddleware = require('../middleware/authMiddleware');

// @route   GET /api/company/dashboard
// @desc    Get dashboard stats and real data
// @access  Private
router.get('/dashboard', authMiddleware, getCompanyDashboard);

// @route   GET /api/company/profile/me
// @desc    Get logged in company profile
// @access  Private
router.get('/profile/me', authMiddleware, getMyCompanyProfile);

// @route   GET /api/company/profile/:userId
// @desc    Get company profile by user ID
// @access  Public (or semi-public for students)
router.get('/profile/:userId', getCompanyProfileById);
// @route   GET /api/company/export-applicants
// @desc    Export all applicants to CSV
// @access  Private
router.get('/export-applicants', authMiddleware, require('../controllers/companyController').exportApplicantsCSV);

module.exports = router;
