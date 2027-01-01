import express from "express";
import { getSales, getStats } from "../controllers/adminController.js";
import { adminOnly, protect, staffOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/stats", protect, staffOnly, getStats);
router.get("/sales", protect, adminOnly, getSales);

export default router;
