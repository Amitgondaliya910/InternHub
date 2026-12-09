const express = require("express");
const router = express.Router();
const { createInternship, getCompanyInternships, updateInternshipStatus, deleteInternship, extendDeadline, getInternshipById, updateInternship, getPublicInternships, getFeaturedInternships, getUniqueCategories, getSimilarInternships } = require("../controllers/internshipController");
const authMiddleware = require("../middleware/authMiddleware");

// @route   GET /api/internships/categories
// @desc    Get all unique categories
// @access  Public
router.get("/categories", getUniqueCategories);

// @route   GET /api/internships
// @desc    Get all public active internships
// @access  Public
router.get("/", getPublicInternships);

// @route   GET /api/internships/featured
// @desc    Get featured active internships
// @access  Public
router.get("/featured", getFeaturedInternships);

// @route   POST /api/internships
// @desc    Create a new internship
// @access  Private
router.post("/", authMiddleware, createInternship);

// @route   GET /api/internships/company
// @desc    Get all internships for the logged-in company
// @access  Private
router.get("/company", authMiddleware, getCompanyInternships);

// @route   PUT /api/internships/:id/status
// @desc    Update internship status
// @access  Private
router.put("/:id/status", authMiddleware, updateInternshipStatus);

// @route   PUT /api/internships/:id/extend
// @desc    Extend internship deadline
// @access  Private
router.put("/:id/extend", authMiddleware, extendDeadline);

// @route   DELETE /api/internships/:id
// @desc    Delete an internship
// @access  Private
router.delete("/:id", authMiddleware, deleteInternship);

// @route   GET /api/internships/:id/similar
// @desc    Get similar internships
// @access  Public
router.get("/:id/similar", getSimilarInternships);

// @route   GET /api/internships/:id
// @desc    Get a single internship by id
// @access  Public
router.get("/:id", getInternshipById);

// @route   PUT /api/internships/:id
// @desc    Update a single internship by id
// @access  Private
router.put("/:id", authMiddleware, updateInternship);

module.exports = router;
