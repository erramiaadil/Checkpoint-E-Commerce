import express from "express";
import {
  getUserProfile,
  loginUser,
  registerUser,
  updateUserProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { limitSignIns } from "../middleware/rateLimit.js";

const router = express.Router();

router.post("/register", limitSignIns(), registerUser);
router.post("/login", limitSignIns(), loginUser);
router
  .route("/profile")
  .get(protect, getUserProfile)
  .put(protect, limitSignIns(), updateUserProfile);

export default router;
