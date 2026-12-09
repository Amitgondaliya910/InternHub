const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'General Inquiry',
    enum: ['General Inquiry', 'Technical Support', 'Partnership', 'Feedback', 'Other', 'OTHER']
  },
  status: {
    type: String,
    default: 'Unread',
    enum: ['Unread', 'Read', 'Resolved']
  },
  activities: [{
    sender: {
      type: String,
      default: 'Admin'
    },
    text: {
      type: String,
      required: true
    },
    time: {
      type: Date,
      default: Date.now
    }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);
