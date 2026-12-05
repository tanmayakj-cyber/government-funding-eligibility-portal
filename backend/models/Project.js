
const mongoose = require("mongoose");

const teamMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    usn: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    isTeamLeader: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    programmeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Programme",
      required: true
    },
    projectTitle: {
      type: String,
      required: true,
      trim: true
    },
    problemStatement: {
      type: String,
      required: true,
      trim: true
    },
    domain: {
      type: String,
      required: true,
      trim: true
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true
    },
    teamMembers: {
      type: [teamMemberSchema],
      default: [],
      validate: {
        validator: function (members) {
          return members.length <= 4;
        },
        message: "A project can have a maximum of 4 team members."
      }
    },
    status: {
      type: String,
      enum: [
        "draft",
        "submitted",
        "under_review",
        "shortlisted",
        "rejected",
        "needs_revision"
      ],
      default: "submitted"
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Project", projectSchema);

