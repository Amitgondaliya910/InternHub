const Joining = require("../models/Joining");
const Application = require("../models/Application");
const Internship = require("../models/Internship");
const Notification = require("../models/Notification");

// @desc    Company shares joining details
// @route   POST /api/joining/share
// @access  Private (Company)
exports.shareJoiningDetails = async (req, res) => {
  try {
    const { applicationId, joiningDate, reportingTime, officeAddress, hrName, companyMobileNo } = req.body;
    const companyId = req.user; // req.user is the ID string from authMiddleware

    const user = await require('../models/User').findById(req.user);
    if (!user || user.role !== "company") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const application = await Application.findById(applicationId).populate("student internship");
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    // Verify company owns internship
    if (application.internship.company.toString() !== companyId.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to manage this application" });
    }

    // Create Joining Details
    const joining = await Joining.create({
      application: applicationId,
      company: companyId,
      student: application.student._id,
      joiningDate,
      reportingTime,
      officeAddress,
      hrName,
      companyMobileNo
    });

    // Update Application Status
    application.status = "Joining Details Shared";
    await application.save();

    // Notify Student
    try {
      const companyProfile = await require('../models/CompanyProfile').findOne({ user: companyId });
      const companyName = companyProfile ? companyProfile.companyName : 'A company';
      await Notification.create({
        user: application.student._id,
        title: "Joining Details Shared",
        message: `${companyName} has shared joining details for ${application.internship.title}.`,
        type: "application_status",
        relatedId: application._id,
        icon: 'bi-envelope-paper-fill',
        colorClass: 'bg-info bg-opacity-10 text-info'
      });
    } catch (notifErr) {
      console.error("Failed to create joining notification for student:", notifErr);
    }

    res.status(201).json({ success: true, data: joining });
  } catch (error) {
    console.error("Error sharing joining details:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Get joining details for a specific application
// @route   GET /api/joining/application/:applicationId
// @access  Private
exports.getJoiningDetails = async (req, res) => {
  try {
    const joining = await Joining.findOne({ application: req.params.applicationId });
    if (!joining) {
      return res.status(404).json({ success: false, message: "Joining details not found" });
    }

    const user = await require('../models/User').findById(req.user);

    // Security check
    if (user && user.role === "student" && joining.student.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }
    if (user && user.role === "company" && joining.company.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    res.status(200).json({ success: true, data: joining });
  } catch (error) {
    console.error("Error fetching joining details:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Student confirms joining
// @route   PUT /api/joining/:id/confirm
// @access  Private (Student)
exports.confirmJoining = async (req, res) => {
  try {
    const joiningId = req.params.id;
    
    const user = await require('../models/User').findById(req.user);
    if (!user || user.role !== "student") {
      return res.status(403).json({ success: false, message: "Only students can confirm joining" });
    }

    const joining = await Joining.findById(joiningId);
    if (!joining) {
      return res.status(404).json({ success: false, message: "Joining details not found" });
    }

    if (joining.student.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    joining.status = "Confirmed";
    joining.confirmedAt = Date.now();
    await joining.save();

    // Update Application
    const application = await Application.findById(joining.application).populate("internship student");
    application.status = "Confirmed Joining";
    await application.save();

    // Notify Company
    try {
      await Notification.create({
        user: application.internship.company,
        title: "Joining Confirmed",
        message: `${application.student?.firstName || 'Student'} has confirmed their joining for ${application.internship.title}.`,
        type: "system",
        relatedId: application._id,
        icon: 'bi-check-circle-fill',
        colorClass: 'bg-success bg-opacity-10 text-success'
      });
    } catch (notifErr) {
      console.error("Failed to create joining notification:", notifErr);
    }

    res.status(200).json({ success: true, data: joining });
  } catch (error) {
    console.error("Error confirming joining:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};