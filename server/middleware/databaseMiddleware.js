import mongoose from "mongoose";

// Without the database nothing below can work. Say so at once, instead of
// letting every visitor wait until the database driver gives up.
export const requireDatabase = (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  res.set("Retry-After", "10").status(503).json({
    message: "The shop is taking a short break. Please try again in a moment.",
  });
};
