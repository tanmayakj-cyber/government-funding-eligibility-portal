
const mongoose = require("mongoose");

const Project = require("../models/Project");
const Assessment = require("../models/Assessment");
const Theme = require("../models/Theme");
const Department = require("../models/Department");
const Programme = require("../models/Programme");

const { calculateThemeMatches } = require("../services/matchingService");

// Submit a new project
const submitProject = async (req, res) => {
  try {
    const {
      programmeId,
      projectTitle,
      problemStatement,
      domain,
      departmentId,
      teamMembers = []
    } = req.body;

    if (
      !programmeId ||
      !projectTitle ||
      !problemStatement ||
      !domain ||
      !departmentId
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required project details.",
        data: null
      });
    }

    if (
      typeof projectTitle !== "string" ||
      typeof problemStatement !== "string" ||
      typeof domain !== "string" ||
      !Array.isArray(teamMembers)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project details or team member format.",
        data: null
      });
    }

    if (projectTitle.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: "Project title must contain at least 5 characters.",
        data: null
      });
    }

    if (problemStatement.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: "Problem statement must contain at least 20 characters.",
        data: null
      });
    }

    if (domain.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid project domain.",
        data: null
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(programmeId) ||
      !mongoose.Types.ObjectId.isValid(departmentId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid programme or department ID.",
        data: null
      });
    }

    if (teamMembers.length > 3) {
      return res.status(400).json({
        success: false,
        message: "A project can have a maximum of 4 members, including the submitting student.",
        data: null
      });
    }

    for (const member of teamMembers) {
      if (
        !member ||
        typeof member.name !== "string" ||
        typeof member.usn !== "string" ||
        !member.name.trim() ||
        !member.usn.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Each team member must have a valid name and USN.",
          data: null
        });
      }
    }

    const project = await Project.create({
      studentId: req.user.id,
      programmeId,
      projectTitle: projectTitle.trim(),
      problemStatement: problemStatement.trim(),
      domain: domain.trim(),
      departmentId,
      teamMembers,
      status: "submitted",
      submittedAt: new Date()
    });

    let assessment = null;

    try {
      assessment = await calculateThemeMatches(
        project.projectTitle,
        project.problemStatement,
        project.domain,
        project._id
      );
    } catch (matchingError) {
      console.error("Theme matching failed:", matchingError.message);
    }

    return res.status(201).json({
      success: true,
      message: "Project submitted successfully.",
      data: {
        project,
        assessment
      }
    });

  } catch (error) {
    console.error("Project submission error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit project.",
      data: null
    });
  }
};


// Get all projects submitted by logged-in student
const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      studentId: req.user.id
    })
      .populate("departmentId", "departmentName departmentCode")
      .populate("programmeId", "programmeName academicYear")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Your projects retrieved successfully.",
      data: projects
    });

  } catch (error) {
    console.error("Get projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your projects.",
      data: null
    });
  }
};


// Get details of a particular project
const getProjectDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
        data: null
      });
    }

    const project = await Project.findOne({
      _id: id,
      studentId: req.user.id
    })
      .populate("departmentId", "departmentName departmentCode")
      .populate("programmeId", "programmeName academicYear");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
        data: null
      });
    }

    const assessment = await Assessment.findOne({
      submissionId: project._id
    }).sort({ assessedAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Project details retrieved successfully.",
      data: {
        project,
        assessment
      }
    });

  } catch (error) {
    console.error("Project details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve project details.",
      data: null
    });
  }
};


// Get theme matching assessment of a project
const getProjectAssessment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
        data: null
      });
    }

    const project = await Project.findOne({
      _id: id,
      studentId: req.user.id
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
        data: null
      });
    }

    const assessment = await Assessment.findOne({
      submissionId: project._id
    }).sort({ assessedAt: -1 });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "No theme matching assessment available.",
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: "Theme matching assessment retrieved successfully.",
      data: assessment
    });

  } catch (error) {
    console.error("Assessment retrieval error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve assessment.",
      data: null
    });
  }
};


// Get all active KSCST themes
const getThemes = async (req, res) => {
  try {
    const themes = await Theme.find({
      isActive: true
    })
      .select("themeName description")
      .sort({ themeName: 1 });

    return res.status(200).json({
      success: true,
      message: "KSCST themes retrieved successfully.",
      data: themes
    });

  } catch (error) {
    console.error("Get themes error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve KSCST themes.",
      data: null
    });
  }
};


// Get all active departments
const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find({
      isActive: true
    })
      .select("departmentName departmentCode")
      .sort({ departmentName: 1 });

    return res.status(200).json({
      success: true,
      message: "Departments retrieved successfully.",
      data: departments
    });

  } catch (error) {
    console.error("Get departments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve departments.",
      data: null
    });
  }
};


// Get active funding programmes
const getProgrammes = async (req, res) => {
  try {
    const programmes = await Programme.find({
      isActive: true
    })
      .select(
        "programmeName description academicYear applicationStartDate applicationEndDate status"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Programmes retrieved successfully.",
      data: programmes
    });

  } catch (error) {
    console.error("Get programmes error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve programmes.",
      data: null
    });
  }
};


module.exports = {
  submitProject,
  getMyProjects,
  getProjectDetails,
  getProjectAssessment,
  getThemes,
  getDepartments,
  getProgrammes
};
