
const {
  getAllSubmissions,
  getSubmissionById,
  saveLecturerReview
} = require("../services/evaluationService");

const mongoose = require("mongoose");

// 1. Get all project submissions
const getSubmissions = async (req, res) => {
  try {
    const filters = {
      departmentId: req.query.departmentId,
      domain: req.query.domain,
      status: req.query.status,
      minMatchingPercentage: req.query.minMatchingPercentage,
      maxMatchingPercentage: req.query.maxMatchingPercentage
    };

    // Remove filters that were not provided
    Object.keys(filters).forEach((key) => {
      if (filters[key] === undefined || filters[key] === "") {
        delete filters[key];
      }
    });

    const submissions = await getAllSubmissions(filters);

    return res.status(200).json({
      success: true,
      message: "Project submissions retrieved successfully.",
      count: submissions.length,
      data: submissions
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to retrieve submissions."
    });
  }
};


// 2. Get details of a particular project
const getSubmissionDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID."
      });
    }

    const submission = await getSubmissionById(id);

    return res.status(200).json({
      success: true,
      message: "Project details retrieved successfully.",
      data: submission
    });

  } catch (error) {
    const statusCode =
      error.message === "Project submission not found." ? 404 : 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to retrieve project details."
    });
  }
};


// 3. Submit lecturer review
const submitReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { decision, remarks } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID."
      });
    }

    if (!decision) {
      return res.status(400).json({
        success: false,
        message: "Please provide a review decision."
      });
    }

    if (remarks !== undefined && typeof remarks !== "string") {
      return res.status(400).json({
        success: false,
        message: "Remarks must be a string."
      });
    }

    // Get lecturer ID from authenticated JWT
    const lecturerId = req.user.id;

    const review = await saveLecturerReview(
      id,
      lecturerId,
      decision,
      remarks || ""
    );

    return res.status(200).json({
      success: true,
      message: "Lecturer review submitted successfully.",
      data: review
    });

  } catch (error) {
    const statusCode =
      error.message === "Project submission not found." ? 404 :
      error.message === "Invalid lecturer decision." ? 400 : 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to submit review."
    });
  }
};


// Export controller functions
module.exports = {
  getSubmissions,
  getSubmissionDetails,
  submitReview
};
