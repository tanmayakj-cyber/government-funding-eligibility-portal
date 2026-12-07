
const express = require("express");
const router = express.Router();

const {
  submitProject,
  getMyProjects,
  getProjectDetails,
  getProjectAssessment,
  getThemes,
  getDepartments,
  getProgrammes
} = require("../controllers/studentController");

const authMiddleware = require("../middleware/authMiddleware");

// Public reference data (needed before student registration)
router.get("/departments", getDepartments);
router.get("/programmes", getProgrammes);
router.get("/themes", getThemes);

// Student project operations (authentication required)
router.post("/projects", authMiddleware, submitProject);
router.get("/projects/my", authMiddleware, getMyProjects);
router.get("/projects/:id/assessment", authMiddleware, getProjectAssessment);
router.get("/projects/:id", authMiddleware, getProjectDetails);

module.exports = router;
