import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";

dotenv.config();

// Loaded after the settings, which both of them read
const { createApp } = await import("./app.js");
const { logger } = await import("./utils/logger.js");

const PORT = process.env.PORT || 5000;
const server = createApp().listen(PORT, () => {
  logger.info(
    `Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
  );
});
connectDB();

// Finish the requests in progress before stopping
const stop = (signal) => {
  logger.info(`${signal} received, stopping`);
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on("SIGTERM", () => stop("SIGTERM"));
process.on("SIGINT", () => stop("SIGINT"));
