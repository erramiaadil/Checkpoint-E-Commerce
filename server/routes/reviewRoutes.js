import express from "express";
import { getAllReviews } from "../controllers/reviewController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Reviews of one product live under /api/products/:id/reviews
router.get("/", protect, adminOnly, getAllReviews);

export default router;
