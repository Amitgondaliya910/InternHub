const User = require('../models/User');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');

// @desc    Get analytics for admin
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = async (req, res) => {
  try {
    const { timeframe = 'Last 30 Days' } = req.query;
    const now = new Date();
    let startDate;

    let bucketType = 'daily';
    let prevStartDate = new Date(0);
    
    if (timeframe === 'Last 7 Days') {
      startDate = new Date(now.setDate(now.getDate() - 7));
      prevStartDate = new Date(startDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (timeframe === 'Last 30 Days') {
      startDate = new Date(now.setDate(now.getDate() - 30));
      prevStartDate = new Date(startDate.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (timeframe === 'Last 3 Months') {
      startDate = new Date(now.setMonth(now.getMonth() - 3));
      prevStartDate = new Date(new Date(startDate).setMonth(startDate.getMonth() - 3));
      bucketType = 'weekly';
    } else if (timeframe === 'Last 6 Months') {
      startDate = new Date(now.setMonth(now.getMonth() - 6));
      prevStartDate = new Date(new Date(startDate).setMonth(startDate.getMonth() - 6));
      bucketType = 'monthly';
    } else {
      startDate = new Date(0); 
    }
    startDate.setHours(0, 0, 0, 0);

    // 1. Current Totals (Independent of timeframe)
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalCompanies = await User.countDocuments({ role: 'company' });
    const totalInternships = await Internship.countDocuments({});
    const totalApplications = await Application.countDocuments({});

    // 1b. Growth Calculation (Current period vs Previous period)
    const calculateGrowth = (current, previous) => {
      if (previous === 0 && current === 0) return 0;
      const maxCount = Math.max(current, previous);
      if (maxCount === 0) return 0;
      return Math.round(((current - previous) / maxCount) * 100);
    };

    const curStudents = await User.countDocuments({ role: 'student', createdAt: { $gte: startDate } });
    const curCompanies = await User.countDocuments({ role: 'company', createdAt: { $gte: startDate } });
    const curInternships = await Internship.countDocuments({ createdAt: { $gte: startDate } });
    const curApplications = await Application.countDocuments({ createdAt: { $gte: startDate } });

    const prevStudents = await User.countDocuments({ role: 'student', createdAt: { $gte: prevStartDate, $lt: startDate } });
    const prevCompanies = await User.countDocuments({ role: 'company', createdAt: { $gte: prevStartDate, $lt: startDate } });
    const prevInternships = await Internship.countDocuments({ createdAt: { $gte: prevStartDate, $lt: startDate } });
    const prevApplications = await Application.countDocuments({ createdAt: { $gte: prevStartDate, $lt: startDate } });

    const growth = {
      students: calculateGrowth(curStudents, prevStudents),
      companies: calculateGrowth(curCompanies, prevCompanies),
      internships: calculateGrowth(curInternships, prevInternships),
      applications: calculateGrowth(curApplications, prevApplications)
    };

    // -- BUCKET GENERATION LOGIC --
    const getBucketKey = (dateObj, type) => {
      if (type === 'monthly') {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        return { key: `${y}-${m}`, date: `${y}-${m}-01T00:00:00` };
      } else if (type === 'weekly') {
        const d = new Date(dateObj);
        const day = d.getDay() || 7; 
        d.setDate(d.getDate() - (day - 1)); // Monday
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const dStr = String(d.getDate()).padStart(2, '0');
        return { key: `${y}-${m}-${dStr}`, date: `${y}-${m}-${dStr}T00:00:00` };
      } else {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        const dStr = String(dateObj.getDate()).padStart(2, '0');
        return { key: `${y}-${m}-${dStr}`, date: `${y}-${m}-${dStr}T00:00:00` };
      }
    };

    const bucketsMap = {};
    const bucketsArray = [];
    let currentBucketDate = new Date(startDate);
    const endBucketDate = new Date();
    
    while(currentBucketDate <= endBucketDate) {
      const { key, date } = getBucketKey(currentBucketDate, bucketType);
      if (!bucketsMap[key]) {
        const bucket = { key, date, students: 0, companies: 0, applications: 0 };
        bucketsMap[key] = bucket;
        bucketsArray.push(bucket);
      }
      currentBucketDate.setDate(currentBucketDate.getDate() + 1);
    }

    // 2. Platform Growth (Student & Company registrations over time)
    const platformGrowthData = await User.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { 
            date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            role: "$role"
          },
          count: { $sum: 1 }
        }
      }
    ]);
    
    platformGrowthData.forEach(item => {
      if (item._id.date) {
        const dateObj = new Date(item._id.date + "T00:00:00");
        const { key } = getBucketKey(dateObj, bucketType);
        if (bucketsMap[key]) {
          if (item._id.role === 'student') bucketsMap[key].students += item.count;
          if (item._id.role === 'company') bucketsMap[key].companies += item.count;
        }
      }
    });

    // 3. Applications Over Time
    const applicationsOverTimeData = await Application.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      }
    ]);

    applicationsOverTimeData.forEach(item => {
      if (item._id) {
        const dateObj = new Date(item._id + "T00:00:00");
        const { key } = getBucketKey(dateObj, bucketType);
        if (bucketsMap[key]) {
          bucketsMap[key].applications += item.count;
        }
      }
    });

    // Finalize arrays for UI
    const platformGrowth = bucketsArray.map(b => ({
      date: b.date,
      students: b.students,
      companies: b.companies
    }));

    const applicationsOverTime = bucketsArray.map(b => ({
      date: b.date,
      applications: b.applications
    }));

    // 4. Application Status distribution
    const applicationStatusData = await Application.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);
    const applicationStatus = applicationStatusData.map(item => ({
      name: item._id,
      value: item.count
    }));

    // 5. Internships by Category
    const internshipsByCategoryData = await Internship.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);
    const internshipsByCategory = internshipsByCategoryData.map(item => ({
      name: item._id,
      value: item.count
    }));

    // 6. Internship Status
    const internshipStatusData = await Internship.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);
    const internshipStatus = internshipStatusData.map(item => ({
      name: item._id,
      value: item.count
    }));

    // 7. Top 5 Companies by Applications
    const topCompaniesData = await Application.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $lookup: {
          from: 'internships',
          localField: 'internship',
          foreignField: '_id',
          as: 'internshipData'
        }
      },
      { $unwind: "$internshipData" },
      {
        $lookup: {
          from: 'companyprofiles',
          localField: 'internshipData.company',
          foreignField: 'user',
          as: 'companyData'
        }
      },
      { $unwind: "$companyData" },
      {
        $group: {
          _id: "$companyData.companyName",
          applications: { $sum: 1 }
        }
      },
      { $sort: { applications: -1 } },
      { $limit: 5 }
    ]);
    const topCompanies = topCompaniesData.map(item => ({
      name: item._id,
      applications: item.applications
    }));

    // 8. Most Requested Internship Skills
    const topSkillsData = await Internship.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $unwind: "$skillsRequired" },
      {
        $group: {
          _id: "$skillsRequired",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    const topSkills = topSkillsData.map(item => ({
      name: item._id,
      count: item.count
    }));

    res.status(200).json({
      success: true,
      data: {
        kpis: {
          totalStudents,
          totalCompanies,
          totalInternships,
          totalApplications,
          growth
        },
        platformGrowth,
        applicationsOverTime,
        applicationStatus,
        internshipsByCategory,
        internshipStatus,
        topCompanies,
        topSkills
      }
    });

  } catch (error) {
    console.error("Admin Analytics Error:", error);
    res.status(500).json({ success: false, message: 'Server error while fetching analytics' });
  }
};

module.exports = {
  getAnalytics
};
