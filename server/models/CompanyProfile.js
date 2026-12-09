const mongoose = require("mongoose");

const companyProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    companyName: { type: String, required: true },
    hrName: { type: String, required: true },
    mobile: { type: String, required: true },
    website: { type: String },
    industry: { type: String, required: true },
    companySize: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    description: { type: String },
    logo: { type: String },
    linkedin: {type: String, default: "",},
    foundedYear: {type: Number, default: null,},
    profileViews: [
      {
        viewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        viewedAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("CompanyProfile", companyProfileSchema);
