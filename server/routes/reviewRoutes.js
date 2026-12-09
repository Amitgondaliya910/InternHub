const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const authMiddleware = require('../middleware/authMiddleware');

// @route   POST /api/reviews/submit
// @desc    Submit a review for a completed internship
// @access  Private (Student)
router.post('/submit', authMiddleware, reviewController.submitReview);

// @route   POST /api/reviews/company-submit
// @desc    Company submits a review for a student
// @access  Private (Company)
router.post('/company-submit', authMiddleware, reviewController.companySubmitReview);

// @route   GET /api/reviews/company/:companyId
// @desc    Get all reviews for a company
// @access  Public
router.get('/company/:companyId', reviewController.getCompanyReviews);

module.exports = router;
