import express from "express";
import {
    createProduct,
    deleteProduct,
    getCategories,
    getHome,
    getProductById,
    getProducts,
    getRelatedProducts,
    updateProduct,
    updateStock,
} from "../controllers/productController.js";
import {
    createReview,
    deleteReview,
    getReviews,
    updateReview,
} from "../controllers/reviewController.js";
import { adminOnly, protect, staffOnly } from "../middleware/authMiddleware.js";
import { checkId } from "../middleware/inputMiddleware.js";

const router = express.Router();
router.param("id", checkId);
router.param("reviewId", checkId);

router.route("/").get(getProducts).post(protect, adminOnly, createProduct);

router.get("/home", getHome);
router.get("/categories", getCategories);

router
  .route("/:id")
  .get(getProductById)
  .put(protect, adminOnly, updateProduct)
  .delete(protect, adminOnly, deleteProduct);

router.get("/:id/related", getRelatedProducts);

router.put("/:id/stock", protect, staffOnly, updateStock);

router.route("/:id/reviews").get(getReviews).post(protect, createReview);

router
  .route("/:id/reviews/:reviewId")
  .put(protect, updateReview)
  .delete(protect, deleteReview);

export default router;
