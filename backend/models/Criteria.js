
const mongoose = require("mongoose");

const criteriaSchema = new mongoose.Schema(
  {
    programmeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Programme",
      required: true
    },

    criteriaName: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    weightage: {
      type: Number,
      required: true,
      min: 0,
      max: 100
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

module.exports = mongoose.model("Criteria", criteriaSchema);
