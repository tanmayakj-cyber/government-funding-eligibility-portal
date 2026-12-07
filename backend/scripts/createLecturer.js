
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline/promises");
const User = require("../models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const createLecturer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB.");

    const name = await rl.question("Enter lecturer name: ");
    const email = (await rl.question("Enter test email: "))
      .trim()
      .toLowerCase();
    const password = await rl.question("Enter test password: ");

    if (!name.trim() || !email || !password) {
      throw new Error("All fields are required.");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("An account with this email already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: name.trim(),
      email,
      password: hashedPassword,
      role: "lecturer"
    });

    console.log("\nLecturer account created successfully!");
    console.log("Email:", email);
    console.log("Role: lecturer");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
};

createLecturer();
