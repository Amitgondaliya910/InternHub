const mongoose = require('mongoose');
const Internship = require("../models/Internship");
const CompanyProfile = require("../models/CompanyProfile");

const getFullLogoUrl = (logoPath) => {
  if (!logoPath) return null;
  if (logoPath.startsWith('http')) return logoPath;
  return `http://localhost:5001/${logoPath.replace(/\\/g, '/')}`;
};

// @desc    Get all public internships (active/posted)
// @route   GET /api/internships
// @access  Public
exports.getPublicInternships = async (req, res) => {
  try {
    const {
      search,
      location,
      remote,
      workTypes,
      category,
      stipends,
      durations,
      experiences,
      sortBy
    } = req.query;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await Internship.updateMany(
      { status: { $in: ['Posted', 'Full'] }, applicationDeadline: { $lt: today } },
      { $set: { status: 'Expired', hiringBadge: 'Applications Closed' } }
    );

    const matchStage = { status: { $in: ['Posted', 'Full'] } };

    // Work Types logic
    let workTypeArray = [];
    if (workTypes) {
      workTypeArray = workTypes.split(',').map(s => s.trim().toLowerCase());
    }
    
    if (remote === 'true' && !workTypeArray.includes('remote')) {
      workTypeArray.push('remote');
    }

    if (workTypeArray.length > 0) {
      const orConditions = [];
      const iTypes = [];
      const wTypes = [];
      
      workTypeArray.forEach(wt => {
        if (wt === 'full time' || wt === 'full-time') iTypes.push(/full/i);
        if (wt === 'part time' || wt === 'part-time') iTypes.push(/part/i);
        if (wt === 'remote') wTypes.push(/remote/i);
        if (wt === 'hybrid') wTypes.push(/hybrid/i);
        if (wt === 'on-site' || wt === 'onsite') wTypes.push(/onsite/i);
      });
      
      if (iTypes.length > 0) orConditions.push({ internshipType: { $in: iTypes } });
      if (wTypes.length > 0) orConditions.push({ workType: { $in: wTypes } });
      
      if (orConditions.length > 0) {
        matchStage.$or = orConditions;
      }
    }

    if (category) {
      matchStage.category = new RegExp(category, 'i');
    }

    if (stipends) {
      const stipendsArr = stipends.split(',').map(s => s.trim().toLowerCase());
      const sTypes = [];
      if (stipendsArr.includes('paid only')) {
        sTypes.push('paid');
        sTypes.push('performance'); // Assuming performance means it has some pay
      }
      if (stipendsArr.includes('unpaid accepted')) {
        sTypes.push('unpaid');
      }
      if (sTypes.length > 0) {
        // Exact match instead of RegExp to prevent 'paid' matching 'unpaid'
        matchStage.stipendType = { $in: sTypes };
      }
    }

    if (durations) {
      const durationArr = durations.split(',').map(s => s.trim().toLowerCase());
      const dRegexes = durationArr.map(d => new RegExp(d.split(' ')[0], 'i'));
      matchStage.duration = { $in: dRegexes };
    }

    if (experiences) {
      const expArr = experiences.split(',').map(s => s.trim().toLowerCase());
      const wantsFresher = expArr.includes('fresher');
      const wantsExperienced = expArr.includes('experienced');

      if (wantsFresher && !wantsExperienced) {
        matchStage.experience = new RegExp('fresher', 'i');
      } else if (wantsExperienced && !wantsFresher) {
        matchStage.experience = { $not: new RegExp('fresher', 'i') };
      }
      // If both or neither, we don't apply an experience filter
    }

    const pipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: "companyprofiles",
          localField: "company",
          foreignField: "user",
          as: "companyProfile"
        }
      },
      { $unwind: "$companyProfile" },
      {
        $lookup: {
          from: "users",
          localField: "company",
          foreignField: "_id",
          as: "companyUser"
        }
      },
      { $unwind: "$companyUser" },
      { $match: { "companyUser.status": "active" } }
    ];

    if (location) {
      const locationRegex = new RegExp(location, 'i');

      // If user types exactly "remote" in location, we only match remote workType or location named remote.
      if (location.trim().toLowerCase() === 'remote') {
        pipeline.push({
          $match: {
            $or: [
              { workType: { $regex: 'remote', $options: 'i' } },
              { workType: 'remote' },
              { location: locationRegex }
            ]
          }
        });
      } else {
        pipeline.push({
          $match: {
            location: locationRegex
          }
        });
      }
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      pipeline.push({
        $match: {
          $or: [
            { title: searchRegex },
            { 'companyProfile.companyName': searchRegex },
            { skills: searchRegex },
            { category: searchRegex },
            { location: searchRegex },
            { workType: searchRegex }
          ]
        }
      });
    }

    if (sortBy) {
      if (sortBy === 'Application Deadline') {
        pipeline.push({ $sort: { applicationDeadline: 1 } });
      } else if (sortBy === 'Company (A-Z)') {
        pipeline.push({
          $addFields: {
            lowerCompanyName: { $toLower: "$companyProfile.companyName" }
          }
        });
        pipeline.push({ $sort: { lowerCompanyName: 1 } });
      } else if (sortBy === 'Most Applied') {
        pipeline.push({ $sort: { views: -1 } });
      } else {
        pipeline.push({ $sort: { createdAt: -1 } });
      }
    } else {
      pipeline.push({ $sort: { createdAt: -1 } });
    }

    const internships = await Internship.aggregate(pipeline);

    const formattedInternships = internships.map(i => ({
      ...i,
      id: i._id.toString(),
      companyName: i.companyProfile.companyName,
      companyLogo: getFullLogoUrl(i.companyProfile.logo),
      logoLetter: i.companyProfile.companyName ? i.companyProfile.companyName.charAt(0).toUpperCase() : 'C',
      fallbackLocation: i.companyProfile && i.companyProfile.city ? `${i.companyProfile.city}, ${i.companyProfile.state}` : ''
    }));

    res.status(200).json({ success: true, data: formattedInternships });
  } catch (error) {
    console.error("Error fetching public internships:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Get all unique categories
// @route   GET /api/internships/categories
// @access  Public
exports.getUniqueCategories = async (req, res) => {
  try {
    const categories = await Internship.distinct('category', { status: { $in: ['Posted', 'Full'] } });
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Get featured internships
// @route   GET /api/internships/featured
// @access  Public
exports.getFeaturedInternships = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await Internship.updateMany(
      { status: { $in: ['Posted', 'Full'] }, applicationDeadline: { $lt: today } },
      { $set: { status: 'Expired', hiringBadge: 'Applications Closed' } }
    );

    const internships = await Internship.aggregate([
      { $match: { status: { $in: ['Posted', 'Full'] } } },
      { $sort: { createdAt: -1 } },
      { $limit: 6 },
      {
        $lookup: {
          from: "companyprofiles",
          localField: "company",
          foreignField: "user",
          as: "companyProfile"
        }
      },
      { $unwind: "$companyProfile" },
      {
        $lookup: {
          from: "users",
          localField: "company",
          foreignField: "_id",
          as: "companyUser"
        }
      },
      { $unwind: "$companyUser" },
      { $match: { "companyUser.status": "active" } }
    ]);

    const formattedInternships = internships.map(i => ({
      ...i,
      id: i._id.toString(),
      companyName: i.companyProfile.companyName,
      companyLogo: getFullLogoUrl(i.companyProfile.logo),
      logoLetter: i.companyProfile.companyName ? i.companyProfile.companyName.charAt(0).toUpperCase() : 'C',
      fallbackLocation: i.companyProfile && i.companyProfile.city ? `${i.companyProfile.city}, ${i.companyProfile.state}` : ''
    }));

    res.status(200).json({ success: true, data: formattedInternships });
  } catch (error) {
    console.error("Error fetching featured internships:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Get similar internships
// @route   GET /api/internships/:id/similar
// @access  Public
exports.getSimilarInternships = async (req, res) => {
  try {
    const internshipId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(internshipId)) {
      return res.status(404).json({ success: false, message: "Internship not found" });
    }
    
    const currentInternship = await Internship.findById(internshipId);
    if (!currentInternship) {
      return res.status(404).json({ success: false, message: "Internship not found" });
    }

    const similarInternships = await Internship.aggregate([
      { 
        $match: { 
          status: { $in: ['Posted', 'Full'] },
          _id: { $ne: new mongoose.Types.ObjectId(internshipId) },
          category: currentInternship.category
        } 
      },
      { $limit: 4 },
      {
        $lookup: {
          from: "companyprofiles",
          localField: "company",
          foreignField: "user",
          as: "companyProfile"
        }
      },
      { $unwind: "$companyProfile" },
      {
        $lookup: {
          from: "users",
          localField: "company",
          foreignField: "_id",
          as: "companyUser"
        }
      },
      { $unwind: "$companyUser" },
      { $match: { "companyUser.status": "active" } }
    ]);

    const formattedInternships = similarInternships.map(i => ({
      ...i,
      id: i._id.toString(),
      companyName: i.companyProfile.companyName,
      companyLogo: getFullLogoUrl(i.companyProfile.logo),
      logoLetter: i.companyProfile.companyName ? i.companyProfile.companyName.charAt(0).toUpperCase() : 'C',
      fallbackLocation: i.companyProfile && i.companyProfile.city ? `${i.companyProfile.city}, ${i.companyProfile.state}` : ''
    }));

    res.status(200).json({ success: true, data: formattedInternships });
  } catch (error) {
    console.error("Error fetching similar internships:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Create a new internship
// @route   POST /api/internships
// @access  Private (Company)
exports.createInternship = async (req, res) => {
  try {
    const {
      title,
      category,
      internshipType,
      openings,
      experience,
      workType,
      location,
      duration,
      workingSchedule,
      stipendType,
      stipendAmount,
      applicationDeadline,
      perks,
      eligibleCourses,
      skills,
      aboutInternship,
      responsibilities,
      status,
      hybridOnsiteDays,
      hybridRemoteDays,
      hybridScheType
    } = req.body;

    if (!title || !category || !aboutInternship) {
        return res.status(400).json({
            success: false,
            message: "Required fields are missing"
        });
    }

    if ((workType === 'hybrid' || workType === 'onsite') && (!location || location.trim() === '')) {
        return res.status(400).json({
            success: false,
            message: "Location is required for hybrid or on-site internships."
        });
    }

    if (workType === 'hybrid') {
        const onsite = Number(hybridOnsiteDays);
        const remote = Number(hybridRemoteDays);
        if (!hybridOnsiteDays || !hybridRemoteDays || isNaN(onsite) || isNaN(remote) || onsite < 1 || remote < 1) {
            return res.status(400).json({ success: false, message: "Hybrid schedule requires at least 1 onsite and 1 remote day." });
        }
        if (onsite + remote > 5) {
            return res.status(400).json({ success: false, message: "Total hybrid days cannot exceed 5 working days per week." });
        }
    }

    // Use logged-in user's ID as the company ID
    const companyId = req.user; // req.user is decoded.id from authMiddleware

    let finalStatus = status || "Posted";
    if (applicationDeadline && finalStatus === "Posted") {
      const deadlineDate = new Date(applicationDeadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (deadlineDate < today) {
        finalStatus = "Expired";
      }
    }

    const internshipData = {
      company: companyId,
      title,
      category,
      internshipType,
      experience,
      workType,
      location,
      duration,
      workingSchedule,
      stipendType,
      perks: Array.isArray(perks) ? perks : [],
      eligibleCourses: Array.isArray(eligibleCourses) ? eligibleCourses : [],
      skills: Array.isArray(skills) ? skills : [],
      aboutInternship,
      responsibilities,
      status: finalStatus
    };

    if (workType === 'hybrid') {
      internshipData.hybridOnsiteDays = Number(hybridOnsiteDays);
      internshipData.hybridRemoteDays = Number(hybridRemoteDays);
      internshipData.hybridScheType = hybridScheType || 'Fixed';
    } else {
      internshipData.hybridOnsiteDays = undefined;
      internshipData.hybridRemoteDays = undefined;
      internshipData.hybridScheType = undefined;
    }

    if (openings !== '' && openings !== null && openings !== undefined) {
      internshipData.openings = Number(openings);
    }
    
    if (stipendAmount !== '' && stipendAmount !== null && stipendAmount !== undefined) {
      internshipData.stipendAmount = Number(stipendAmount);
    }
    
    if (applicationDeadline && applicationDeadline.trim() !== '') {
      internshipData.applicationDeadline = applicationDeadline;
    }

    const internship = new Internship(internshipData);

    const savedInternship = await internship.save();

    // Log the activity
    const ActivityLog = require('../models/ActivityLog');
    try {
      await ActivityLog.create({
        type: 'INTERNSHIP_POSTED',
        actor: companyId,
        relatedId: savedInternship._id,
        title: 'New internship posted',
        description: `Internship "${title}" was posted.`
      });
    } catch (logErr) {
      console.error("Failed to log activity:", logErr.message);
    }

    res.status(201).json({ success: true, data: savedInternship });
  } catch (error) {
    console.error("Error creating internship:", error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// @desc    Get all internships for a company
// @route   GET /api/internships/company
// @access  Private (Company)
exports.getCompanyInternships = async (req, res) => {
  try {
    const companyId = req.user;
    
    // Auto-expire any 'Posted' internships whose deadline has passed
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await Internship.updateMany(
      { company: companyId, status: 'Posted', applicationDeadline: { $lt: today } },
      { $set: { status: 'Expired' } }
    );

    const internships = await Internship.aggregate([
      { $match: { company: new mongoose.Types.ObjectId(companyId) } },
      {
        $lookup: {
          from: "applications", // Collection name for Application model
          localField: "_id",
          foreignField: "internship",
          as: "applicationsList"
        }
      },
      {
        $addFields: {
          applicants: { $size: "$applicationsList" }
        }
      },
      {
        $project: {
          applicationsList: 0 // Remove the massive array
        }
      },
      { $sort: { createdAt: -1 } }
    ]);

    // Fetch the company profile once for the logged-in user
    const companyProfile = await CompanyProfile.findOne({ user: companyId });

    // For backwards compatibility, ensure we convert _id back to id if needed by frontend
    const formattedInternships = internships.map(i => ({
      ...i,
      id: i._id.toString(),
      companyName: companyProfile ? companyProfile.companyName : 'Unknown Company',
      logo: companyProfile ? companyProfile.logo : null,
      hrName: companyProfile ? companyProfile.hrName : '',
      mobile: companyProfile ? companyProfile.mobile : '',
      fallbackLocation: companyProfile && companyProfile.city ? `${companyProfile.city}, ${companyProfile.state}` : ''
    }));

    res.status(200).json({ success: true, data: formattedInternships });
  } catch (error) {
    console.error("Error fetching company internships:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Update internship status
// @route   PUT /api/internships/:id/status
// @access  Private (Company)
exports.updateInternshipStatus = async (req, res) => {
  try {
    const { status, applicationDeadline, openings } = req.body;
    const companyId = req.user;

    const internship = await Internship.findOne({ _id: req.params.id, company: companyId });
    if (!internship) {
      return res.status(404).json({ success: false, message: "Internship not found" });
    }

    internship.status = status;
    if (status === 'Posted' && internship.hiringBadge === 'Applications Closed') {
      internship.hiringBadge = 'Actively Hiring';
    }
    if (applicationDeadline) {
      internship.applicationDeadline = new Date(applicationDeadline);
    }
    if (openings !== undefined && openings !== null) {
      internship.openings = Number(openings);
    }
    await internship.save();

    if (status === 'Completed') {
      const ActivityLog = require('../models/ActivityLog');
      try {
        await ActivityLog.create({
          type: 'INTERNSHIP_COMPLETED',
          actor: companyId,
          relatedId: internship._id,
          title: 'Internship completed',
          description: `Internship "${internship.title}" has been marked as completed.`
        });
      } catch (logErr) {
        console.error("Failed to log activity:", logErr.message);
      }
    }

    res.status(200).json({ success: true, data: internship });
  } catch (error) {
    console.error("Error updating internship status:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Extend internship deadline
// @route   PUT /api/internships/:id/extend
// @access  Private (Company)
exports.extendDeadline = async (req, res) => {
  try {
    const { deadline } = req.body;
    const companyId = req.user;

    const internship = await Internship.findOne({ _id: req.params.id, company: companyId });
    if (!internship) {
      return res.status(404).json({ success: false, message: "Internship not found" });
    }

    internship.applicationDeadline = new Date(deadline);
    
    // Automatically set to Posted if it was Expired
    if (internship.status === 'Expired') {
      internship.status = 'Posted';
      if (internship.hiringBadge === 'Applications Closed') {
        internship.hiringBadge = 'Actively Hiring';
      }
    }

    await internship.save();

    res.status(200).json({ success: true, data: internship });
  } catch (error) {
    console.error("Error extending deadline:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Delete internship
// @route   DELETE /api/internships/:id
// @access  Private (Company)
exports.deleteInternship = async (req, res) => {
  try {
    const companyId = req.user;
    
    const internship = await Internship.findOneAndDelete({ _id: req.params.id, company: companyId });
    if (!internship) {
      return res.status(404).json({ success: false, message: "Internship not found" });
    }

    // Optional: Delete associated applications here if needed
    // await Application.deleteMany({ internship: req.params.id });

    res.status(200).json({ success: true, message: "Internship deleted successfully" });
  } catch (error) {
    console.error("Error deleting internship:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Get internship by ID
// @route   GET /api/internships/:id
// @access  Public (Optional Auth for Student/Company info)
exports.getInternshipById = async (req, res) => {
  try {
    const internshipId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(internshipId)) {
      return res.status(404).json({ success: false, message: "Internship not found" });
    }
    
    let userId = null;

    // Manually parse token if present
    const token = req.header("x-auth-token") || req.header("Authorization")?.replace("Bearer ", "");
    if (token) {
      const jwt = require("jsonwebtoken");
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
      } catch (err) {
        // Ignore invalid token
      }
    }

    const internship = await Internship.findById(internshipId);
    
    if (!internship) {
      return res.status(404).json({ success: false, message: "Internship not found" });
    }
    
    // Auto-expire logic on fetch
    let finalStatus = internship.status;
    if (internship.applicationDeadline && finalStatus === "Posted") {
      const deadlineDate = new Date(internship.applicationDeadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (deadlineDate < today) {
        internship.status = "Expired";
        await internship.save();
      }
    }

    const User = require('../models/User');
    let userRole = null;
    if (userId) {
      const user = await User.findById(userId);
      if (user) userRole = user.role;
    }

    // Check company status - if inactive/blocked, only admin and the company itself can view it
    const companyUser = await User.findById(internship.company);
    if (companyUser && companyUser.status !== 'active') {
      if (userRole !== 'admin' && userId !== internship.company.toString()) {
        return res.status(403).json({ success: false, message: "This internship is currently unavailable" });
      }
    }

    // Company Flow: Only the owner company OR an admin sees stats
    if (userRole === 'admin' || (userRole === 'company' && internship.company.toString() === userId)) {
      const Application = require('../models/Application');
      const stats = await Application.aggregate([
        { $match: { internship: new mongoose.Types.ObjectId(internshipId) } },
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ]);

      let applicationStats = { Applied: 0, Shortlisted: 0, Rejected: 0, Accepted: 0, total: 0, Saved: 0 };
      stats.forEach(s => {
        applicationStats[s._id] = s.count;
        applicationStats.total += s.count;
      });

      const StudentProfile = require('../models/StudentProfile');
      const savedCount = await StudentProfile.countDocuments({ savedInternships: internshipId });
      applicationStats.Saved = savedCount;

      const companyProfile = await CompanyProfile.findOne({ user: internship.company });
      if (companyProfile && companyProfile.logo) {
        companyProfile.logo = getFullLogoUrl(companyProfile.logo);
      }
      
      const internshipData = internship.toObject();
      internshipData.companyProfile = companyProfile || {};

      return res.status(200).json({ success: true, data: internshipData, stats: applicationStats });
    }

    // Student / Guest Flow
    // Increment views logic
    let shouldIncrement = false;
    
    if (userRole === 'student') {
      const hasViewedEver = internship.viewRecords.some(view => 
        view.viewer && view.viewer.toString() === userId.toString()
      );

      if (!hasViewedEver) {
        internship.viewRecords.push({
          viewer: userId,
          viewedAt: new Date()
        });
        shouldIncrement = true;
      }
    } else if (!userId) {
      // Guest view
      shouldIncrement = true;
    }

    if (shouldIncrement) {
      internship.views = (internship.views || 0) + 1;
      await internship.save();
    }

    // Fetch company profile for public viewing
    const companyProfile = await CompanyProfile.findOne({ user: internship.company });
    
    let isSaved = false;
    let isApplied = false;
    let studentResume = null;
    let resumeUpdatedAt = null;

    if (userRole === 'student') {
      const StudentProfile = require('../models/StudentProfile');
      const profile = await StudentProfile.findOne({ user: userId });
      if (profile) {
        if (profile.savedInternships.includes(internshipId)) {
          isSaved = true;
        }
        studentResume = profile.resume || null;
        resumeUpdatedAt = profile.updatedAt || null;
      }
      
      const Application = require('../models/Application');
      const application = await Application.findOne({ student: userId, internship: internshipId });
      if (application) {
        isApplied = true;
      }
    }

    if (companyProfile && companyProfile.logo) {
      companyProfile.logo = getFullLogoUrl(companyProfile.logo);
    }
    const internshipData = internship.toObject();
    internshipData.companyProfile = companyProfile || {};
    internshipData.isSaved = isSaved;
    internshipData.isApplied = isApplied;
    internshipData.studentResume = studentResume;
    internshipData.resumeUpdatedAt = resumeUpdatedAt;

    return res.status(200).json({ success: true, data: internshipData });
  } catch (error) {
    console.error("Error fetching internship by ID:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Update internship
// @route   PUT /api/internships/:id
// @access  Private (Company)
exports.updateInternship = async (req, res) => {
  try {
    const companyId = req.user;
    const updateData = req.body;
    
    // Prevent updating company ownership
    delete updateData.company;

    if (updateData.workType && (updateData.workType === 'hybrid' || updateData.workType === 'onsite')) {
        if (!updateData.location || updateData.location.trim() === '') {
            return res.status(400).json({
                success: false,
                message: "Location is required for hybrid or on-site internships."
            });
        }
    }

    if (updateData.workType === 'hybrid') {
        const onsite = Number(updateData.hybridOnsiteDays);
        const remote = Number(updateData.hybridRemoteDays);
        if (!updateData.hybridOnsiteDays || !updateData.hybridRemoteDays || isNaN(onsite) || isNaN(remote) || onsite < 1 || remote < 1) {
            return res.status(400).json({ success: false, message: "Hybrid schedule requires at least 1 onsite and 1 remote day." });
        }
        if (onsite + remote > 5) {
            return res.status(400).json({ success: false, message: "Total hybrid days cannot exceed 5 working days per week." });
        }
        updateData.hybridOnsiteDays = onsite;
        updateData.hybridRemoteDays = remote;
        updateData.hybridScheType = updateData.hybridScheType || 'Fixed';
    } else if (updateData.workType === 'remote' || updateData.workType === 'onsite') {
        updateData.hybridOnsiteDays = null;
        updateData.hybridRemoteDays = null;
        updateData.hybridScheType = null;
    }

    // Auto-expire check before saving
    if (updateData.applicationDeadline && updateData.status === "Posted") {
      const deadlineDate = new Date(updateData.applicationDeadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (deadlineDate < today) {
        updateData.status = "Expired";
        updateData.hiringBadge = "Applications Closed";
      } else if (updateData.hiringBadge === "Applications Closed") {
        updateData.hiringBadge = "Actively Hiring";
      }
    }

    const internship = await Internship.findOneAndUpdate(
      { _id: req.params.id, company: companyId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!internship) {
      return res.status(404).json({ success: false, message: "Internship not found" });
    }

    res.status(200).json({ success: true, data: internship });
  } catch (error) {
    console.error("Error updating internship:", error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};
