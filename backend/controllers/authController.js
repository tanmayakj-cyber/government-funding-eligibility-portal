
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register a student
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      usn,
      departmentId,
      semester,
      phone
    } = req.body;

    if (!name || !email || !password || !usn || !departmentId) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required registration details.",
        data: null
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters.",
        data: null
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { "studentProfile.usn": usn.toUpperCase() }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or USN is already registered.",
        data: null
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "student",
      departmentId,
      studentProfile: {
        usn: usn.toUpperCase(),
        semester,
        phone
      }
    });

    return res.status(201).json({
      success: true,
      message: "Student registered successfully.",
      data: {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register student.",
      data: null
    });
  }
};

// Login for students and lecturers
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
        data: null
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
        data: null
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
        data: null
      });
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login.",
      data: null
    });
  }
};

// Get logged-in user's profile
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("departmentId", "departmentName departmentCode");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: "User profile retrieved successfully.",
      data: user
    });

  } catch (error) {
    console.error("Profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile.",
      data: null
    });
  }
};

module.exports = {
  register,
  login,
  getMe
};
