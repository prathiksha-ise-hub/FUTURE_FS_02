require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../src/models/Admin");

(async () => {
  try {
    if (!process.env.MONGODB_URI || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
      throw new Error("Set MONGODB_URI, JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD in your .env file.");
    }
    await mongoose.connect(process.env.MONGODB_URI);
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await Admin.findOneAndUpdate(
      { email },
      { name: process.env.ADMIN_NAME || "CRM Administrator", email, password },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(`Admin account ready: ${email}`);
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  } finally { await mongoose.disconnect(); }
})();