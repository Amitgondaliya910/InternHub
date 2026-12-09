const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// @route   POST /api/tasks/assign
// @desc    Assign a task to an accepted application
// @access  Private (Company only)
router.post('/assign', authMiddleware, taskController.assignTask);

// @route   GET /api/tasks/application/:applicationId
// @desc    Get task for a specific application
// @access  Private
router.get('/application/:applicationId', authMiddleware, taskController.getTaskByApplication);

// @route   PUT /api/tasks/:id/submit
// @desc    Student submits the assigned task
// @access  Private (Student only)
router.put('/:id/submit', authMiddleware, upload.single('submissionFile'), taskController.submitTask);

// @route   PUT /api/tasks/:id/complete
// @desc    Company reviews and marks the task as completed
// @access  Private (Company only)
router.put('/:id/complete', authMiddleware, taskController.completeTask);

// @route   PUT /api/tasks/:id/request-changes
// @desc    Company requests changes to the task submission
// @access  Private (Company only)
router.put('/:id/request-changes', authMiddleware, taskController.requestChanges);

module.exports = router;
