import express from "express";
import { priceCart } from "../controllers/cartController.js";

const router = express.Router();

router.post("/", priceCart);

export default router;
