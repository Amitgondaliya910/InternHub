//it is brain of backend, it is only for logic, it is only for processing the request and response

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const StudentProfile = require("../models/StudentProfile");
const CompanyProfile = require("../models/CompanyProfile");

// Helper function to generate a JWT (JSON Web Token) for the user
const generateToken = (id) => {
  // Sign the token using the user's ID and the secret key from .env file
  // The token will expire in 30 days
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// Main function to handle user registration (used by both Student and Company)
const registerUser = async (req, res, role) => {
  try {
    const { email, password } = req.body;

    // 1. Check if a user with this email already exists in the database
    let user = await User.findOne({ email });

    if (user) {
      // If user exists, send an error response
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    // 2. Create a new user instance
    user = new User({
      email,
      password,
      role, // 'student' or 'company'
      profileCompleted: false // They complete the profile during registration
    });

    // 3. Encrypt (hash) the password before saving it to the database for security
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // 4. Save the user in the database
    await user.save();

    // 5. Create the corresponding profile
    if (role === "student") {
      const studentProfile = new StudentProfile({
        user: user._id,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        mobile: req.body.mobile,
        collegeName: req.body.collegeName,
        degree: req.body.degree,
        branch: req.body.branch,
        currentYear: req.body.currentYear,
        graduationYear: req.body.graduationYear,
        city: req.body.city,
        state: req.body.state,
        skills: req.body.skills || [],
      });
      await studentProfile.save();

    } else if (role === "company") {
      const companyProfile = new CompanyProfile({
        user: user._id,
        companyName: req.body.companyName,
        hrName: req.body.hrName,
        mobile: req.body.mobile,
        website: req.body.website,
        industry: req.body.industry,
        companySize: req.body.companySize,
        city: req.body.city,
        state: req.body.state,
        description: req.body.description,
        logo: req.body.logo,
      });
      await companyProfile.save();
    }

    // 6. Log the activity
    const ActivityLog = require('../models/ActivityLog');
    try {
      if (role === "student") {
        await ActivityLog.create({
          type: 'STUDENT_REGISTER',
          actor: user._id,
          relatedId: user._id,
          title: 'New student registered',
          description: `Student with email ${user.email} joined.`
        });
      } else if (role === "company") {
        await ActivityLog.create({
          type: 'COMPANY_REGISTER',
          actor: user._id,
          relatedId: user._id,
          title: 'New company registered',
          description: `Company with email ${user.email} joined.`
        });
      }
    } catch (logErr) {
      console.error("Failed to log activity:", logErr.message);
    }

    // 7. Send a success response back to the frontend with user info and a token
    res.status(201).json({
      success: true,
      data: {
        _id: user.id,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    // If anything fails (e.g. database error), send a generic server error
    console.error(error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// Function specifically for registering a student
const registerStudent = async (req, res) => {
  // Pass 'student' as the role
  await registerUser(req, res, "student");
};

// Function specifically for registering a company
const registerCompany = async (req, res) => {
  // Pass 'company' as the role
  await registerUser(req, res, "company");
};

// Function to handle user login
const login = async (req, res) => {
  // Extract email and password from the frontend request body
  const { email, password } = req.body;

  try {
    // 1. Find the user in the database using their email
    const user = await User.findOne({ email });

    if (!user) {
      // If user is not found, send an error response
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    if (user.status === 'blocked') {
      const reasonMsg = user.blockReason ? ` Reason: ${user.blockReason}` : '';
      return res.status(403).json({ success: false, message: `Your account has been blocked.${reasonMsg} Please contact admin.` });
    }

    // 2. Compare the password provided by the user with the encrypted password in the database
    const isMatchPwd = await bcrypt.compare(password, user.password);

    if (!isMatchPwd) {
      // If passwords don't match, send an error response
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    // 3. If login is successful, send a success response with user info and a token
    res.json({
      success: true,
      data: {
        _id: user.id,
        email: user.email,
        role: user.role,
        profileCompleted: user.profileCompleted, // Useful for frontend routing (e.g., redirecting to profile setup)
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const completeStudentProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    let studentProfile = await StudentProfile.findOne({ user: user._id });
    if (!studentProfile) {
      studentProfile = new StudentProfile({ user: user._id });
    }

    // Update fields
    const fieldsToUpdate = [
      'firstName', 'lastName', 'mobile', 'collegeName', 'degree', 'branch', 
      'currentYear', 'graduationYear', 'city', 'state', 'experience', 
      'bio', 'github', 'linkedin', 'portfolio', 'preferredType'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        studentProfile[field] = req.body[field];
      }
    });

    if (req.body.skills) {
      // Assuming skills come as a comma-separated string from FormData
      studentProfile.skills = req.body.skills.split(',').map(s => s.trim()).filter(s => s);
    }
    
    // Handle files if uploaded
    if (req.files) {
      if (req.files.avatar && req.files.avatar.length > 0) {
        studentProfile.profilePhoto = req.files.avatar[0].path.replace(/\\/g, '/');
      }
      if (req.files.resume && req.files.resume.length > 0) {
        studentProfile.resume = req.files.resume[0].path.replace(/\\/g, '/');
      }
    }

    await studentProfile.save();
    
    user.profileCompleted = true;
    await user.save();

    res.json({ success: true, message: "Student profile completed successfully" });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const completeCompanyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    let companyProfile = await CompanyProfile.findOne({ user: user._id });
    if (!companyProfile) {
      companyProfile = new CompanyProfile({ user: user._id });
    }

    // Update fields dynamically from the request body
    const fieldsToUpdate = [
      'companyName', 'hrName', 'mobile', 'website', 'industry', 
      'companySize', 'city', 'state', 'description', 'linkedin'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        companyProfile[field] = req.body[field];
      }
    });

    if (req.body.foundedYear) {
      companyProfile.foundedYear = parseInt(req.body.foundedYear);
    }

    if (req.body.techStack) {
      companyProfile.techStack = Array.isArray(req.body.techStack) 
        ? req.body.techStack 
        : req.body.techStack.split(',').map(s => s.trim()).filter(s => s);
    }
    
    if (req.body.benefits) {
      companyProfile.benefits = Array.isArray(req.body.benefits) 
        ? req.body.benefits 
        : req.body.benefits.split(',').map(s => s.trim()).filter(s => s);
    }

    // Handle files if uploaded
    if (req.files && req.files.logo && req.files.logo.length > 0) {
      companyProfile.logo = req.files.logo[0].path.replace(/\\/g, '/');
    }

    await companyProfile.save();

    user.profileCompleted = true;
    await user.save();

    res.json({ success: true, message: "Company profile completed successfully" });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Export the functions so they can be used in the routes file
// Function to handle changing password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 4) {
      return res.status(400).json({ success: false, message: 'Password must be at least 4 characters' });
    }
    
    // Find the user by ID from the JWT token
    const user = await User.findById(req.user);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Incorrect current password' });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    
    // Save updated user
    await user.save();
    
    // Log activity
    const ActivityLog = require('../models/ActivityLog');
    try {
      await ActivityLog.create({
        type: 'SYSTEM',
        actor: user._id,
        relatedId: user._id,
        title: 'Password Changed',
        description: `User ${user.email} updated their password.`
      });
    } catch (logErr) {
      console.error('Failed to log password change activity:', logErr.message);
    }

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('Error changing password:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!password || password.length < 4) {
      return res.status(400).json({ success: false, message: 'Password must be at least 4 characters' });
    }

    // 1. Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Invalid email address.' });
    }

    // 2. Hash the new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    
    await user.save();

    res.status(200).json({ success: true, message: 'Password reset successfully. You can now login.' });
  } catch (error) {
    console.error('Error in forgotPassword:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

module.exports = {
  registerStudent,
  registerCompany,
  login,
  completeStudentProfile,
  completeCompanyProfile,
  changePassword,
  forgotPassword,
};
