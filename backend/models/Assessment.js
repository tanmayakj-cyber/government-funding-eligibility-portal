
const mongoose = require("mongoose");

const matchedThemeSchema = new mongoose.Schema(
  {
    themeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Theme",
      required: true
    },
    themeName: {
      type: String,
      required: true
    },
    matchPercentage: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    }
  },
  { _id: false }
);

const unmatchedThemeSchema = new mongoose.Schema(
  {
    themeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Theme",
      required: true
    },
    themeName: {
      type: String,
      required: true
    }
  },
  { _id: false }
);

const assessmentSchema = new mongoose.Schema(
  {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },
    matchingPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    matchedThemes: {
      type: [matchedThemeSchema],
      default: []
    },
    unmatchedThemes: {
      type: [unmatchedThemeSchema],
      default: []
    },
    assessmentSummary: {
      type: String,
      default: ""
    },
    assessedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Assessment", assessmentSchema);
