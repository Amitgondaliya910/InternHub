const mongoose = require("mongoose");

const joiningSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    joiningDate: {
      type: Date,
      required: true,
    },
    reportingTime: {
      type: String,
      required: true,
    },
    officeAddress: {
      type: String,
      required: true,
    },
    hrName: {
      type: String,
      required: true,
    },
    companyMobileNo: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Confirmed"],
      default: "Pending",
    },
    confirmedAt: {
      type: Date,
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Joining", joiningSchema);
