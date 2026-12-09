const User = require('../models/User');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const ActivityLog = require('../models/ActivityLog');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const Task = require('../models/Task');
const Joining = require('../models/Joining');
const Notification = require('../models/Notification');

// ==========================================
// 1. DASHBOARD & ACTIVITY CONTROLLERS
// ==========================================

// @desc    Get stats and recent activity for admin dashboard
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardData = async (req, res) => {
  try {
    const period = req.query.period || 'month';
    const now = new Date();
    
    let thisStart, thisEnd, prevStart, prevEnd, prevLabel;

    if (period === 'week') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const dayOfWeek = today.getDay(); // 0 is Sunday
      const diffToMonday = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      
      thisStart = new Date(today.setDate(diffToMonday));
      thisEnd = new Date(thisStart);
      thisEnd.setDate(thisStart.getDate() + 6);
      thisEnd.setHours(23, 59, 59, 999);

      prevStart = new Date(thisStart);
      prevStart.setDate(thisStart.getDate() - 7);
      
      prevEnd = new Date(prevStart);
      prevEnd.setDate(prevStart.getDate() + 6);
      prevEnd.setHours(23, 59, 59, 999);
      
      prevLabel = `vs Last Week (${prevStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${prevEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`;
    } else if (period === 'year') {
      thisStart = new Date(now.getFullYear(), 0, 1);
      thisEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      
      prevStart = new Date(now.getFullYear() - 1, 0, 1);
      prevEnd = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
      
      prevLabel = `vs Last Year (${prevStart.getFullYear()})`;
    } else {
      // Default to month
      thisStart = new Date(now.getFullYear(), now.getMonth(), 1);
      thisEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      
      prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      
      prevLabel = `vs Last Month`;
    }

    // Helper function to get counts and trend comparison
    const getCounts = async (model, query) => {
      const total = await model.countDocuments(query);
      const thisPeriodCount = await model.countDocuments({ ...query, createdAt: { $gte: thisStart, $lte: thisEnd } });
      const prevPeriodCount = await model.countDocuments({ ...query, createdAt: { $gte: prevStart, $lte: prevEnd } });
      
      let trendText = '';
      let trendStatus = 'neutral';
      let trendValue = 0;

      if (prevPeriodCount === 0 && thisPeriodCount === 0) {
        trendText = 'No record';
      } else {
        const maxCount = Math.max(thisPeriodCount, prevPeriodCount);
        const percentage = ((thisPeriodCount - prevPeriodCount) / maxCount) * 100;
        const rounded = percentage.toFixed(1).replace(/\.0$/, '');
        trendValue = parseFloat(rounded);
        if (percentage > 0) {
          trendText = `+${rounded}%`;
          trendStatus = 'positive';
        } else if (percentage < 0) {
          trendText = `${rounded}%`;
          trendStatus = 'negative';
        } else {
          trendText = '0%';
        }
      }

      return { total, thisPeriodCount, prevPeriodCount, trendText, trendStatus, trendValue };
    };

    const studentsData = await getCounts(User, { role: 'student' });
    const companiesData = await getCounts(User, { role: 'company' });
    const internshipsData = await getCounts(Internship, { status: { $in: ['Posted', 'Full'] } });
    const applicationsData = await getCounts(Application, {});
    const completedInternshipsData = await getCounts(Application, { status: 'Completed' });

    const stats = {
      students: studentsData,
      companies: companiesData,
      internships: internshipsData,
      applications: applicationsData,
      completedInternships: completedInternshipsData,
      periodLabel: prevLabel
    };

    // Fetch Recent Activities from ActivityLog
    const recentLogs = await ActivityLog.find().sort({ createdAt: -1 }).limit(5);
    
    const recentActivity = recentLogs.map(log => {
      let icon = 'bi-info-circle-fill';
      let color = 'secondary';
      
      switch(log.type) {
        case 'STUDENT_REGISTER':
          icon = 'bi-person-plus-fill';
          color = 'primary';
          break;
        case 'COMPANY_REGISTER':
          icon = 'bi-building-add';
          color = 'info';
          break;
        case 'INTERNSHIP_POSTED':
          icon = 'bi-briefcase-fill';
          color = 'success';
          break;
        case 'APPLICATION_SUBMITTED':
          icon = 'bi-file-earmark-check-fill';
          color = 'warning';
          break;
        case 'INTERNSHIP_COMPLETED':
          icon = 'bi-check-circle-fill';
          color = 'secondary';
          break;
      }
      
      return {
        _id: log._id,
        type: log.type,
        text: log.title,
        description: log.description,
        date: log.createdAt,
        icon,
        color,
        relatedId: log.relatedId
      };
    });

    res.json({
      success: true,
      data: {
        stats,
        recentActivity
      }
    });

  } catch (error) {
    console.error("Admin Dashboard Data Error:", error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all activity history for admin with filters
// @route   GET /api/admin/activity-history
// @access  Private/Admin
const getActivityHistory = async (req, res) => {
  try {
    const { search, type, date } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (type && type !== 'All') {
      query.type = type;
    }
    
    if (date && date !== 'All') {
      const now = new Date();
      if (date === 'Today') {
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        query.createdAt = { $gte: startOfDay };
      } else if (date === 'Yesterday') {
        const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const endOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        query.createdAt = { $gte: startOfYesterday, $lt: endOfYesterday };
      } else if (date === 'This Week') {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        query.createdAt = { $gte: startOfWeek };
      } else if (date === 'This Month') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        query.createdAt = { $gte: startOfMonth };
      }
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const startIndex = (page - 1) * limit;

    const total = await ActivityLog.countDocuments(query);
    const logs = await ActivityLog.find(query)
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);
    
    const activityHistory = logs.map(log => {
      let icon = 'bi-info-circle-fill';
      let color = 'secondary';
      
      switch(log.type) {
        case 'STUDENT_REGISTER':
          icon = 'bi-person-plus-fill';
          color = 'primary';
          break;
        case 'COMPANY_REGISTER':
          icon = 'bi-building-add';
          color = 'info';
          break;
        case 'INTERNSHIP_POSTED':
          icon = 'bi-briefcase-fill';
          color = 'success';
          break;
        case 'APPLICATION_SUBMITTED':
          icon = 'bi-file-earmark-check-fill';
          color = 'warning';
          break;
        case 'INTERNSHIP_COMPLETED':
          icon = 'bi-check-circle-fill';
          color = 'secondary';
          break;
      }
      
      return {
        _id: log._id,
        type: log.type,
        text: log.title,
        description: log.description,
        date: log.createdAt,
        icon,
        color,
        relatedId: log.relatedId
      };
    });

    res.json({
      success: true,
      data: activityHistory,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error("Admin Activity History Error:", error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ==========================================
// 2. APPLICATIONS MANAGEMENT CONTROLLERS
// ==========================================

// @desc    Get all applications with rich filters, search, pagination, and sorting for Admin
// @route   GET /api/admin/applications
// @access  Private/Admin
const getApplications = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status = 'All',
      company = 'All',
      category = 'All',
      internshipId,
      studentId,
      stipendStatus = 'All',
      date = 'All',
      sortBy = 'Newest First'
    } = req.query;

    // Build database query
    let appQuery = {
      status: { $nin: ['Interview', 'Joining Details Shared'] }
    };

    if (internshipId) {
      appQuery.internship = internshipId;
    }

    if (studentId) {
      appQuery.student = studentId;
    }

    if (status && status !== 'All') {
      appQuery.status = status;
    }

    if (stipendStatus && stipendStatus !== 'All') {
      appQuery.stipendStatus = stipendStatus;
    }

    // Date boundary filtering
    if (date && date !== 'All') {
      const now = new Date();
      if (date === 'Today') {
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        appQuery.createdAt = { $gte: startOfDay };
      } else if (date === 'Yesterday') {
        const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const endOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        appQuery.createdAt = { $gte: startOfYesterday, $lt: endOfYesterday };
      } else if (date === 'This Week') {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        appQuery.createdAt = { $gte: startOfWeek };
      } else if (date === 'This Month') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        appQuery.createdAt = { $gte: startOfMonth };
      }
    }

    let sortQuery = { createdAt: -1 };
    if (sortBy === 'Oldest First') {
      sortQuery = { createdAt: 1 };
    } else if (sortBy === 'Name A-Z') {
      // Just for consistency if needed, but 'Oldest First' is the main alternate
    }

    // Fetch matching applications
    const rawApplications = await Application.find(appQuery)
      .populate('student', 'email role status createdAt')
      .populate({
        path: 'internship',
        populate: {
          path: 'company',
          select: 'email status createdAt'
        }
      })
      .sort(sortQuery)
      .lean();

    // Collect user IDs for batch profile querying (high efficiency)
    const studentUserIds = [...new Set(rawApplications.filter(a => a.student).map(a => a.student._id.toString()))];
    const companyUserIds = [...new Set(rawApplications.filter(a => a.internship?.company).map(a => a.internship.company._id.toString()))];

    const [studentProfiles, companyProfiles] = await Promise.all([
      StudentProfile.find({ user: { $in: studentUserIds } }).lean(),
      CompanyProfile.find({ user: { $in: companyUserIds } }).lean()
    ]);

    const studentProfileMap = new Map(studentProfiles.map(p => [p.user.toString(), p]));
    const companyProfileMap = new Map(companyProfiles.map(p => [p.user.toString(), p]));

    // Format applications with comprehensive and clean data structures
    let formattedList = rawApplications.map(app => {
      const studentProfile = app.student ? studentProfileMap.get(app.student._id.toString()) : null;
      const companyUser = app.internship?.company;
      const companyProfile = companyUser ? companyProfileMap.get(companyUser._id.toString()) : null;

      const firstName = studentProfile?.firstName || '';
      const lastName = studentProfile?.lastName || '';
      const fullName = (firstName || lastName) ? `${firstName} ${lastName}`.trim() : 'Unknown Student';
      const companyName = companyProfile?.companyName || 'Unknown Company';
      const internshipTitle = app.internship?.title || 'Unknown Internship';
      const internshipCategory = app.internship?.category || 'General';

      return {
        _id: app._id,
        status: app.status || 'Applied',
        matchScore: typeof app.matchScore === 'number' ? app.matchScore : 0,
        matchDetails: app.matchDetails || null,
        expectedJoining: app.expectedJoining || 'Immediately',
        notes: app.notes || '',
        resume: app.resume || studentProfile?.resume || null,
        appliedAt: app.appliedAt || app.createdAt,
        createdAt: app.createdAt,
        updatedAt: app.updatedAt,
        stipendStatus: app.stipendStatus || 'Pending',
        stipendAmountPaid: app.stipendAmountPaid || 0,
        stipendPaidAt: app.stipendPaidAt || null,

        // Populated Student Details
        student: {
          _id: app.student?._id || null,
          firstName: firstName || 'Unknown',
          lastName: lastName || 'Student',
          fullName,
          email: app.student?.email || '',
          avatar: studentProfile?.profilePhoto || null,
          collegeName: studentProfile?.collegeName || 'N/A',
          degree: studentProfile?.degree || 'N/A',
          branch: studentProfile?.branch || 'N/A',
          currentYear: studentProfile?.currentYear || 'N/A',
          skills: studentProfile?.skills || [],
          mobile: studentProfile?.mobile || 'N/A',
          userStatus: app.student?.status === 'active' ? 'Active' : 'Blocked'
        },

        // Populated Internship Details
        internship: {
          _id: app.internship?._id || null,
          title: internshipTitle,
          category: internshipCategory,
          workType: app.internship?.workType || 'remote',
          internshipType: app.internship?.internshipType || 'Full-Time',
          location: app.internship?.location || 'Remote',
          duration: app.internship?.duration || 'N/A',
          stipendType: app.internship?.stipendType || 'unpaid',
          stipendAmount: app.internship?.stipendAmount || 0,
          openings: app.internship?.openings || 1,
          status: app.internship?.status || 'Posted',
          companyName: companyName
        },

        // Populated Company Details
        company: {
          _id: companyUser?._id || null,
          companyName: companyName,
          hrName: companyProfile?.hrName || 'HR Team',
          email: companyUser?.email || '',
          logo: companyProfile?.logo || null,
          industry: companyProfile?.industry || 'N/A',
          city: companyProfile?.city || '',
          state: companyProfile?.state || '',
          location: (companyProfile?.city && companyProfile?.state)
            ? `${companyProfile.city}, ${companyProfile.state}`
            : (companyProfile?.city || companyProfile?.state || 'N/A')
        }
      };
    });

    // In-memory multi-field search filter
    if (search && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      formattedList = formattedList.filter(app => {
        const studentName = (app.student.fullName || '').toLowerCase();
        const studentEmail = (app.student.email || '').toLowerCase();
        const compName = (app.company.companyName || '').toLowerCase();
        const internTitle = (app.internship.title || '').toLowerCase();
        const internCat = (app.internship.category || '').toLowerCase();

        return studentName.includes(q) ||
               studentEmail.includes(q) ||
               compName.includes(q) ||
               internTitle.includes(q) ||
               internCat.includes(q);
      });
    }

    // Company filter
    if (company && company !== 'All') {
      const compTarget = company.toLowerCase();
      formattedList = formattedList.filter(app => 
        app.company.companyName.toLowerCase() === compTarget ||
        app.company._id?.toString() === company
      );
    }

    // Category filter
    if (category && category !== 'All') {
      const catTarget = category.toLowerCase();
      formattedList = formattedList.filter(app => 
        app.internship.category.toLowerCase() === catTarget
      );
    }

    // Dynamic Status Counts calculation
    const statusCounts = {
      all: formattedList.length,
      applied: 0,
      underReview: 0,
      shortlisted: 0,
      accepted: 0,
      rejected: 0,
      withdrawn: 0
    };

    formattedList.forEach(item => {
      const s = item.status;
      if (s === 'Applied' || s === 'New') statusCounts.applied++;
      else if (s === 'Under Review') statusCounts.underReview++;
      else if (s === 'Shortlisted') statusCounts.shortlisted++;
      else if (['Accepted', 'Task Assigned', 'Task Submitted', 'Confirmed Joining', 'Internship In Progress', 'Completed'].includes(s)) statusCounts.accepted++;
      else if (s === 'Rejected') statusCounts.rejected++;
      else if (s === 'Withdrawn') statusCounts.withdrawn++;
    });

    // Sorting
    if (sortBy === 'Newest First') {
      formattedList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'Oldest First') {
      formattedList.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === 'Highest Match' || sortBy === 'Match Score (High to Low)') {
      formattedList.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    } else if (sortBy === 'Lowest Match' || sortBy === 'Match Score (Low to High)') {
      formattedList.sort((a, b) => (a.matchScore || 0) - (b.matchScore || 0));
    } else if (sortBy === 'Student Name (A-Z)') {
      formattedList.sort((a, b) => a.student.fullName.localeCompare(b.student.fullName));
    } else if (sortBy === 'Company (A-Z)') {
      formattedList.sort((a, b) => a.company.companyName.localeCompare(b.company.companyName));
    }

    // Pagination
    const total = formattedList.length;
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = (limit === 'all' || limit === 0) ? total : (parseInt(limit, 10) || 10);
    const totalPages = limitNum > 0 ? Math.max(1, Math.ceil(total / limitNum)) : 1;
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedData = limitNum > 0 ? formattedList.slice(startIndex, startIndex + limitNum) : formattedList;

    res.json({
      success: true,
      data: paginatedData,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1
      },
      stats: statusCounts
    });

  } catch (error) {
    console.error("Admin Get Applications Error:", error);
    res.status(500).json({ success: false, message: 'Server error retrieving applications', error: error.message });
  }
};

// @desc    Get aggregate statistics and analytics for Admin Applications
// @route   GET /api/admin/applications/stats
// @access  Private/Admin
const getApplicationStats = async (req, res) => {
  try {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const totalApplications = await Application.countDocuments();
    const thisMonthApplications = await Application.countDocuments({ createdAt: { $gte: thisMonthStart } });
    const prevMonthApplications = await Application.countDocuments({ createdAt: { $gte: prevMonthStart, $lte: prevMonthEnd } });

    let trendPercentage = 0;
    let trendStatus = 'neutral';
    let trendText = '0%';

    if (prevMonthApplications === 0 && thisMonthApplications === 0) {
      trendText = 'No record';
    } else if (prevMonthApplications === 0) {
      trendText = '+100%';
      trendStatus = 'positive';
      trendPercentage = 100;
    } else {
      const pct = ((thisMonthApplications - prevMonthApplications) / prevMonthApplications) * 100;
      trendPercentage = parseFloat(pct.toFixed(1));
      trendStatus = pct >= 0 ? 'positive' : 'negative';
      trendText = `${pct >= 0 ? '+' : ''}${trendPercentage}%`;
    }

    // Status Breakdown counts
    const statusCountsAggregate = await Application.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const statusMap = {};
    statusCountsAggregate.forEach(item => {
      if (item._id) {
        statusMap[item._id] = item.count;
      }
    });

    // Average Match Score
    const matchScoreAggregate = await Application.aggregate([
      {
        $group: {
          _id: null,
          avgScore: { $avg: "$matchScore" }
        }
      }
    ]);
    const avgMatchScore = matchScoreAggregate.length > 0 ? parseFloat((matchScoreAggregate[0].avgScore || 0).toFixed(1)) : 0;

    // Top 5 applied internships
    const topInternshipsAggregate = await Application.aggregate([
      {
        $group: {
          _id: "$internship",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "internships",
          localField: "_id",
          foreignField: "_id",
          as: "internshipDetails"
        }
      },
      { $unwind: "$internshipDetails" },
      {
        $project: {
          _id: 1,
          title: "$internshipDetails.title",
          category: "$internshipDetails.category",
          applicationsCount: "$count"
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalApplications,
        thisMonth: thisMonthApplications,
        prevMonth: prevMonthApplications,
        trendText,
        trendStatus,
        trendPercentage,
        avgMatchScore,
        statusBreakdown: statusMap,
        topInternships: topInternshipsAggregate
      }
    });

  } catch (error) {
    console.error("Admin Application Stats Error:", error);
    res.status(500).json({ success: false, message: 'Server error computing application stats', error: error.message });
  }
};

// @desc    Get specific application details deeply populated for Admin
// @route   GET /api/admin/applications/:id
// @access  Private/Admin
const getApplicationDetails = async (req, res) => {
  try {
    const applicationId = req.params.id;

    // Fetch application with populated student user and internship company user
    const application = await Application.findById(applicationId)
      .populate('student', '-password')
      .populate({
        path: 'internship',
        populate: {
          path: 'company',
          select: '-password'
        }
      })
      .lean();

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Fetch detailed student profile
    if (application.student) {
      const studentProfile = await StudentProfile.findOne({ user: application.student._id }).lean();
      application.studentProfile = studentProfile;
      application.studentTotalApplications = await Application.countDocuments({ student: application.student._id });
    }

    // Fetch detailed company profile
    if (application.internship?.company) {
      const companyProfile = await CompanyProfile.findOne({ user: application.internship.company._id }).lean();
      application.companyProfile = companyProfile;
    }

    // Fetch associated tasks for this application
    const tasks = await Task.find({ application: applicationId }).sort({ createdAt: -1 }).lean();
    application.tasks = tasks;

    // Fetch associated joining record if any
    const joining = await Joining.findOne({ application: applicationId }).lean();
    application.joining = joining;

    // Build timeline milestones for rich UI rendering
    const timeline = [
      {
        title: 'Application Submitted',
        date: application.appliedAt || application.createdAt,
        description: 'Candidate applied for this position.',
        status: 'completed'
      }
    ];

    if (application.reviewedAt) {
      timeline.push({
        title: 'Under Review',
        date: application.reviewedAt,
        description: 'Candidate profile reviewed by recruiter.',
        status: 'completed'
      });
    }

    if (application.shortlistedAt) {
      timeline.push({
        title: 'Candidate Shortlisted',
        date: application.shortlistedAt,
        description: 'Candidate successfully shortlisted.',
        status: 'completed'
      });
    }

    if (application.acceptedAt) {
      timeline.push({
        title: 'Offer Accepted',
        date: application.acceptedAt,
        description: 'Candidate accepted for the internship.',
        status: 'completed'
      });
    }

    if (application.rejectedAt) {
      timeline.push({
        title: 'Application Rejected',
        date: application.rejectedAt,
        description: 'Application was not selected for this position.',
        status: 'completed'
      });
    }

    if (application.withdrawnAt) {
      timeline.push({
        title: 'Application Withdrawn',
        date: application.withdrawnAt,
        description: 'Candidate withdrew their application.',
        status: 'completed'
      });
    }



    application.timeline = timeline;

    res.json({
      success: true,
      data: application
    });

  } catch (error) {
    console.error("Admin Application Details Error:", error);
    res.status(500).json({ success: false, message: 'Server error retrieving application details', error: error.message });
  }
};

// @desc    Update application status by Admin
// @route   PUT /api/admin/applications/:id/status
// @access  Private/Admin
const updateAdminApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const validStatuses = [
      "New", "Applied", "Under Review", "Shortlisted", 
      "Accepted", "Rejected", "Withdrawn", "Task Assigned", 
      "Task Submitted", "Confirmed Joining", 
      "Internship In Progress", "Completed", "Closed"
    ];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
      });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const prevStatus = application.status;
    application.status = status;

    if (adminNotes !== undefined) {
      application.notes = adminNotes;
    }

    const now = new Date();
    if (status === 'Shortlisted') application.shortlistedAt = now;
    else if (status === 'Accepted') application.acceptedAt = now;
    else if (status === 'Rejected') application.rejectedAt = now;
    else if (status === 'Withdrawn') application.withdrawnAt = now;
    else if (status === 'Interview' || status === 'Under Review') application.reviewedAt = now;

    await application.save();

    // Check internship openings adjustment if accepted or filled
    const internship = await Internship.findById(application.internship);
    if (internship && internship.openings > 0 && (internship.status === 'Posted' || internship.status === 'Full')) {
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

    // Log this action to ActivityLog
    try {
      await ActivityLog.create({
        type: status === 'Completed' ? 'INTERNSHIP_COMPLETED' : 'APPLICATION_SUBMITTED',
        actor: req.user,
        relatedId: application._id,
        title: `Application Status Changed to ${status}`,
        description: `Administrator updated application status from "${prevStatus}" to "${status}" for ${internship?.title || 'Internship'}.`
      });
    } catch (logErr) {
      console.warn("ActivityLog creation warning:", logErr.message);
    }

    // Send notification to the student
    try {
      if (application.student) {
        await Notification.create({
          recipient: application.student,
          sender: req.user,
          type: 'APPLICATION_STATUS_UPDATED',
          title: `Application Status Updated: ${status}`,
          message: `Your application for ${internship?.title || 'the internship'} has been updated to "${status}".`,
          link: '/student/applications'
        });
      }
    } catch (notifErr) {
      console.warn("Notification creation warning:", notifErr.message);
    }

    res.json({
      success: true,
      message: `Application status updated to "${status}" successfully`,
      data: application
    });

  } catch (error) {
    console.error("Admin Update Application Status Error:", error);
    res.status(500).json({ success: false, message: 'Server error updating status', error: error.message });
  }
};

