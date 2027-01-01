import express from "express";
import {
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { protect, staffOnly } from "../middleware/authMiddleware.js";
import { checkId } from "../middleware/inputMiddleware.js";

const router = express.Router();
router.param("id", checkId);

router
  .route("/")
  .post(protect, createOrder)
  .get(protect, staffOnly, getAllOrders);

router.route("/myorders").get(protect, getMyOrders);

router.route("/:id").get(protect, getOrderById);

// Staff ship and deliver. The controller lets only admins cancel.
router.route("/:id/status").put(protect, staffOnly, updateOrderStatus);

export default router;
