
require("dotenv").config();

const mongoose = require("mongoose");
const Theme = require("../models/Theme");

const themes = [
  {
    themeName: "Sustainable Agriculture and Food Security",
    description: "Agriculture, farming and food security technologies.",
    keywords: ["agriculture", "farming", "crop", "food", "farmer", "irrigation"]
  },
  {
    themeName: "Water Resources and Environment",
    description: "Water management and environmental protection.",
    keywords: ["water", "environment", "pollution", "wastewater", "conservation"]
  },
  {
    themeName: "Renewable Energy and Green Technologies",
    description: "Renewable energy and sustainable technologies.",
    keywords: ["renewable", "solar", "wind", "energy", "green technology"]
  },
  {
    themeName: "Artificial Intelligence and Data Science",
    description: "AI, machine learning and data analytics.",
    keywords: ["artificial intelligence", "machine learning", "data science", "prediction", "analytics"]
  },
  {
    themeName: "Electronics, Communication and IoT",
    description: "Electronics, communication and connected devices.",
    keywords: ["iot", "internet of things", "electronics", "sensor", "communication"]
  },
  {
    themeName: "Advanced Manufacturing and Robotics",
    description: "Robotics, industrial automation and manufacturing.",
    keywords: ["robotics", "robot", "manufacturing", "automation", "industrial"]
  },
  {
    themeName: "Healthcare and Biomedical Engineering",
    description: "Healthcare and biomedical technologies.",
    keywords: ["healthcare", "medical", "health", "biomedical", "hospital", "patient"]
  },
  {
    themeName: "Sustainable Infrastructure and Smart Cities",
    description: "Smart cities and sustainable infrastructure.",
    keywords: ["smart city", "infrastructure", "urban", "traffic", "construction"]
  },
  {
    themeName: "Advanced Materials and Chemical Technologies",
    description: "Advanced materials and chemical innovations.",
    keywords: ["material", "chemical", "nanotechnology", "polymer"]
  },
  {
    themeName: "Natural Resources and Biodiversity",
    description: "Natural resource conservation and biodiversity.",
    keywords: ["biodiversity", "forest", "wildlife", "natural resources", "ecosystem"]
  },
  {
    themeName: "Governance, Public Policy and Digital Society",
    description: "Digital governance and public policy solutions.",
    keywords: ["governance", "public policy", "government", "digital society"]
  },
  {
    themeName: "Entrepreneurship and Innovation",
    description: "Entrepreneurship, startups and innovation.",
    keywords: ["entrepreneurship", "startup", "innovation", "business"]
  },
  {
    themeName: "Education and Skill Development",
    description: "Education and skill development technologies.",
    keywords: ["education", "educational technology", "teaching", "skill development", "e-learning"]
  },
  {
    themeName: "Disaster Risk Reduction and Public Safety",
    description: "Disaster management and public safety.",
    keywords: ["disaster", "safety", "emergency", "risk reduction", "rescue"]
  },
  {
    themeName: "Tourism and Heritage Technologies",
    description: "Tourism and cultural heritage technologies.",
    keywords: ["tourism", "heritage", "culture", "historical"]
  },
  {
    themeName: "Aerospace and Emerging Technologies",
    description: "Aerospace and emerging technology solutions.",
    keywords: ["aerospace", "satellite", "space", "aviation"]
  },
  {
    themeName: "Multidisciplinary Technologies",
    description: "Projects combining multiple disciplines.",
    keywords: ["multidisciplinary", "interdisciplinary", "multiple disciplines"]
  },
  {
    themeName: "Cross-cutting Technologies and Interdisciplinary Innovation",
    description: "Integrated technologies and interdisciplinary innovation.",
    keywords: ["cross cutting", "interdisciplinary innovation", "integrated technology"]
  },
  {
    themeName: "Biofuel and Bioenergy Projects",
    description: "Biofuel and bioenergy technologies.",
    keywords: ["biofuel", "bioenergy", "biomass", "biogas"]
  }
];

const seedThemes = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    for (const theme of themes) {
      await Theme.updateOne(
        { themeName: theme.themeName },
        { $set: theme },
        { upsert: true }
      );
    }

    console.log("19 KSCST themes seeded successfully!");
  } catch (error) {
    console.error("Theme seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedThemes();
