//it is only Map Not Logic, it is only for routing the request to the controller function

const express = require('express');
const router = express.Router();
// Import controller functions (the logic)
const { registerStudent, registerCompany, login, completeStudentProfile, completeCompanyProfile, changePassword, forgotPassword } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
// Import validation rules
const { validateRegister, validateLogin, validateRequest } = require('../middleware/authValidation');

// @route   POST /api/auth/register/student
// @desc    Register a new student
// @access  Public (Anyone can access this route)
// The request goes through: Route -> validateRegister (rules) -> validateRequest (checks for errors) -> registerStudent (logic)
router.post('/register/student', validateRegister, validateRequest, registerStudent);

// @route   POST /api/auth/register/company
// @desc    Register a new company
// @access  Public
router.post('/register/company', validateRegister, validateRequest, registerCompany);

// @route   POST /api/auth/login
// @desc    Authenticate user & get token (Login)
// @access  Public
router.post('/login', validateLogin, validateRequest, login);

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', forgotPassword);

// @route   PUT /api/auth/complete-profile/student
// @desc    Complete student profile
// @access  Private
router.put('/complete-profile/student', authMiddleware, upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'resume', maxCount: 1 }]), completeStudentProfile);

// @route   PUT /api/auth/complete-profile/company
// @desc    Complete company profile
// @access  Private
router.put('/complete-profile/company', authMiddleware, upload.fields([{ name: 'logo', maxCount: 1 }]), completeCompanyProfile);

// @route   PUT /api/auth/change-password
// @desc    Change user password
// @access  Private
router.put('/change-password', authMiddleware, changePassword);

// Export the router so it can be used in server.js
module.exports = router;
