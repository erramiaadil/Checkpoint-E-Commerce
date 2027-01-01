import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Reads the token in the Authorization header and loads its user
export const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Sign in to continue" });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res
      .status(401)
      .json({ message: "Your session has ended. Sign in again." });
  }

  const user = await User.findById(decoded.id).select("-password");
  // Changing the password signs out every other device
  if (!user || decoded.version !== user.tokenVersion) {
    return res
      .status(401)
      .json({ message: "Your session has ended. Sign in again." });
  }
  req.user = user;
  next();
};

// The role is read from the database on each request, so a change applies at once
export const allow =
  (...roles) =>
  (req, res, next) => {
    if (roles.includes(req.user?.role)) return next();
    res.status(403).json({ message: "Your role can't do this" });
  };

export const adminOnly = allow("admin");
export const staffOnly = allow("staff", "admin");