// @desc    Update admin notes / remarks on application
// @route   PUT /api/admin/applications/:id/notes
// @access  Private/Admin
const updateAdminApplicationNotes = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    application.notes = notes !== undefined ? notes : '';
    await application.save();

    res.json({
      success: true,
      message: 'Application notes updated successfully',
      data: application
    });
  } catch (error) {
    console.error("Admin Update Notes Error:", error);
    res.status(500).json({ success: false, message: 'Server error updating notes', error: error.message });
  }
};

// @desc    Delete an application as Admin
// @route   DELETE /api/admin/applications/:id
// @access  Private/Admin
const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Decrement application count on internship if needed
    if (application.internship) {
      await Internship.findByIdAndUpdate(application.internship, {
        $inc: { applicationsCount: -1 }
      });
    }

    // Delete associated tasks and joining records
    await Promise.all([
      Task.deleteMany({ application: id }),
      Joining.deleteMany({ application: id }),
      Application.findByIdAndDelete(id)
    ]);

    res.json({
      success: true,
      message: 'Application and associated records deleted successfully'
    });
  } catch (error) {
    console.error("Admin Delete Application Error:", error);
    res.status(500).json({ success: false, message: 'Server error deleting application', error: error.message });
  }
};

// @desc    Perform bulk actions on applications (bulk status update, bulk delete)
// @route   POST /api/admin/applications/bulk-action
// @access  Private/Admin
const bulkApplicationActions = async (req, res) => {
  try {
    const { applicationIds, action, status } = req.body;

    if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide an array of applicationIds' });
    }

    if (action === 'updateStatus') {
      const validStatuses = [
        "New", "Applied", "Under Review", "Interview", "Shortlisted", 
        "Accepted", "Rejected", "Withdrawn", "Task Assigned", 
        "Task Submitted", "Joining Details Shared", "Confirmed Joining", 
        "Internship In Progress", "Completed", "Closed"
      ];

      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status for bulk update' });
      }

      const updateData = { status };
      const now = new Date();
      if (status === 'Shortlisted') updateData.shortlistedAt = now;
      else if (status === 'Accepted') updateData.acceptedAt = now;
      else if (status === 'Rejected') updateData.rejectedAt = now;
      else if (status === 'Interview' || status === 'Under Review') updateData.reviewedAt = now;

      const result = await Application.updateMany(
        { _id: { $in: applicationIds } },
        { $set: updateData }
      );

      return res.json({
        success: true,
        message: `Successfully updated ${result.modifiedCount} applications to "${status}"`,
        modifiedCount: result.modifiedCount
      });
    } else if (action === 'delete') {
      await Promise.all([
        Task.deleteMany({ application: { $in: applicationIds } }),
        Joining.deleteMany({ application: { $in: applicationIds } }),
        Application.deleteMany({ _id: { $in: applicationIds } })
      ]);

      return res.json({
        success: true,
        message: `Successfully deleted ${applicationIds.length} applications`,
        deletedCount: applicationIds.length
      });
    } else {
      return res.status(400).json({ success: false, message: 'Invalid bulk action. Allowed: "updateStatus", "delete"' });
    }

  } catch (error) {
    console.error("Admin Bulk Application Action Error:", error);
    res.status(500).json({ success: false, message: 'Server error performing bulk action', error: error.message });
  }
};

