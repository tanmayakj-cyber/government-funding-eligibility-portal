
const mongoose = require("mongoose");

const themeSchema = new mongoose.Schema(
  {
    themeName: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    keywords: {
      type: [String],
      default: []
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

module.exports = mongoose.model("Theme", themeSchema);
