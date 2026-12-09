const Task = require('../models/Task');
const Application = require('../models/Application');
const Internship = require('../models/Internship');

// @desc    Assign a task to an accepted application
// @route   POST /api/tasks/assign
// @access  Private (Company)
exports.assignTask = async (req, res) => {
  try {
    const { applicationId, title, description, workMode } = req.body;
    
    const application = await Application.findById(applicationId).populate('internship');
    
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.internship.company.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (application.status !== 'Accepted' && application.status !== 'Internship In Progress' && application.status !== 'Confirmed Joining') {
      return res.status(400).json({ success: false, message: 'Task can only be assigned to Accepted or In Progress applications' });
    }

    // Check if task already exists
    const existingTask = await Task.findOne({ application: applicationId });
    if (existingTask) {
      return res.status(400).json({ success: false, message: 'Task is already assigned to this application' });
    }

    const task = new Task({
      application: applicationId,
      internship: application.internship._id,
      student: application.student,
      company: req.user,
      title,
      description,
      workMode: workMode || 'Not Specified',
      status: 'Assigned'
    });

    await task.save();

    // Update application status
    application.status = 'Task Assigned';
    await application.save();

    res.status(201).json({ success: true, message: 'Task Assigned Successfully', data: task });
  } catch (error) {
    console.error("Assign Task error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get task for a specific application
// @route   GET /api/tasks/application/:applicationId
// @access  Private
exports.getTaskByApplication = async (req, res) => {
  try {
    const task = await Task.findOne({ application: req.params.applicationId });
    if (!task) {
      return res.status(200).json({ success: true, data: null });
    }
    res.status(200).json({ success: true, data: task });
  } catch (error) {
    console.error("Get Task error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Student submits the assigned task
// @route   PUT /api/tasks/:id/submit
// @access  Private (Student)
exports.submitTask = async (req, res) => {
  try {
    const { submissionLink, submissionNotes } = req.body;
    let submissionFile = null;

    if (req.file) {
      submissionFile = `/uploads/${req.file.filename}`;
    }
    
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.student.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    task.submissionLink = submissionLink;
    task.submissionNotes = submissionNotes;
    if (submissionFile) task.submissionFile = submissionFile;
    task.companyFeedback = ""; // Clear any previous feedback when resubmitting
    task.status = 'Submitted';
    task.submittedAt = new Date();
    await task.save();

    const application = await Application.findById(task.application);
    if (application) {
      application.status = 'Task Submitted';
      await application.save();
    }

    // Notify the company
    try {
      const Notification = require('../models/Notification');
      const StudentProfile = require('../models/StudentProfile');
      const profile = await StudentProfile.findOne({ user: req.user });
      const studentName = profile ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim() : 'A student';
      
      await Notification.create({
        user: task.company,
        title: 'Task Submitted',
        message: `${studentName || 'A student'} has submitted the assigned task.`,
        type: 'system',
        relatedId: task.application,
        icon: 'bi-file-earmark-check-fill',
        colorClass: 'bg-warning bg-opacity-10 text-warning'
      });
    } catch (notifErr) {
      console.error("Failed to create task notification:", notifErr);
    }

    res.status(200).json({ success: true, message: 'Task Submitted Successfully', data: task });
  } catch (error) {
    console.error("Submit Task error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Company reviews and marks the task as completed
// @route   PUT /api/tasks/:id/complete
// @access  Private (Company)
exports.completeTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.company.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    task.status = 'Completed';
    task.completedAt = new Date();
    await task.save();

    const application = await Application.findById(task.application);
    if (application) {
      application.status = 'Completed';
      await application.save();
    }

    res.status(200).json({ success: true, message: 'Task marked as Completed', data: task });
  } catch (error) {
    console.error("Complete Task error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Company requests changes to the task submission
// @route   PUT /api/tasks/:id/request-changes
// @access  Private (Company)
exports.requestChanges = async (req, res) => {
  try {
    const { feedback } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.company.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    task.status = 'Assigned';
    task.companyFeedback = feedback;
    // Clear submission details so student can submit again, or keep them?
    // Often it's better to keep them so the student sees what they submitted.
    await task.save();

    const application = await Application.findById(task.application);
    if (application) {
      application.status = 'Task Assigned';
      await application.save();
    }

    res.status(200).json({ success: true, message: 'Changes requested successfully', data: task });
  } catch (error) {
    console.error("Request Changes error:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
