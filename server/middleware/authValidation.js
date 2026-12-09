//contoller ni first aa check thase and after controller execute thase

const { check, validationResult } = require('express-validator');

// Validation rules for registration
const validateRegister = [
  // Check if the email provided is valid
  check('email', 'Please include a valid email').isEmail(),
  // Check if password has at least 4 characters
  check('password', 'Please enter a password with 4 or more characters').isLength({ min: 4 }),
];

// Validation rules for login
const validateLogin = [
  // Ensure an email is provided
  check('email', 'Please include a valid email').isEmail(),
  // Check if password has at least 4 characters
  check('password', 'Please enter a password with 4 or more characters').isLength({ min: 4 }),
];

// Middleware function to handle any errors from the rules above
const validateRequest = (req, res, next) => {
  // Collect all validation errors
  const errors = validationResult(req);
  
  // If there are errors, return a 400 Bad Request response with the errors
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  
  // If no errors, proceed to the next function (the controller)
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateRequest
};
