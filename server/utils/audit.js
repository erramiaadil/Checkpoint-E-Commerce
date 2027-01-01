import AuditLog from "../models/AuditLog.js";
import { logger } from "./logger.js";

// The actions that are recorded, and how the dashboard describes them
export const ACTIONS = {
  "account.created": "Account created",
  "account.updated": "Account updated",
  "account.deleted": "Account deleted",
  "account.role": "Role changed",
  "signin.succeeded": "Signed in",
  "signin.failed": "Sign-in refused",
  "order.placed": "Order placed",
  "order.shipped": "Order shipped",
  "order.delivered": "Order delivered",
  "order.cancelled": "Order cancelled",
  "product.created": "Product added",
  "product.updated": "Product edited",
  "product.deleted": "Product deleted",
  "product.stock": "Stock changed",
  "review.deleted": "Review deleted",
};

// The work is already done when this runs, so a problem here is logged and
// doesn't turn a successful request into an error.
export const audit = async (user, action, target = "", details = "") => {
  try {
    await AuditLog.create({
      action,
      actor: user && { _id: user._id, name: user.name, role: user.role },
      target,
      details,
    });
  } catch (error) {
    logger.error({ err: error, action }, "Could not write to the audit log");
  }
};
