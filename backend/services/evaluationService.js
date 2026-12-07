
const Project = require("../models/Project");
const Assessment = require("../models/Assessment");
const Review = require("../models/Review");

// 1. Fetch all project submissions
const getAllSubmissions = async (filters = {}) => {
  const query = {
    status: { $ne: "draft" }
  };

  // Department filter
  if (filters.departmentId) {
    query.departmentId = filters.departmentId;
  }

  // Domain filter
  if (filters.domain) {
    query.domain = filters.domain;
  }

  // Project status filter
  if (filters.status) {
    query.status = filters.status;
  }

  // Matching percentage filter
  const hasMin = filters.minMatchingPercentage !== undefined;
  const hasMax = filters.maxMatchingPercentage !== undefined;

  if (hasMin || hasMax) {
    const min = hasMin ? Number(filters.minMatchingPercentage) : 0;
    const max = hasMax ? Number(filters.maxMatchingPercentage) : 100;

    if (
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      min < 0 ||
      max > 100 ||
      min > max
    ) {
      throw new Error("Invalid matching percentage range.");
    }

    const assessments = await Assessment.find({
      matchingPercentage: {
        $gte: min,
        $lte: max
      }
    }).select("submissionId");

    query._id = {
      $in: assessments.map((item) => item.submissionId)
    };
  }

  // Fetch projects and related information
  const projects = await Project.find(query)
    .populate("studentId", "name email studentProfile")
    .populate("departmentId")
    .populate("programmeId")
    .sort({ submittedAt: -1 });

  // Fetch matching assessment records
  const projectIds = projects.map((project) => project._id);

  const assessments = await Assessment.find({
    submissionId: { $in: projectIds }
  });

  // Attach assessment to each project
  return projects.map((project) => {
    const assessment = assessments.find(
      (item) =>
        item.submissionId.toString() === project._id.toString()
    );

    return {
      ...project.toObject(),
      assessment: assessment || null
    };
  });
};


// 2. Fetch details of one project
const getSubmissionById = async (submissionId) => {
  const project = await Project.findById(submissionId)
    .populate("studentId", "name email studentProfile")
    .populate("departmentId")
    .populate("programmeId");

  if (!project) {
    throw new Error("Project submission not found.");
  }

  const assessment = await Assessment.findOne({
    submissionId: project._id
  });

  const reviews = await Review.find({
    submissionId: project._id
  })
    .populate("lecturerId", "name email")
    .sort({ createdAt: -1 });

  return {
    ...project.toObject(),
    assessment: assessment || null,
    reviews
  };
};


// 3. Save lecturer decision and remarks
const saveLecturerReview = async (
  submissionId,
  lecturerId,
  decision,
  remarks = ""
) => {
  const validDecisions = [
    "shortlisted",
    "rejected",
    "needs_revision"
  ];

  if (!validDecisions.includes(decision)) {
    throw new Error("Invalid lecturer decision.");
  }

  const project = await Project.findById(submissionId);

  if (!project) {
    throw new Error("Project submission not found.");
  }

  // Create or update the lecturer's review
  const review = await Review.findOneAndUpdate(
    {
      submissionId,
      lecturerId
    },
    {
      $set: {
        decision,
        remarks,
        reviewedAt: new Date()
      }
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );

  // Update project status
  project.status = decision;
  await project.save();

  return review;
};


// Export functions
module.exports = {
  getAllSubmissions,
  getSubmissionById,
  saveLecturerReview
};