// @desc    Export all applications formatted for CSV/Excel export
// @route   GET /api/admin/applications/export
// @access  Private/Admin
const exportApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('student', 'email status createdAt')
      .populate({
        path: 'internship',
        populate: {
          path: 'company',
          select: 'email'
        }
      })
      .sort({ createdAt: -1 })
      .lean();

    const studentUserIds = [...new Set(applications.filter(a => a.student).map(a => a.student._id.toString()))];
    const companyUserIds = [...new Set(applications.filter(a => a.internship?.company).map(a => a.internship.company._id.toString()))];

    const [studentProfiles, companyProfiles] = await Promise.all([
      StudentProfile.find({ user: { $in: studentUserIds } }).lean(),
      CompanyProfile.find({ user: { $in: companyUserIds } }).lean()
    ]);

    const studentProfileMap = new Map(studentProfiles.map(p => [p.user.toString(), p]));
    const companyProfileMap = new Map(companyProfiles.map(p => [p.user.toString(), p]));

    const exportRows = applications.map(app => {
      const sProf = app.student ? studentProfileMap.get(app.student._id.toString()) : null;
      const cProf = app.internship?.company ? companyProfileMap.get(app.internship.company._id.toString()) : null;

      return {
        applicationId: app._id.toString(),
        studentName: sProf ? `${sProf.firstName} ${sProf.lastName}`.trim() : 'N/A',
        studentEmail: app.student?.email || 'N/A',
        studentMobile: sProf?.mobile || 'N/A',
        collegeName: sProf?.collegeName || 'N/A',
        degree: sProf?.degree || 'N/A',
        branch: sProf?.branch || 'N/A',
        companyName: cProf?.companyName || 'N/A',
        companyEmail: app.internship?.company?.email || 'N/A',
        internshipTitle: app.internship?.title || 'N/A',
        category: app.internship?.category || 'N/A',
        workType: app.internship?.workType || 'N/A',
        stipendType: app.internship?.stipendType || 'N/A',
        stipendAmount: app.internship?.stipendAmount || 0,
        matchScore: app.matchScore || 0,
        status: app.status || 'Applied',
        stipendStatus: app.stipendStatus || 'Pending',
        appliedDate: app.appliedAt ? new Date(app.appliedAt).toISOString().split('T')[0] : (app.createdAt ? new Date(app.createdAt).toISOString().split('T')[0] : ''),
        notes: app.notes || ''
      };
    });

    res.json({
      success: true,
      count: exportRows.length,
      data: exportRows
    });

  } catch (error) {
    console.error("Admin Export Applications Error:", error);
    res.status(500).json({ success: false, message: 'Server error exporting applications', error: error.message });
  }
};

