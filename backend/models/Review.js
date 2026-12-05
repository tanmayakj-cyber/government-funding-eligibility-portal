
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    lecturerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    decision: {
      type: String,
      enum: ["pending", "shortlisted", "rejected", "needs_revision"],
      default: "pending"
    },

    remarks: {
      type: String,
      trim: true,
      default: ""
    },

    reviewedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// One current review per lecturer for each project
reviewSchema.index(
  { submissionId: 1, lecturerId: 1 },
  { unique: true }
);

module.exports = mongoose.model("Review", reviewSchema);
