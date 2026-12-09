const mongoose = require("mongoose");

const internshipSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    category: { type: String, required: true },
    internshipType: { type: String, required: true }, // Full-Time, Part-Time
    openings: { type: Number, min: 1 },
    experience: { type: String },
    
    workType: { type: String, enum: ["remote", "onsite", "hybrid"], default: "remote" },
    hybridOnsiteDays: { type: Number },
    hybridRemoteDays: { type: Number },
    hybridScheType: { type: String, enum: ["Fixed", "Flexible"] },
    location: { type: String },
    duration: { type: String },
    workingSchedule: { type: String },
    
    stipendType: { type: String, enum: ["paid", "unpaid", "performance"] },
    stipendAmount: { type: Number }, // Optional if unpaid/performance
    
    applicationDeadline: { type: Date },
    
    perks: [{ type: String }], // Array of strings e.g. ["Certificate", "Letter of Rec."]
    
    eligibleCourses: [{ type: String }],
    skills:{ type:[String], default:[] },
        
    aboutInternship: { type: String, required: true },
    responsibilities: { type: String, required: true },
    views: { type: Number, default: 0 },
    viewRecords: [
      {
        viewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        viewedAt: { type: Date, default: Date.now }
      }
    ],
    applicationsCount: { type: Number, default: 0 },
    savedCount: { type: Number, default: 0 },

    status: { type: String, enum: ["Draft", "Posted", "Full", "Closed", "Expired"], default: "Draft" },
    hiringBadge: { type: String, default: "Actively Hiring" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Internship", internshipSchema);
