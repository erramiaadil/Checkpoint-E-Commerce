import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import User from "./models/User.js";

dotenv.config();

// Creates the admin account from ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD.
// If the email is already registered, that user is promoted to admin and
// keeps their current password.
const createAdmin = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first.");
    process.exitCode = 1;
    return;
  }

  await connectDB();

  try {
    const email = ADMIN_EMAIL.trim().toLowerCase();
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      existingUser.role = "admin";
      await existingUser.save();
      console.log("Existing user is now an admin (password unchanged).");
    } else {
      await User.create({
        name: ADMIN_NAME || "Admin",
        email,
        password: ADMIN_PASSWORD,
        role: "admin",
      });
      console.log("Admin account created.");
    }
  } catch (error) {
    console.error(`Error creating admin: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
