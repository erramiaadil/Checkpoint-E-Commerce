import mongoose from "mongoose";

const MAX_DEPTH = 10;

// Keys such as "$gt" are commands to MongoDB, and a NUL character is never
// part of real text. Neither can come from the site's own forms.
export const isUnsafe = (value, depth = 0) => {
  if (typeof value === "string") return value.includes("\0");
  if (value === null || typeof value !== "object") return false;
  if (depth >= MAX_DEPTH) return true;
  return Object.entries(value).some(
    ([key, inner]) =>
      key.startsWith("$") || key.includes("\0") || isUnsafe(inner, depth + 1),
  );
};

export const rejectUnsafeInput = (req, res, next) => {
  if (isUnsafe(req.body) || isUnsafe(req.query)) {
    return res.status(400).json({ message: "Invalid characters in the request" });
  }
  next();
};

// For router.param: an id that can't exist is simply not found
export const checkId = (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: "Not found" });
  }
  next();
};