// ==========================================
// 3. COMPANIES, STUDENTS & INTERNSHIPS CONTROLLERS
// ==========================================

const getCompanies = async (req, res) => {
  try {
    const users = await User.find({ role: 'company' }).select('-password').lean();
    
    const companiesData = await Promise.all(users.map(async (user) => {
      const profile = await CompanyProfile.findOne({ user: user._id }).lean();
      const totalInternships = await Internship.countDocuments({ company: user._id });
      const internships = await Internship.find({ company: user._id }).select('_id').lean();
      const internshipIds = internships.map(i => i._id);
      const totalApplications = await Application.countDocuments({ internship: { $in: internshipIds } });
      
      let formattedLocation = 'N/A';
      if (profile && profile.city && profile.state) {
        formattedLocation = `${profile.city}, ${profile.state}`;
      } else if (profile && (profile.city || profile.state)) {
        formattedLocation = profile.city || profile.state;
      }

      return {
        _id: user._id,
        companyName: profile?.companyName || 'Unknown Company',
        email: user.email,
        industry: profile?.industry || 'N/A',
        location: formattedLocation,
        status: user.status === 'active' ? 'Active' : 'Blocked',
        joinedDate: user.createdAt,
        totalInternships,
        totalApplications,
        logo: profile?.logo || null
      };
    }));
    
    res.json({ success: true, data: companiesData });
  } catch (error) {
    console.error("Admin Get Companies Error:", error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const toggleCompanyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { blockReason } = req.body;
    
    const user = await User.findById(id);
    if (!user || user.role !== 'company') {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }
    
    if (user.status === 'active') {
      user.status = 'blocked';
      user.blockReason = blockReason || 'Blocked by administrator';
    } else {
      user.status = 'active';
      user.blockReason = null;
    }
    
    await user.save();
    
    res.json({ 
      success: true, 
      message: `Company account ${user.status === 'blocked' ? 'blocked' : 'activated'}`, 
      status: user.status === 'active' ? 'Active' : 'Blocked' 
    });
  } catch (error) {
    console.error("Toggle Company Status Error:", error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getStudents = async (req, res) => {
  try {
    const users = await User.find({ role: 'student' }).select('-password').lean();
    
    const studentsData = await Promise.all(users.map(async (user) => {
      const profile = await StudentProfile.findOne({ user: user._id }).lean();
      const totalApplications = await Application.countDocuments({ student: user._id });
      
      return {
        _id: user._id,
        firstName: profile?.firstName || '',
        lastName: profile?.lastName || '',
        email: user.email,
        collegeName: profile?.collegeName || '',
        degree: profile?.degree || '',
        branch: profile?.branch || '',
        skills: profile?.skills || [],
        status: user.status === 'active' ? 'Active' : 'Blocked',
        joinedDate: user.createdAt,
        totalApplications,
        avatar: profile?.profilePhoto || null
      };
    }));
    
    res.json({ success: true, data: studentsData });
  } catch (error) {
    console.error("Admin Get Students Error:", error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const toggleStudentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { blockReason } = req.body;
    
    const user = await User.findById(id);
    if (!user || user.role !== 'student') {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    if (user.status === 'active') {
      user.status = 'blocked';
      user.blockReason = blockReason || 'Blocked by administrator';
    } else {
      user.status = 'active';
      user.blockReason = null;
    }
    
    await user.save();
    
    res.json({ 
      success: true, 
      message: `Student account ${user.status === 'blocked' ? 'blocked' : 'activated'}`, 
      status: user.status === 'active' ? 'Active' : 'Blocked' 
    });
  } catch (error) {
    console.error("Toggle Student Status Error:", error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getInternships = async (req, res) => {
  try {
    const internships = await Internship.find()
      .populate('company', 'email')
      .lean();
      
    const internshipsData = await Promise.all(internships.map(async (internship) => {
      let companyName = 'Unknown Company';
      if (internship.company) {
        const profile = await CompanyProfile.findOne({ user: internship.company._id }).lean();
        if (profile && profile.companyName) {
          companyName = profile.companyName;
        }
      }
      
      const applicantsCount = await Application.countDocuments({ internship: internship._id });
      
      return {
        _id: internship._id,
        title: internship.title,
        companyName: companyName,
        category: internship.category,
        internshipType: internship.internshipType,
        workType: internship.workType ? (internship.workType.charAt(0).toUpperCase() + internship.workType.slice(1)) : 'Remote',
        location: internship.location || 'Remote',
        applicantsCount,
        status: internship.status,
        postedDate: internship.createdAt,
      };
    }));
    
    res.json({ success: true, data: internshipsData });
  } catch (error) {
    console.error("Admin Get Internships Error:", error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
// ==========================================
// ADMIN CONTACT CONTROLLERS
// ==========================================

const Contact = require('../models/Contact');

// @desc    Get all contacts
// @route   GET /api/admin/contacts
// @access  Private/Admin
const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: contacts });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Resolve or reply to contact
// @route   PUT /api/admin/contacts/:id/resolve
// @access  Private/Admin
const resolveContact = async (req, res) => {
  try {
    const { replyText } = req.body;
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ success: false, message: 'Contact not found' });
    
    if (replyText) {
      contact.activities.push({
        sender: 'Admin',
        text: replyText,
        time: Date.now()
      });
    }
    
    contact.status = 'Resolved';
    await contact.save();
    
    res.status(200).json({ success: true, data: contact });
  } catch (error) {
    console.error('Error resolving contact:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

module.exports = {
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
};
