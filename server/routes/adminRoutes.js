const express = require('express');
const router = express.Router();
const { 
  getDashboardData, 
  getActivityHistory, 
  getApplications,
  getApplicationStats,
  getApplicationDetails,
  updateAdminApplicationStatus,
  updateAdminApplicationNotes,
  deleteApplication,
  bulkApplicationActions,
  exportApplications,
  getCompanies,
  toggleCompanyStatus,
  getStudents,
  toggleStudentStatus,
  getInternships,
  getContacts,
  resolveContact
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const { getAnalytics } = require('../controllers/adminAnalyticsController');

// ==========================================
// ADMIN DASHBOARD & ACTIVITY ROUTES
// ==========================================

// @route   GET /api/admin/analytics
// @desc    Get analytics for admin
// @access  Private/Admin
router.get('/analytics', authMiddleware, adminMiddleware, getAnalytics);


// @route   GET /api/admin/dashboard
// @desc    Get stats and recent activity for admin dashboard
// @access  Private/Admin
router.get('/dashboard', authMiddleware, adminMiddleware, getDashboardData);

// @route   GET /api/admin/activity-history
// @desc    Get all activity history for admin with filters
// @access  Private/Admin
router.get('/activity-history', authMiddleware, adminMiddleware, getActivityHistory);

// ==========================================
// ADMIN APPLICATIONS ROUTES
// ==========================================

// @route   GET /api/admin/applications
// @desc    Get all applications with filters, search, sorting, and pagination
// @access  Private/Admin
router.get('/applications', authMiddleware, adminMiddleware, getApplications);

// @route   GET /api/admin/applications/stats
// @desc    Get analytics and summary statistics for applications
// @access  Private/Admin
router.get('/applications/stats', authMiddleware, adminMiddleware, getApplicationStats);

// @route   GET /api/admin/applications/export
// @desc    Export applications dataset formatted for CSV/Excel
// @access  Private/Admin
router.get('/applications/export', authMiddleware, adminMiddleware, exportApplications);

// @route   POST /api/admin/applications/bulk-action
// @desc    Perform bulk actions on applications (bulk status update, bulk delete)
// @access  Private/Admin
router.post('/applications/bulk-action', authMiddleware, adminMiddleware, bulkApplicationActions);

// @route   GET /api/admin/applications/:id
// @desc    Get deeply populated specific application details
// @access  Private/Admin
router.get('/applications/:id', authMiddleware, adminMiddleware, getApplicationDetails);

// @route   PUT /api/admin/applications/:id/status
// @desc    Update/override application status as Admin
// @access  Private/Admin
router.put('/applications/:id/status', authMiddleware, adminMiddleware, updateAdminApplicationStatus);

// @route   PUT /api/admin/applications/:id/notes
// @desc    Update admin notes/remarks on an application
// @access  Private/Admin
router.put('/applications/:id/notes', authMiddleware, adminMiddleware, updateAdminApplicationNotes);

// @route   DELETE /api/admin/applications/:id
// @desc    Delete an application and cleanup associated records
// @access  Private/Admin
router.delete('/applications/:id', authMiddleware, adminMiddleware, deleteApplication);

// ==========================================
// ADMIN COMPANIES ROUTES
// ==========================================

// @route   GET /api/admin/companies
// @desc    Get all companies with their stats
// @access  Private/Admin
router.get('/companies', authMiddleware, adminMiddleware, getCompanies);

// @route   PUT /api/admin/companies/:id/status
// @desc    Suspend or activate a company account
// @access  Private/Admin
router.put('/companies/:id/status', authMiddleware, adminMiddleware, toggleCompanyStatus);

// ==========================================
// ADMIN STUDENTS ROUTES
// ==========================================

// @route   GET /api/admin/students
// @desc    Get all students with their stats
// @access  Private/Admin
router.get('/students', authMiddleware, adminMiddleware, getStudents);

// @route   PUT /api/admin/students/:id/status
// @desc    Suspend or activate a student account
// @access  Private/Admin
router.put('/students/:id/status', authMiddleware, adminMiddleware, toggleStudentStatus);

// ==========================================
// ADMIN INTERNSHIPS ROUTES
// ==========================================

// @route   GET /api/admin/internships
// @desc    Get all internships with their stats
// @access  Private/Admin
router.get('/internships', authMiddleware, adminMiddleware, getInternships);

// ==========================================
// ADMIN CONTACTS ROUTES
// ==========================================

// @route   GET /api/admin/contacts
// @desc    Get all contact messages
// @access  Private/Admin
router.get('/contacts', authMiddleware, adminMiddleware, getContacts);

// @route   PUT /api/admin/contacts/:id/resolve
// @desc    Resolve or reply to a contact message
// @access  Private/Admin
router.put('/contacts/:id/resolve', authMiddleware, adminMiddleware, resolveContact);

module.exports = router;
