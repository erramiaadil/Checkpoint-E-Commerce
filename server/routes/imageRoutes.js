import express from "express";
import { getImage, uploadImage } from "../controllers/imageController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/",
  protect,
  adminOnly,
  express.raw({ type: "image/*", limit: "3mb" }),
  uploadImage,
);
router.get("/:id", getImage);

export default router;
