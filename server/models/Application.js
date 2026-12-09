const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    internship: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Internship",
      required: true,
    },
    resume: { type: String }, // URL to uploaded resume
    status: {   
      type: String, 
      enum: ["New", "Applied", "Under Review", "Interview", "Shortlisted", "Rejected", "Accepted", "Withdrawn", "Task Assigned", "Task Submitted", "Joining Details Shared", "Confirmed Joining", "Internship In Progress", "Completed", "Closed"], 
      default: "Applied" 
    },
    matchScore: { type: Number, default: 0 },
    matchDetails: {
      scoreBreakdown: {
        skills: { type: Number, default: 0 },
        degree: { type: Number, default: 0 },
        location: { type: Number, default: 0 },
        profile: { type: Number, default: 0 }
      },
      matchedSkills: [{ type: String }],
      missingSkills: [{ type: String }]
    },
    calculatedAt: {
      type: Date,
      default: Date.now
    },
    expectedJoining: { type: String, default: "Immediately" },
    notes: { type: String, default: "" }, // Employer notes
    appliedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date },
    shortlistedAt: { type: Date },
    acceptedAt: { type: Date },
    rejectedAt: { type: Date },
    withdrawnAt: { type: Date },
    stipendStatus: { 
      type: String, 
      enum: ["Pending", "Paid"], 
      default: "Pending" 
    },
    stipendAmountPaid: { type: Number },
    stipendPaidAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
