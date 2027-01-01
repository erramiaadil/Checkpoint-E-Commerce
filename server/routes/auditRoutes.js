import express from "express";
import { getAuditLog } from "../controllers/auditController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, adminOnly, getAuditLog);

export default router;
