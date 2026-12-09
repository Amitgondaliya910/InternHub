const Review = require('../models/Review');
const Application = require('../models/Application');

// @desc    Submit a review for a completed internship
// @route   POST /api/reviews/submit
// @access  Private (Student)
exports.submitReview = async (req, res) => {
  try {
    const { applicationId, rating, feedback } = req.body;

    const application = await Application.findById(applicationId).populate('internship');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.student.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (application.status !== 'Completed') {
      return res.status(400).json({ success: false, message: 'Can only review completed internships' });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ application: applicationId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'Review already submitted' });
    }

    const review = new Review({
      application: applicationId,
      internship: application.internship._id,
      student: req.user,
      company: application.internship.company,
      reviewerRole: 'Student',
      rating,
      feedback
    });

    await review.save();

    res.status(201).json({ success: true, message: 'Thank you for your feedback.', data: review });
  } catch (error) {
    console.error("Submit Review error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all reviews for a company
// @route   GET /api/reviews/company/:companyId
// @access  Public
exports.getCompanyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ company: req.params.companyId, reviewerRole: 'Student' }).populate('student', 'email');
    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    console.error("Get Company Reviews error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Submit a review for a student
// @route   POST /api/reviews/company-submit
// @access  Private (Company)
exports.companySubmitReview = async (req, res) => {
  try {
    const { applicationId, rating, feedback } = req.body;

    const application = await Application.findById(applicationId).populate('internship');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.internship.company.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (application.status !== 'Completed' && application.status !== 'Closed') {
      return res.status(400).json({ success: false, message: 'Can only review completed internships' });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ application: applicationId, reviewerRole: 'Company' });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'Review already submitted' });
    }

    const review = new Review({
      application: applicationId,
      internship: application.internship._id,
      student: application.student,
      company: req.user,
      reviewerRole: 'Company',
      rating,
      feedback
    });

    await review.save();

    // Move to Closed if company submitted review
    application.status = 'Closed';
    await application.save();

    res.status(201).json({ success: true, message: 'Student reviewed successfully.', data: review });
  } catch (error) {
    console.error("Company Submit Review error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
