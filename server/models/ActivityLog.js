const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: [
      'STUDENT_REGISTER',
      'COMPANY_REGISTER',
      'INTERNSHIP_POSTED',
      'APPLICATION_SUBMITTED',
      'INTERNSHIP_COMPLETED'
    ]
  },
  actor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  relatedId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true // Reference to the related document (User, Internship, Application)
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);
