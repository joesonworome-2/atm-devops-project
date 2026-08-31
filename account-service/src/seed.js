require("dotenv").config();

const mongoose = require("mongoose");
const Account = require("./models/Account");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/atmdb";

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);

    await Account.deleteMany({});

    await Account.create({
      accountNumber: "ACC001",
      name: "Student One",
      balance: 1000
    });

    console.log("✅ Account seeded successfully");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seed();
