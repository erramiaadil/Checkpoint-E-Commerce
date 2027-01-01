import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { requireDatabase } from "./middleware/databaseMiddleware.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";
import { rejectUnsafeInput } from "./middleware/inputMiddleware.js";
import { measureRequests, sendMetrics } from "./middleware/metrics.js";
import { logRequests } from "./utils/logger.js";
import adminRoutes from "./routes/adminRoutes.js";
import auditRoutes from "./routes/auditRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import imageRoutes from "./routes/imageRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import userRoutes from "./routes/userRoutes.js";

// Builds the API without starting it, so tests can use it directly
export const createApp = () => {
  const app = express();

  // Behind nginx every visitor seems to have the same address. This reads the
  // real one, which the login limit needs. Only safe with a proxy in front.
  if (process.env.TRUST_PROXY === "true") app.set("trust proxy", 1);

  const allowedSites = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((site) => site.trim());

  // Product photos are shown by the site, which can have another address
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors({ origin: allowedSites }));
  app.use(logRequests);
  app.use(measureRequests);

  // For Prometheus. nginx only passes on /api, so visitors can't reach it.
  app.get("/metrics", sendMetrics);

  // Is the server running?
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });
  // Can it do its work? Not without the database.
  app.get("/api/ready", async (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    const answered =
      connected &&
      (await mongoose.connection.db
        .command({ ping: 1 }, { timeoutMS: 2000 })
        .then(() => true)
        .catch(() => false));
    res
      .status(answered ? 200 : 503)
      .json({ status: answered ? "ready" : "database unavailable" });
  });

  app.use(express.json());
  app.use(rejectUnsafeInput);

  app.use("/api", requireDatabase);
  app.use("/api/admin", adminRoutes);
  app.use("/api/audit", auditRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/images", imageRoutes);
  app.use("/api/reviews", reviewRoutes);
  app.use("/api/users", userRoutes);

  // These must come after the routes
  app.use(notFound);
  app.use(errorHandler);

  return app;
};
