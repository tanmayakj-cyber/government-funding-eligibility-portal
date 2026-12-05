
const mongoose = require("mongoose");

const programmeSchema = new mongoose.Schema(
  {
    programmeName: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    academicYear: {
      type: String,
      required: true
    },

    applicationStartDate: {
      type: Date
    },

    applicationEndDate: {
      type: Date
    },

    fundingLimit: {
      type: Number,
      min: 0
    },

    status: {
      type: String,
      enum: ["upcoming", "open", "closed"],
      default: "upcoming"
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Programme", programmeSchema);
