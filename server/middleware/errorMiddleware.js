import { logger } from "../utils/logger.js";

// Handle addresses that don't exist
export const notFound = (req, res) => {
  res.status(404).json({ message: "Not found" });
};

// Everything a controller doesn't handle itself ends up here. Details of
// unexpected errors are logged, and never sent to the visitor.
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const status = err.status ?? 500;
  if (status < 500) {
    const message =
      err.type === "entity.parse.failed" ? "Invalid JSON" : err.message;
    return res.status(status).json({ message });
  }
  (req.log ?? logger).error({ err }, "Unexpected error");
  res.status(500).json({ message: "Something went wrong. Please try again." });
};
