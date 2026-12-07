
require("dotenv").config();

const mongoose = require("mongoose");
const Department = require("../models/Department");

const departments = [
  { departmentName: "Computer Science and Engineering", departmentCode: "CSE" },
  { departmentName: "Information Science and Engineering", departmentCode: "ISE" },
  { departmentName: "Artificial Intelligence and Machine Learning", departmentCode: "AIML" },
  { departmentName: "Electronics and Communication Engineering", departmentCode: "ECE" },
  { departmentName: "Electrical and Electronics Engineering", departmentCode: "EEE" },
  { departmentName: "Mechanical Engineering", departmentCode: "ME" },
  { departmentName: "Civil Engineering", departmentCode: "CIVIL" }
];

const seedDepartments = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    for (const department of departments) {
      await Department.updateOne(
        { departmentCode: department.departmentCode },
        { $set: department },
        { upsert: true }
      );
    }

    console.log("Departments seeded successfully!");
  } catch (error) {
    console.error("Department seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedDepartments();
