const mongoose = require("mongoose");

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    mobile: { type: String, default: "" },
    collegeName: { type: String, default: "" },
    degree: { type: String, default: "" },
    branch: { type: String, default: "" },
    currentYear: { type: String, default: "" },
    graduationYear: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    skills: { type: [String], default: [] },
    bio: { type: String, default: "",},
    resume: { type: String, default: "", },
    profilePhoto: { type: String, default: "", },
    github: { type: String, default: "", },
    linkedin: { type: String, default: "", },
    portfolio: { type: String, default: "", },
    experience: { type: String, default: "Fresher" },
    preferredType: { type: String, default: "" },
    profileCompletion: { type: Number, default: 0 },
    savedInternships: [{ type: mongoose.Schema.Types.ObjectId, ref: "Internship" }],
    profileViews: [
      {
        viewer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        viewedAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

studentProfileSchema.pre('save', function(next) {
  try {
    let profileScore = 0;
    if (this.profilePhoto) profileScore += 2;
    if (this.resume) profileScore += 2;
    if (this.bio && typeof this.bio === 'string' && this.bio.trim().length > 20) profileScore += 2;
    if (this.skills && Array.isArray(this.skills) && this.skills.length >= 3) profileScore += 2;
    if (this.mobile && this.city && this.state) profileScore += 2;
    
    this.profileCompletion = profileScore * 10;
    
  } catch (error) {
    console.error("Error in profile pre-save hook:", error);
    next(error);
  }
});

module.exports = mongoose.model("StudentProfile", studentProfileSchema);
