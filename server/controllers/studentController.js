const mongoose = require('mongoose');
const StudentProfile = require('../models/StudentProfile');
const Internship = require('../models/Internship');
const Application = require('../models/Application');

// @desc Toggle save internship
// @route POST /api/student/internships/:id/save
exports.toggleSaveInternship = async (req, res) => {
  try {
    const userId = req.user;
    const internshipId = req.params.id;

    let profile = await StudentProfile.findOne({ user: userId });
    if (!profile) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const isSaved = profile.savedInternships.some(id => id.toString() === internshipId);
    if (isSaved) {
      profile.savedInternships = profile.savedInternships.filter(id => id.toString() !== internshipId);
    } else {
      profile.savedInternships.push(internshipId);
    }

    await profile.save();
    res.status(200).json({ success: true, isSaved: !isSaved, message: isSaved ? 'Removed from saved' : 'Internship saved' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Get saved internships
// @route GET /api/student/internships/saved
exports.getSavedInternships = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user });
    if (!profile) return res.status(200).json({ success: true, data: [] });
    res.status(200).json({ success: true, data: profile.savedInternships });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Get applied internships
// @route GET /api/student/internships/applied
exports.getAppliedInternships = async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user });
    const appliedData = applications.map(app => ({
      internshipId: app.internship.toString(),
      status: app.status
    }));
    res.status(200).json({ success: true, data: appliedData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Get recommended internships
// @route GET /api/student/internships/recommended
exports.getRecommendedInternships = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user });
    if (!profile) return res.status(200).json({ success: true, data: [] });

    // Fetch all active internships
    const allActive = await Internship.find({
      status: 'Posted',
      $or: [
        { applicationDeadline: { $gte: new Date() } },
        { applicationDeadline: null },
        { applicationDeadline: { $exists: false } }
      ]
    });

    const studentSkills = (profile.skills || []).map(s => s.toLowerCase().trim());
    const studentDegree = (profile.degree || '').toLowerCase().trim();
    const studentBranch = (profile.branch || '').toLowerCase().trim();
    const studentPreferredType = (profile.preferredType || '').toLowerCase().trim();
    const studentCity = (profile.city || '').toLowerCase().trim();
    const studentExp = (profile.experience || 'Fresher').toLowerCase().trim();

    const scoredInternships = allActive.map(internship => {
      let score = 0;

      // 1. Skills Match - 40%
      const internshipSkills = (internship.skills || []).map(s => s.toLowerCase().trim());
      if (internshipSkills.length > 0) {
        const matched = internshipSkills.filter(s => studentSkills.includes(s)).length;
        score += (matched / internshipSkills.length) * 40;
      } else if (studentSkills.length > 0) {
        score += 20; // Default points if no specific skills required
      }

      // 2. Category Match - 20%
      const iCategory = (internship.category || '').toLowerCase().trim();
      const iCourses = (internship.eligibleCourses || []).map(c => c.toLowerCase().trim());
      
      let categoryMatched = false;
      if (iCategory && (studentDegree.includes(iCategory) || studentBranch.includes(iCategory) || iCategory.includes(studentBranch))) {
        categoryMatched = true;
      }
      if (iCourses.some(c => c.includes(studentDegree) || studentDegree.includes(c))) {
        categoryMatched = true;
      }
      if (categoryMatched) score += 20;

      // 3. Work Type Match - 15%
      const iWorkType = (internship.workType || '').toLowerCase().trim();
      if (studentPreferredType && studentPreferredType === iWorkType) {
        score += 15;
      } else if (!studentPreferredType) {
        score += 7.5; 
      }

      // 4. Location Match - 10%
      const iLoc = (internship.location || '').toLowerCase().trim();
      if (iWorkType === 'remote') {
        score += 10;
      } else if (studentCity && iLoc && (iLoc.includes(studentCity) || studentCity.includes(iLoc))) {
        score += 10;
      }

      // 5. Experience Match - 5%
      const iExp = (internship.experience || 'Fresher').toLowerCase().trim();
      if (iExp === studentExp) {
        score += 5;
      } else if (studentExp !== 'fresher' && iExp === 'fresher') {
        score += 5; 
      }

      // 6. Duration Match - 5%
      score += 5; 

      // 7. Freshness - 5%
      const diffTime = new Date() - new Date(internship.createdAt);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays <= 3) score += 5;
      else if (diffDays <= 7) score += 3;
      else if (diffDays <= 14) score += 1;

      return { id: internship._id.toString(), score: Math.round(score) };
    });

    // Score 50-100 -> Show in Recommended tab
    const finalRecommended = scoredInternships
      .filter(item => item.score >= 50)
      .sort((a, b) => b.score - a.score);

    res.status(200).json({ success: true, data: finalRecommended });
  } catch (error) {
    console.error("Error generating recommendations:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Apply for an internship
// @route POST /api/student/internships/:id/apply
exports.applyForInternship = async (req, res) => {
  try {
    const studentId = req.user;
    const internshipId = req.params.id;

    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    const User = require('../models/User');
    const companyUser = await User.findById(internship.company);
    if (companyUser && companyUser.status !== 'active') {
      return res.status(400).json({ success: false, message: 'The company for this internship is currently not accepting applications' });
    }

    if (internship.status === 'Full') {
      return res.status(400).json({ success: false, message: 'This internship is currently full and not accepting new applications' });
    }

    if (internship.status !== 'Posted') {
      return res.status(400).json({ success: false, message: 'This internship is no longer accepting applications' });
    }

    if (internship.applicationDeadline && new Date(internship.applicationDeadline) < new Date()) {
      return res.status(400).json({ success: false, message: 'The application deadline for this internship has passed' });
    }

    // Check if profile is complete (basic check, can be expanded)
    const profile = await StudentProfile.findOne({ user: studentId });
    if (!profile || !profile.resume) {
      return res.status(400).json({ success: false, message: 'Please upload a resume before applying' });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({ student: studentId, internship: internshipId });
    if (existingApplication) {
      return res.status(400).json({ success: false, message: 'You have already applied for this internship' });
    }

    // --- MATCH SCORE CALCULATION ---
    let skillsScore = 0;
    let matchedSkills = [];
    let missingSkills = [];
    const internshipSkills = (internship.skills || []).map(s => s.toLowerCase().trim());
    const studentSkills = (profile.skills || []).map(s => s.toLowerCase().trim());

    if (internshipSkills.length === 0) {
      skillsScore = 60; // Max points if no specific skills required
    } else {
      matchedSkills = internshipSkills.filter(s => studentSkills.includes(s));
      missingSkills = internshipSkills.filter(s => !studentSkills.includes(s));
      skillsScore = (matchedSkills.length / internshipSkills.length) * 60;
    }

    let degreeScore = 0;
    const eligibleCourses = (internship.eligibleCourses || []).map(c => c.toLowerCase().trim());
    const studentDegree = (profile.degree || '').toLowerCase().trim();
    if (eligibleCourses.length === 0 || eligibleCourses.includes(studentDegree)) {
      degreeScore = 15;
    }

    let locationScore = 0;
    const workType = (internship.workType || '').toLowerCase();
    const internshipLoc = (internship.location || '').toLowerCase();
    const studentCity = (profile.city || '').toLowerCase();

    if (workType === 'remote') {
      locationScore = 10;
    } else if (internshipLoc.includes(studentCity) || studentCity.includes(internshipLoc)) {
      locationScore = 10;
    }

    let profileScore = ((profile.profileCompletion || 0) / 100) * 15;

    const totalScore = Math.round(skillsScore + degreeScore + locationScore + profileScore);
    const application = new Application({
      student: studentId,
      internship: internshipId,
      status: 'Applied',
      matchScore: totalScore,
      matchDetails: {
        scoreBreakdown: {
          skills: Math.round(skillsScore),
          degree: degreeScore,
          location: locationScore,
          profile: Math.round(profileScore)
        },
        matchedSkills: internship.skills?.filter(s => studentSkills.includes(s.toLowerCase().trim())) || [],
        missingSkills: internship.skills?.filter(s => !studentSkills.includes(s.toLowerCase().trim())) || []
      }
    });

    await application.save();

    // Increment applicationsCount in the Internship model
    await Internship.findByIdAndUpdate(internshipId, { $inc: { applicationsCount: 1 } });

    // Log the activity
    const ActivityLog = require('../models/ActivityLog');
    const Notification = require('../models/Notification');
    
    try {
      await ActivityLog.create({
        type: 'APPLICATION_SUBMITTED',
        actor: studentId,
        relatedId: application._id,
        title: 'New application submitted',
        description: `Student applied for internship "${internship.title}".`
      });

      const studentName = profile ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim() : 'A student';
      await Notification.create({
        user: internship.company,
        title: 'New Application Received',
        message: `New application received for ${internship.title} from ${studentName || 'A student'}`,
        type: 'system',
        relatedId: application._id,
        icon: 'bi-person-plus',
        colorClass: 'bg-primary bg-opacity-10 text-primary'
      });
    } catch (logErr) {
      console.error("Failed to log activity or create notification:", logErr.message);
    }

    res.status(201).json({ success: true, message: 'Application submitted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update student resume
// @route   POST /api/student/resume
exports.updateResume = async (req, res) => {
  try {
    const studentId = req.user;
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No resume file provided' });
    }

    const resumePath = req.file.path.replace(/\\/g, '/');
    let profile = await StudentProfile.findOne({ user: studentId });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Manually calculate score to bypass any save() hooks crashing
    let profileScore = 0;
    if (profile.profilePhoto) profileScore += 2;
    if (resumePath) profileScore += 2; // the new resume
    if (profile.bio && typeof profile.bio === 'string' && profile.bio.trim().length > 20) profileScore += 2;
    if (profile.skills && Array.isArray(profile.skills) && profile.skills.length >= 3) profileScore += 2;
    if (profile.mobile && profile.city && profile.state) profileScore += 2;

    const profileCompletion = profileScore * 10;

    await StudentProfile.findOneAndUpdate(
      { user: studentId },
      { $set: { resume: resumePath, profileCompletion: profileCompletion } },
      { new: true, runValidators: false }
    );

    res.status(200).json({ success: true, message: 'Resume uploaded successfully', resumeUrl: resumePath });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message || 'Server error', error: error.toString() });
  }
};

// @desc    Delete student resume
// @route   DELETE /api/student/resume
exports.deleteResume = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    // Manually calculate score to bypass any save() hooks crashing
    let profileScore = 0;
    if (profile.profilePhoto) profileScore += 2;
    // resume is now empty
    if (profile.bio && typeof profile.bio === 'string' && profile.bio.trim().length > 20) profileScore += 2;
    if (profile.skills && Array.isArray(profile.skills) && profile.skills.length >= 3) profileScore += 2;
    if (profile.mobile && profile.city && profile.state) profileScore += 2;

    const profileCompletion = profileScore * 10;

    await StudentProfile.findOneAndUpdate(
      { user: req.user },
      { $set: { resume: "", profileCompletion: profileCompletion } },
      { new: true, runValidators: false }
    );

    res.status(200).json({ success: true, message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error', error: error.toString() });
  }
};

// @desc Get student's own profile
// @route GET /api/student/profile/me
exports.getMyProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user }).populate('user', 'email name status');

    if (!profile) {
      return res.status(200).json({ success: true, data: null });
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    console.error("Error fetching my profile:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Get student profile by user ID
// @route GET /api/student/profile/:userId
exports.getStudentProfileById = async (req, res) => {
  try {
    const userId = req.params.userId;
    const profile = await StudentProfile.findOne({ user: userId }).populate('user', 'email name status');

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    // Tracking profile views
    if (req.user && req.user.toString() !== userId.toString()) {
      // Find the user making the request to ensure they are a company
      const viewerUser = await require('../models/User').findById(req.user);
      if (viewerUser && viewerUser.role === 'company') {
        // Check if viewed today by this company
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const hasViewedToday = profile.profileViews.some(view =>
          view.viewer &&
          view.viewer.toString() === req.user.toString() &&
          new Date(view.viewedAt) >= today &&
          new Date(view.viewedAt) < tomorrow
        );

        if (!hasViewedToday) {
          profile.profileViews.push({
            viewer: req.user,
            viewedAt: new Date()
          });
          await profile.save();
        }
      }
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    console.error("Error fetching student profile:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Get detailed applications for the student
// @route GET /api/student/applications
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user })
      .populate('internship')
      .sort({ createdAt: -1 });

    const formattedApplications = await Promise.all(applications.map(async (app) => {
      // Find company profile for the internship
      const companyProfile = await require('../models/CompanyProfile').findOne({ user: app.internship.company });

      const appliedDate = new Date(app.createdAt);
      const now = new Date();
      const diffMs = now - appliedDate;
      const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
      let timeString = `${diffHrs} hours ago`;
      if (diffHrs >= 24) {
        timeString = `${Math.floor(diffHrs / 24)} days ago`;
      } else if (diffHrs === 0) {
        timeString = "Just now";
      }

      return {
        id: app._id,
        internshipId: app.internship._id,
        title: app.internship.title,
        category: app.internship.category || '',
        skills: app.internship.skills || [],
        workType: app.internship.workType,
        location: app.internship.location,
        hybridOnsiteDays: app.internship.hybridOnsiteDays,
        hybridRemoteDays: app.internship.hybridRemoteDays,
        hybridScheType: app.internship.hybridScheType,
        stipend: app.internship.stipend || (app.internship.stipendType === 'unpaid' ? 'Unpaid' : (app.internship.stipendAmount ? `₹${app.internship.stipendAmount}/month` : 'Unpaid')),
        duration: app.internship.duration,
        companyName: companyProfile ? companyProfile.companyName : "Unknown Company",
        companyLogo: companyProfile ? companyProfile.logo : null,
        companyId: companyProfile ? companyProfile.user : null,
        status: app.status,
        matchScore: app.matchScore || 0,
        matchDetails: app.matchDetails || null,
        expectedJoining: app.expectedJoining || "Immediately",
        appliedAt: timeString, // Kept for backwards compatibility
        rawAppliedAt: app.createdAt,
        rawUpdatedAt: app.updatedAt,
        stipendStatus: app.stipendStatus,
        stipendPaidAt: app.stipendPaidAt,
        stipendAmountPaid: app.stipendAmountPaid
      };
    }));

    res.status(200).json({ success: true, data: formattedApplications });
  } catch (error) {
    console.error("Error fetching my applications:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Withdraw from an application
// @route PUT /api/student/applications/:id/withdraw
exports.withdrawApplication = async (req, res) => {
  try {
    const applicationId = req.params.id;
    const studentId = req.user;

    const application = await Application.findOne({ _id: applicationId, student: studentId });
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (['Accepted', 'Rejected', 'Withdrawn'].includes(application.status)) {
      return res.status(400).json({ success: false, message: `Cannot withdraw. Application is already ${application.status}.` });
    }

    application.status = 'Withdrawn';
    application.withdrawnAt = new Date();
    await application.save();

    // Decrement applicationsCount in the Internship model
    if (application.internship) {
      await Internship.findByIdAndUpdate(application.internship, { $inc: { applicationsCount: -1 } });
    }

    res.status(200).json({ success: true, message: 'Successfully withdrawn from the application' });
  } catch (error) {
    console.error("Error withdrawing application:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Get student dashboard statistics
// @route GET /api/student/dashboard-stats
exports.getStudentDashboardStats = async (req, res) => {
  try {
    const studentId = req.user;

    // Fetch profile for user details
    const profile = await StudentProfile.findOne({ user: studentId }).populate('user', 'email');

    // Fetch all applications for the student
    const applications = await Application.find({ student: studentId }).populate('internship');

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const twoMonthsAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Applied
    const totalApplied = applications.length;
    const appliedThisWeek = applications.filter(app => app.createdAt >= oneWeekAgo).length;
    const appliedLastWeek = applications.filter(app => app.createdAt >= twoWeeksAgo && app.createdAt < oneWeekAgo).length;
    const appliedTrend = appliedThisWeek - appliedLastWeek;

    // Pending (Status: Applied, Under Review)
    const pendingApps = applications.filter(app => ['Applied', 'Under Review', 'Interview', 'New'].includes(app.status));
    const pendingCount = pendingApps.length;
    const pendingThisWeek = pendingApps.filter(app => app.createdAt >= oneWeekAgo).length;
    const pendingLastWeek = pendingApps.filter(app => app.createdAt >= twoWeeksAgo && app.createdAt < oneWeekAgo).length;
    const pendingTrend = pendingThisWeek - pendingLastWeek;

    // Shortlisted (We only count exactly 'Shortlisted' as the Shortlisted metric, but we could group it. Let's just group Accepted for now since it's the final stage metric)
    const shortlistedApps = applications.filter(app => app.status === 'Shortlisted');
    const shortlistedCount = shortlistedApps.length;
    const shortlistedThisWeek = shortlistedApps.filter(app => (app.shortlistedAt || app.updatedAt) >= oneWeekAgo).length;
    const shortlistedLastWeek = shortlistedApps.filter(app => (app.shortlistedAt || app.updatedAt) >= twoWeeksAgo && (app.shortlistedAt || app.updatedAt) < oneWeekAgo).length;
    const shortlistedTrend = shortlistedThisWeek - shortlistedLastWeek;

    // Accepted (Count any application that has reached Accepted or beyond)
    const acceptedStatuses = ['Accepted', 'Task Assigned', 'Task Submitted', 'Joining Details Shared', 'Confirmed Joining', 'Internship In Progress', 'Completed', 'Closed'];
    const acceptedApps = applications.filter(app => acceptedStatuses.includes(app.status));
    const acceptedCount = acceptedApps.length;
    const acceptedThisMonth = acceptedApps.filter(app => (app.acceptedAt || app.updatedAt) >= oneMonthAgo).length;
    const acceptedLastMonth = acceptedApps.filter(app => (app.acceptedAt || app.updatedAt) >= twoMonthsAgo && (app.acceptedAt || app.updatedAt) < oneMonthAgo).length;
    const acceptedTrend = acceptedThisMonth - acceptedLastMonth;

    // Get IDs of internships currently applied to (excluding withdrawn)
    const activeApplications = applications.filter(app => app.status !== 'Withdrawn');
    const appliedInternshipIds = activeApplications.map(app => app.internship ? app.internship._id : null).filter(Boolean);

    // Fetch Upcoming Deadlines
    const upcomingDeadlinesRaw = await Internship.find({
      _id: { $nin: appliedInternshipIds },
      status: 'Posted',
      applicationDeadline: { $gte: new Date() }
    })
      .sort({ applicationDeadline: 1 })
      .limit(20);

    const upcomingDeadlines = await Promise.all(upcomingDeadlinesRaw.map(async (internship) => {
      let companyName = "Unknown Company";
      if (internship.company) {
        const cp = await require('../models/CompanyProfile').findOne({ user: internship.company });
        if (cp) companyName = cp.companyName;
      }
      const diffTime = new Date(internship.applicationDeadline) - new Date();
      const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return {
        id: internship._id,
        role: internship.title,
        company: companyName,
        daysLeft
      };
    }));

    // Quick Actions
    let resumeUpdatedText = "Not updated yet";
    if (profile) {
      const lastUpdate = profile.updatedAt || profile.createdAt || new Date();
      const diffTime = new Date() - new Date(lastUpdate);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays === 0) resumeUpdatedText = "Last updated today";
      else if (diffDays === 1) resumeUpdatedText = "Last updated yesterday";
      else resumeUpdatedText = `Last updated ${diffDays} days ago`;
    }

    const appStatusMap = {};
    applications.forEach(app => {
      if (app.internship) {
        appStatusMap[app.internship._id.toString()] = app.status;
      }
    });

    let newMatchesCount = 0;
    let recommendedJobsRaw = [];

    const allActive = await Internship.find({
      status: 'Posted',
      $or: [
        { applicationDeadline: { $gte: new Date() } },
        { applicationDeadline: null },
        { applicationDeadline: { $exists: false } }
      ]
    }).sort({ createdAt: -1 });

    if (profile) {
      const studentSkills = (profile.skills || []).map(s => s.toLowerCase().trim());
      const studentDegree = (profile.degree || '').toLowerCase().trim();
      const studentBranch = (profile.branch || '').toLowerCase().trim();
      const studentPreferredType = (profile.preferredType || '').toLowerCase().trim();
      const studentCity = (profile.city || '').toLowerCase().trim();
      const studentExp = (profile.experience || 'Fresher').toLowerCase().trim();

      const scoredInternships = allActive.map(internship => {
        let score = 0;
        let matchReason = "";

        // 1. Skills Match - 40%
        const internshipSkills = (internship.skills || []).map(s => s.toLowerCase().trim());
        let skillMatches = 0;
        if (internshipSkills.length > 0) {
          skillMatches = internshipSkills.filter(s => studentSkills.includes(s)).length;
          score += (skillMatches / internshipSkills.length) * 40;
        } else if (studentSkills.length > 0) {
          score += 20; // Default points if no specific skills required
        }

        // 2. Category Match - 20%
        const iCategory = (internship.category || '').toLowerCase().trim();
        const iCourses = (internship.eligibleCourses || []).map(c => c.toLowerCase().trim());
        
        let categoryMatched = false;
        if (iCategory && (studentDegree.includes(iCategory) || studentBranch.includes(iCategory) || iCategory.includes(studentBranch))) {
          categoryMatched = true;
        }
        if (iCourses.some(c => c.includes(studentDegree) || studentDegree.includes(c))) {
          categoryMatched = true;
        }
        if (categoryMatched) score += 20;

        // 3. Work Type Match - 15%
        const iWorkType = (internship.workType || '').toLowerCase().trim();
        if (studentPreferredType && studentPreferredType === iWorkType) {
          score += 15;
        } else if (!studentPreferredType) {
          score += 7.5; 
        }

        // 4. Location Match - 10%
        let locationMatched = false;
        const iLoc = (internship.location || '').toLowerCase().trim();
        if (iWorkType === 'remote') {
          score += 10;
        } else if (studentCity && iLoc && (iLoc.includes(studentCity) || studentCity.includes(iLoc))) {
          locationMatched = true;
          score += 10;
        }

        // 5. Experience Match - 5%
        const iExp = (internship.experience || 'Fresher').toLowerCase().trim();
        if (iExp === studentExp) {
          score += 5;
        } else if (studentExp !== 'fresher' && iExp === 'fresher') {
          score += 5; 
        }

        // 6. Duration Match - 5%
        score += 5; 

        // 7. Freshness - 5%
        const diffTime = new Date() - new Date(internship.createdAt);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays <= 3) score += 5;
        else if (diffDays <= 7) score += 3;
        else if (diffDays <= 14) score += 1;

        if (categoryMatched && skillMatches > 0) {
          matchReason = "Matches your skills and degree";
        } else if (categoryMatched) {
          matchReason = "Eligible for your degree";
        } else if (skillMatches > 1) {
          matchReason = "Matches your skills perfectly";
        } else if (skillMatches === 1) {
          matchReason = "Matches your skills";
        } else if (locationMatched) {
          matchReason = "In your location";
        } else if (internship.workType === 'remote') {
          matchReason = "Remote opportunity";
        } else if (internship.workType === 'hybrid') {
          matchReason = "Hybrid opportunity";
        } else if (internship.workType === 'onsite') {
          matchReason = "On-site opportunity";
        } else {
          matchReason = "Trending internship";
        }

        return { internship, matchScore: score, matchReason };
      });

      scoredInternships.sort((a, b) => b.matchScore - a.matchScore);
      const filteredScored = scoredInternships.filter(item => item.matchScore >= 50);
      newMatchesCount = filteredScored.length;
      recommendedJobsRaw = filteredScored.slice(0, 3);
    } else {
      newMatchesCount = allActive.length;
      recommendedJobsRaw = allActive.slice(0, 3).map(internship => ({ internship, matchReason: "Trending internship" }));
    }

    const recommendedJobs = await Promise.all(recommendedJobsRaw.map(async (item) => {
      const job = item.internship || item;
      const matchReason = item.matchReason || "Trending internship";

      let companyName = "Unknown Company";
      let companyLogo = null;
      if (job.company) {
        const cp = await require('../models/CompanyProfile').findOne({ user: job.company });
        if (cp) {
          companyName = cp.companyName;
          companyLogo = cp.logo;
        }
      }

      const diffTime = new Date() - new Date(job.createdAt);
      const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
      const diffDays = Math.floor(diffHours / 24);
      let postedText = "Just now";
      if (diffDays > 0) postedText = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
      else if (diffHours > 0) postedText = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;

      const appStatus = appStatusMap[job._id.toString()];
      const isApplied = !!appStatus && appStatus !== 'Withdrawn';

      return {
        id: job._id,
        role: job.title,
        company: companyName,
        logo: companyLogo,
        location: job.location || "Remote",
        stipend: job.stipendType === 'unpaid' ? 'Unpaid' : (job.stipendAmount ? `₹${job.stipendAmount}/mo` : "Not Disclosed"),
        workMode: job.workType ? job.workType.charAt(0).toUpperCase() + job.workType.slice(1) : "Remote",
        posted: postedText,
        badgeText: job.hiringBadge || null,
        badgeClass: "text-success border-success",
        matchReason,
        applicationDeadline: job.applicationDeadline,
        isApplied
      };
    }));

    const newMatchesText = newMatchesCount > 0
      ? `${newMatchesCount} internship${newMatchesCount > 1 ? 's' : ''} match your profile`
      : "No new matches found";

    res.status(200).json({
      success: true,
      data: {
        profile: {
          firstName: profile?.firstName || '',
          lastName: profile?.lastName || '',
          degree: profile?.degree || '',
          branch: profile?.branch || '',
          collegeName: profile?.collegeName || '',
          profileCompletion: profile?.profileCompletion || 0,
        },
        stats: {
          applied: {
            count: totalApplied,
            trend: Math.abs(appliedTrend),
            trendDirection: appliedTrend >= 0 ? 'up' : 'down',
            trendText: "this week"
          },
          pending: {
            count: pendingCount,
            trend: Math.abs(pendingTrend),
            trendDirection: pendingTrend >= 0 ? 'up' : 'down',
            trendText: "this week"
          },
          shortlisted: {
            count: shortlistedCount,
            trend: Math.abs(shortlistedTrend),
            trendDirection: shortlistedTrend >= 0 ? 'up' : 'down',
            trendText: "this week"
          },
          accepted: {
            count: acceptedCount,
            trend: Math.abs(acceptedTrend),
            trendDirection: acceptedTrend >= 0 ? 'up' : 'down',
            trendText: "this month"
          }
        },
        chartData: (() => {
          const data = [];
          const days = parseInt(req.query.days) || 7;
          const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

          if (days <= 30) {
            // Daily Granularity (7 or 30 days)
            for (let i = days - 1; i >= 0; i--) {
              const d = new Date(now);
              d.setDate(now.getDate() - i);

              const dayStart = new Date(d.setHours(0, 0, 0, 0));
              const dayEnd = new Date(d.setHours(23, 59, 59, 999));

              const dayApps = applications.filter(app => app.createdAt >= dayStart && app.createdAt <= dayEnd).length;

              const dayViews = (profile?.profileViews || []).filter(view => {
                const viewDate = new Date(view.viewedAt);
                return viewDate >= dayStart && viewDate <= dayEnd;
              }).length;

              let label = daysOfWeek[dayStart.getDay()];
              if (days > 7) {
                label = dayStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              }

              data.push({
                name: label,
                applications: dayApps,
                views: dayViews
              });
            }
          } else {
            // Monthly Granularity
            // For 'Last 3 Months', we want 4 data points (e.g., May, Jun, Jul, Aug)
            // For 'Last 6 Months', we want 7 data points
            const monthsToGoBack = days === 90 ? 3 : 6;
            for (let i = monthsToGoBack; i >= 0; i--) {
              const d = new Date(now.getFullYear(), now.getMonth() - i, 1);

              const monthStart = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
              const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

              const monthApps = applications.filter(app => app.createdAt >= monthStart && app.createdAt <= monthEnd).length;

              const monthViews = (profile?.profileViews || []).filter(view => {
                const viewDate = new Date(view.viewedAt);
                return viewDate >= monthStart && viewDate <= monthEnd;
              }).length;

              const label = monthStart.toLocaleDateString('en-US', { month: 'short' });

              data.push({
                name: label,
                applications: monthApps,
                views: monthViews
              });
            }
          }
          return data;
        })(),
        upcomingDeadlines,
        recommendedJobs,
        quickActions: {
          resumeUpdatedText,
          newMatchesText
        },
        recentApplications: await Promise.all(
          [...applications]
            .sort((a, b) => b.createdAt - a.createdAt)
            .slice(0, 4)
            .map(async (app) => {
              let companyName = "Unknown Company";
              let companyLogo = null;
              if (app.internship && app.internship.company) {
                const cp = await require('../models/CompanyProfile').findOne({ user: app.internship.company });
                if (cp) {
                  companyName = cp.companyName;
                  companyLogo = cp.logo;
                }
              }
              return {
                id: app._id,
                company: companyName,
                role: app.internship ? app.internship.title : "Unknown Role",
                date: new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                status: app.status,
                statusClass: `badge-${app.status.toLowerCase().replace(' ', '-')}`,
                logo: companyLogo || companyName.charAt(0).toUpperCase()
              };
            })
        )
      }
    });

  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

