const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const Internship = require('../models/Internship');

// @desc    Get all applicants for a specific internship
// @route   GET /api/applications/internship/:id
// @access  Private (Company only)
exports.getInternshipApplicants = async (req, res) => {
  try {
    const internshipId = req.params.id;

    // Verify internship exists and belongs to company
    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    if (internship.company.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view these applicants' });
    }

    // Find all applications for this internship
    const applications = await Application.find({ internship: internshipId })
      .populate('student', 'email') // get basic user info if needed
      .sort({ matchScore: -1, appliedAt: -1 });

    // Format the applications to match what the frontend expects
    const formattedApplicants = [];
    
    for (const app of applications) {
      if (!app.student) continue;
      
      // Find the student's full profile
      const studentProfile = await StudentProfile.findOne({ user: app.student._id });
      
      // Even if studentProfile is missing, we must show the applicant
      const profile = studentProfile || {};
      
      // Calculate a mock relative time for appliedAt like "2 hours ago" or "1 day ago"
      const appliedDate = new Date(app.appliedAt);
      const now = new Date();
      const diffMs = now - appliedDate;
      const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
      let timeString = `${diffHrs} hours ago`;
      if (diffHrs >= 24) {
        timeString = `${Math.floor(diffHrs / 24)} days ago`;
      } else if (diffHrs === 0) {
        timeString = "Just now";
      }

      formattedApplicants.push({
        id: app._id.toString(),
        student: {
          userId: app.student._id.toString(),
          firstName: profile.firstName || 'Unknown',
          lastName: profile.lastName || 'Student',
          collegeName: profile.collegeName || 'Unknown College',
          degree: profile.degree || 'Degree N/A',
          location: profile.city && profile.state ? `${profile.city}, ${profile.state}` : profile.city || 'Location N/A',
          year: profile.currentYear || 'N/A',
          experience: profile.experience || 'Fresher',
          skills: profile.skills || [],
          hasResume: !!profile.resume,
          resumeUrl: profile.resume || null,
          profilePhoto: profile.profilePhoto || null
        },
        status: (app.status === 'Applied') ? 'New' : (app.status || 'New'),
        matchScore: app.matchScore || 0,
        matchDetails: app.matchDetails || null,
        notes: app.notes || "",
        appliedAt: timeString,
        rawAppliedAt: app.appliedAt,
        rawUpdatedAt: app.updatedAt,
        stipendStatus: app.stipendStatus,
        stipendPaidAt: app.stipendPaidAt,
        stipendAmountPaid: app.stipendAmountPaid
      });
    }

    res.status(200).json({ success: true, data: formattedApplicants });
  } catch (error) {
    console.error("Error fetching applicants:", error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private (Company only)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "New", "Applied", "Under Review", "Interview", "Shortlisted", 
      "Accepted", "Rejected", "Withdrawn", "Task Assigned", 
      "Task Submitted", "Joining Details Shared", "Confirmed Joining", 
      "Internship In Progress", "Completed", "Closed"
    ];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Ensure the user updating it is the company that posted the internship
    const internship = await Internship.findById(application.internship);
    if (!internship || internship.company.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this application' });
    }

    application.status = status;

    const now = new Date();
    if (status === 'Shortlisted') application.shortlistedAt = now;
    else if (status === 'Accepted') application.acceptedAt = now;
    else if (status === 'Rejected') application.rejectedAt = now;
    else if (status === 'Interview' || status === 'Under Review') application.reviewedAt = now;

    await application.save();

    // Check if we need to update internship status to Full or Posted
    if (internship.openings > 0 && (internship.status === 'Posted' || internship.status === 'Full')) {
      const occupiedStatuses = [
        'Accepted', 'Task Assigned', 'Task Submitted', 'Joining Details Shared', 
        'Confirmed Joining', 'Internship In Progress', 'Completed', 'Closed'
      ];
      
      const occupiedCount = await Application.countDocuments({
        internship: internship._id,
        status: { $in: occupiedStatuses }
      });

      if (occupiedCount >= internship.openings && internship.status === 'Posted') {
        internship.status = 'Full';
        await internship.save();
      } else if (occupiedCount < internship.openings && internship.status === 'Full') {
        internship.status = 'Posted';
        await internship.save();
      }
    }

    // Create Notification for the student
    try {
      const Notification = require('../models/Notification');
      const CompanyProfile = require('../models/CompanyProfile');
      const companyProfile = await CompanyProfile.findOne({ user: req.user });
      const companyName = companyProfile ? companyProfile.companyName : 'A company';
      
      let icon = 'bi-bell';
      let colorClass = 'bg-primary bg-opacity-10 text-primary';
      
      if (status === 'Shortlisted') {
        icon = 'bi-star-fill';
        colorClass = 'bg-warning bg-opacity-10 text-warning';
      } else if (status === 'Accepted') {
        icon = 'bi-check-circle-fill';
        colorClass = 'bg-success bg-opacity-10 text-success';
      } else if (status === 'Rejected') {
        icon = 'bi-x-circle-fill';
        colorClass = 'bg-danger bg-opacity-10 text-danger';
      } else if (status === 'Under Review' || status === 'Interview') {
        icon = 'bi-eye';
        colorClass = 'bg-info bg-opacity-10 text-info';
      }

      await Notification.create({
        user: application.student,
        title: 'Application Update',
        message: `${companyName} updated your application status to ${status}`,
        type: 'application_status',
        relatedId: application._id,
        icon,
        colorClass
      });
    } catch (notifErr) {
      console.error("Error creating notification:", notifErr);
      // Don't fail the request if notification fails
    }

    res.status(200).json({ success: true, data: application });
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Update application notes
// @route   PUT /api/applications/:id/notes
// @access  Private (Company only)
exports.updateApplicationNotes = async (req, res) => {
  try {
    const applicationId = req.params.id;
    const { notes } = req.body;

    const application = await Application.findById(applicationId).populate('internship');
    
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.internship.company.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this application' });
    }

    application.notes = notes;
    await application.save();

    res.status(200).json({ success: true, data: application });
  } catch (error) {
    console.error("Error updating notes:", error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Pay stipend to student
// @route   PUT /api/applications/:id/pay-stipend
// @access  Private (Company only)
exports.updateApplicationStipend = async (req, res) => {
  try {
    const applicationId = req.params.id;
    const { amount } = req.body;

    const application = await Application.findById(applicationId).populate('internship');
    
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.internship.company.toString() !== req.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this application' });
    }

    if (application.status !== 'Completed' && application.status !== 'Closed') {
      return res.status(400).json({ success: false, message: 'Internship must be completed to pay stipend' });
    }

    if (application.stipendStatus === 'Paid') {
      return res.status(400).json({ success: false, message: 'Stipend has already been paid' });
    }

    application.stipendStatus = 'Paid';
    application.stipendPaidAt = new Date();
    application.stipendAmountPaid = amount || application.internship.stipendAmount || 0;

    await application.save();

    res.status(200).json({ success: true, message: 'Stipend paid successfully', data: application });
  } catch (error) {
    console.error("Error paying stipend:", error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
