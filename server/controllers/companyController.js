const CompanyProfile = require('../models/CompanyProfile');
const User = require('../models/User');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');

// @desc Get logged in company profile
// @route GET /api/company/profile/me
exports.getMyCompanyProfile = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ user: req.user }).populate('user', ['email', 'role', 'status']);
    
    if (!profile) {
      return res.status(200).json({ success: true, data: null });
    }
    
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    console.error('Error fetching company profile:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Get company profile by user ID
// @route GET /api/company/profile/:userId
exports.getCompanyProfileById = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ user: req.params.userId }).populate('user', ['email', 'role', 'status']);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    // Record view
    let currentUserId = null;
    const token = req.header("x-auth-token") || req.header("Authorization")?.replace("Bearer ", "");
    if (token) {
      try {
        const decoded = require("jsonwebtoken").verify(token, process.env.JWT_SECRET);
        currentUserId = decoded.id;
      } catch (err) {
        // Token invalid, ignore
      }
    }

    if (currentUserId && currentUserId.toString() !== req.params.userId.toString()) {
      // Find the user making the request to ensure they are a student
      const viewerUser = await User.findById(currentUserId);
      if (viewerUser && viewerUser.role === 'student') {
        // Check if viewed EVER by this student
        const hasViewedEver = profile.profileViews.some(view => 
          view.viewer && view.viewer.toString() === currentUserId.toString()
        );

        if (!hasViewedEver) {
          profile.profileViews.push({
            viewer: currentUserId,
            viewedAt: new Date()
          });
          await profile.save();
        }
      }
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    console.error('Error fetching company profile by id:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc Get company dashboard data
// @route GET /api/company/dashboard
exports.getCompanyDashboard = async (req, res) => {
  try {
    const userId = req.user;
    const { days = 7 } = req.query;
    const mongoose = require('mongoose');
    
    // Get Company Profile
    const profile = await CompanyProfile.findOne({ user: userId });
    
    let completionPercentage = 0;
    if (profile) {
      let score = 0;
      let maxScore = 10;
      if (profile.companyName) score++;
      if (profile.hrName) score++;
      if (profile.mobile) score++;
      if (profile.industry) score++;
      if (profile.companySize) score++;
      if (profile.city && profile.state) score++;
      if (profile.description) score++;
      if (profile.logo) score++;
      if (profile.website) score++;
      if (profile.linkedin) score++;
      completionPercentage = Math.round((score / maxScore) * 100);
    }

    const company = {
      name: profile?.companyName || "Company",
      logo: profile?.logo || null,
      completionPercentage: completionPercentage
    };

    // Active Internships
    const activeInternshipsRaw = await Internship.find({ 
      company: userId, 
      status: { $in: ["Posted", "Full"] } 
    }).sort({ createdAt: -1 });

    // Total Views (from CompanyProfile)
    const totalViews = profile?.profileViews?.length || 0;
    
    // Get array of internship IDs for active internships (used for Recent Applicants list)
    const activeInternshipIds = activeInternshipsRaw.map(i => i._id);

    // Get array of ALL internship IDs (used for all-time stats)
    const allInternshipsRaw = await Internship.find({ company: userId });
    const allInternshipIds = allInternshipsRaw.map(i => i._id);

    // Total Applicants (all-time across all roles)
    const allApplications = await Application.find({ internship: { $in: allInternshipIds } });
    const totalApplicantsCount = allApplications.length;

    // Hired Candidates (all-time accepted/selected across all roles)
    const hiredStatuses = [
      'Accepted', 'Task Assigned', 'Task Submitted', 
      'Joining Details Shared', 'Confirmed Joining', 
      'Internship In Progress', 'Completed'
    ];
    const hiredCandidatesCount = allApplications.filter(a => hiredStatuses.includes(a.status)).length;

    // --- TREND CALCULATIONS ---
    const now = new Date();
    const oneWeekAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
    const twoWeeksAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 14);

    // Active Internships Trend
    const activeThisWeek = activeInternshipsRaw.filter(i => new Date(i.createdAt) >= oneWeekAgo).length;
    const activeLastWeek = activeInternshipsRaw.filter(i => new Date(i.createdAt) >= twoWeeksAgo && new Date(i.createdAt) < oneWeekAgo).length;
    const activeInternshipsTrend = activeThisWeek - activeLastWeek;

    // Total Applicants Trend
    const appsThisWeek = allApplications.filter(a => new Date(a.appliedAt) >= oneWeekAgo).length;
    const appsLastWeek = allApplications.filter(a => new Date(a.appliedAt) >= twoWeeksAgo && new Date(a.appliedAt) < oneWeekAgo).length;
    const totalApplicantsTrend = appsThisWeek - appsLastWeek;

    // Profile Views Trend
    const viewsThisWeek = (profile?.profileViews || []).filter(v => new Date(v.viewedAt) >= oneWeekAgo).length;
    const viewsLastWeek = (profile?.profileViews || []).filter(v => new Date(v.viewedAt) >= twoWeeksAgo && new Date(v.viewedAt) < oneWeekAgo).length;
    const profileViewsTrend = viewsThisWeek - viewsLastWeek;

    // Hired Candidates Trend
    const hiredApplications = allApplications.filter(a => hiredStatuses.includes(a.status));
    const hiredThisWeek = hiredApplications.filter(a => new Date(a.updatedAt) >= oneWeekAgo).length;
    const hiredLastWeek = hiredApplications.filter(a => new Date(a.updatedAt) >= twoWeeksAgo && new Date(a.updatedAt) < oneWeekAgo).length;
    const hiredCandidatesTrend = hiredThisWeek - hiredLastWeek;

    // Recent Applicants (Limit 5 - fetch from active internships)
    const recentApplications = await Application.find({ internship: { $in: activeInternshipIds } })
      .sort({ appliedAt: -1 })
      .limit(5)
      .populate('student')
      .populate('internship');

    const recentApplicants = recentApplications.map(app => {
      const studentProfile = app.student; 
      // Note: app.student is User, we might need StudentProfile or just rely on what we have.
      // Wait, student schema might not have firstName directly. We should lookup StudentProfile.
      return {
        id: app._id,
        name: studentProfile?.name || 'Student',
        role: app.internship?.title || 'Internship',
        internshipId: app.internship?._id || null,
        university: 'University', // Placeholder, properly populated below
        appliedOn: app.appliedAt,
        initials: 'ST',
        colorClass: "icon-blue",
        userId: app.student._id
      };
    });
    
    // Populate proper student details for recent applicants
    for (let i = 0; i < recentApplicants.length; i++) {
      const sp = await StudentProfile.findOne({ user: recentApplicants[i].userId });
      if (sp) {
        const fName = sp.firstName || 'Unknown';
        const lName = sp.lastName || 'Student';
        recentApplicants[i].name = `${fName} ${lName}`;
        recentApplicants[i].university = sp.collegeName || 'University';
        recentApplicants[i].initials = `${fName.charAt(0)}${lName.charAt(0)}`.toUpperCase();
        if (sp.profilePhoto) {
          recentApplicants[i].profilePhoto = sp.profilePhoto.startsWith('http') ? sp.profilePhoto : `http://localhost:5001/${sp.profilePhoto.replace(/\\/g, '/')}`;
        }
      }
    }

    // Top 4 Active Internships with applicant count
    const activeInternships = [];
    for (let i = 0; i < Math.min(4, activeInternshipsRaw.length); i++) {
      const intern = activeInternshipsRaw[i];
      const appCount = await Application.countDocuments({ internship: intern._id, status: { $ne: 'Withdrawn' } });
      activeInternships.push({
        id: intern._id,
        role: intern.title,
        type: intern.workType,
        hybridOnsiteDays: intern.hybridOnsiteDays,
        hybridRemoteDays: intern.hybridRemoteDays,
        hybridScheduleType: intern.hybridScheduleType,
        stipend: intern.stipendType === 'unpaid' ? 'Unpaid' : `₹${intern.stipendAmount || 0}/month`,
        posted: intern.createdAt,
        views: intern.views || 0,
        applicants: appCount,
        status: intern.status
      });
    }

    // Hiring Performance - Aggregation
    const numDays = parseInt(days);
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - (numDays - 1));

    const isMonthView = numDays === 90;
    const formatStr = isMonthView ? "%Y-%m" : "%Y-%m-%d";

    const performanceDataAgg = await Application.aggregate([
      {
        $lookup: {
          from: "internships",
          localField: "internship",
          foreignField: "_id",
          as: "internshipDoc"
        }
      },
      { $unwind: "$internshipDoc" },
      { $match: { "internshipDoc.company": new mongoose.Types.ObjectId(userId) } },
      { $match: { appliedAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: formatStr, date: "$appliedAt" } },
          applicants: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Format performance data to fill missing days/months with 0
    const performanceData = [];
    const aggMap = new Map();
    performanceDataAgg.forEach(item => aggMap.set(item._id, item.applicants));

    const viewsMap = new Map();
    const addToViewsMap = (dateVal) => {
      const d = new Date(dateVal);
      if (d >= startDate) {
         let key;
         if (isMonthView) {
           key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
         } else {
           // Use local date instead of UTC to avoid timezone shift bugs
           key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
         }
         viewsMap.set(key, (viewsMap.get(key) || 0) + 1);
      }
    };

    if (profile && profile.profileViews) {
      profile.profileViews.forEach(view => addToViewsMap(view.viewedAt));
    }



    if (isMonthView) {
      // Generate last 3-4 months based on the 90 day window
      // 90 days spans across roughly 3-4 months. Let's just generate the last 4 months including current.
      for (let i = 3; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const monthName = d.toLocaleDateString('en-US', { month: 'short' });
        
        performanceData.push({
          name: monthName,
          date: monthKey,
          applicants: aggMap.get(monthKey) || 0,
          views: viewsMap.get(monthKey) || 0
        });
      }
    } else {
      // 7 days or 30 days
      for (let i = numDays - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        
        let labelName = "";
        if (numDays === 7) {
          labelName = d.toLocaleDateString('en-US', { weekday: 'short' });
        } else {
          labelName = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
        
        performanceData.push({
          name: labelName,
          date: dateStr,
          applicants: aggMap.get(dateStr) || 0,
          views: viewsMap.get(dateStr) || 0
        });
      }
    }

    res.status(200).json({
      success: true,
      data: {
        company,
        stats: {
          activeInternships: {
            count: activeInternshipsRaw.length,
            trend: Math.abs(activeInternshipsTrend),
            trendDirection: activeInternshipsTrend >= 0 ? 'up' : 'down',
            trendText: "this week"
          },
          totalApplicants: {
            count: totalApplicantsCount,
            trend: Math.abs(totalApplicantsTrend),
            trendDirection: totalApplicantsTrend >= 0 ? 'up' : 'down',
            trendText: "this week"
          },
          profileViews: {
            count: totalViews,
            trend: Math.abs(profileViewsTrend),
            trendDirection: profileViewsTrend >= 0 ? 'up' : 'down',
            trendText: "this week"
          },
          hiredCandidates: {
            count: hiredCandidatesCount,
            trend: Math.abs(hiredCandidatesTrend),
            trendDirection: hiredCandidatesTrend >= 0 ? 'up' : 'down',
            trendText: "this week"
          }
        },
        performanceData,
        activeInternships,
        recentApplicants
      }
    });

  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Export all applicants as CSV
// @route   GET /api/company/export-applicants
exports.exportApplicantsCSV = async (req, res) => {
  try {
    const companyId = req.user;
    const internships = await Internship.find({ company: companyId });
    const internshipIds = internships.map(i => i._id);

    const applications = await Application.find({ internship: { $in: internshipIds } })
      .populate('internship', 'title')
      .populate('student', 'email');

    // Create CSV header
    let csvStr = "Applicant ID,Name,Email,Internship Role,Status,Match Score,Applied Date\n";

    for (const app of applications) {
      const studentProfile = await require('../models/StudentProfile').findOne({ user: app.student?._id });
      const fName = studentProfile?.firstName || 'Unknown';
      const lName = studentProfile?.lastName || 'Student';
      const name = `"${fName} ${lName}"`;
      const email = `"${app.student?.email || 'N/A'}"`;
      const role = `"${app.internship?.title || 'Unknown'}"`;
      const status = `"${app.status}"`;
      const score = app.matchScore || 0;
      const date = `"${new Date(app.appliedAt).toLocaleDateString()}"`;
      
      csvStr += `${app._id},${name},${email},${role},${status},${score},${date}\n`;
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="applicants-report.csv"');
    res.status(200).send(csvStr);
  } catch (error) {
    console.error("Error exporting CSV:", error);
    res.status(500).json({ success: false, message: "Failed to export data" });
  }
};
