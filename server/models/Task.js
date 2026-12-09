const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    internship: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Internship",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ["Assigned", "Submitted", "Completed"],
      default: "Assigned"
    },
    workMode: {
      type: String,
      enum: ["Remote", "Onsite", "Not Specified"],
      default: "Not Specified"
    },
    submissionLink: { type: String },
    submissionNotes: { type: String },
    submissionFile: { type: String },
    companyFeedback: { type: String },
    assignedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date },
    completedAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
