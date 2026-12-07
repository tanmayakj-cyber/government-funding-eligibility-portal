
require("dotenv").config();

const mongoose = require("mongoose");
const Programme = require("../models/Programme");

const programmes = [
  {
    programmeName: "KSCST Student Project Programme",
    description: "Karnataka State Council for Science and Technology Student Project Programme - 50th Series.",
    academicYear: "2026-27",
    applicationStartDate: new Date("2026-09-21"),
    applicationEndDate: new Date("2026-11-30"),
    status: "closed",
    isActive: true
  }
];

const seedProgrammes = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    for (const programme of programmes) {
      await Programme.updateOne(
        {
          programmeName: programme.programmeName,
          academicYear: programme.academicYear
        },
        { $set: programme },
        { upsert: true }
      );
    }

    console.log("Programmes seeded successfully!");
  } catch (error) {
    console.error("Programme seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedProgrammes();
