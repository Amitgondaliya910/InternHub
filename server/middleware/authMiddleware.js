const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  // Get token from header
  const token = req.header("x-auth-token") || req.header("Authorization")?.replace("Bearer ", "");

  // Check if not token
  if (!token) {
    return res.status(401).json({ success: false, message: "No token, authorization denied" });
  }

  // Verify token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check user status
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    if (user.status === 'blocked') {
      return res.status(403).json({ success: false, message: "Your account has been suspended by the admin." });
    }

    req.user = decoded.id; // decoded.id is the user ID because we generated it with jwt.sign({ id })
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: "Token is not valid" });
  }
};

module.exports = authMiddleware;
