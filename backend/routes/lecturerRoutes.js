
const express = require("express");

const router = express.Router();

// Authentication middleware
const authMiddleware = require("../middleware/authMiddleware");

// Lecturer controller functions
const {
  getSubmissions,
  getSubmissionDetails,
  submitReview
} = require("../controllers/lecturerController");

// Check whether the logged-in user is a lecturer
const lecturerOnly = (req, res, next) => {
  if (req.user.role !== "lecturer") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Lecturers only."
    });
  }

  next();
};

// Protect all lecturer routes
router.use(authMiddleware, lecturerOnly);

// 1. Get all project submissions and apply filters
router.get("/submissions", getSubmissions);

// 2. Get details of a particular project
router.get("/submissions/:id", getSubmissionDetails);

// 3. Submit lecturer review
router.patch("/submissions/:id/review", submitReview);

module.exports = router;
