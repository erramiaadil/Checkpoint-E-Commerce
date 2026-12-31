import mongoose from "mongoose";
import Product from "../models/Product.js";
import { roundMoney } from "../utils/money.js";

const MAX_LINES = 100;

// @desc    Price a cart with the current names, prices and stock
// @route   POST /api/cart
// @access  Public
export const priceCart = async (req, res) => {
  try {
    const lines = req.body?.items;
    const valid =
      Array.isArray(lines) &&
      lines.length <= MAX_LINES &&
      lines.every(
        (line) =>
          typeof line?._id === "string" &&
          mongoose.isValidObjectId(line._id) &&
          Number.isSafeInteger(line.qty) &&
          line.qty > 0,
      );
    if (!valid) return res.status(400).json({ message: "Invalid cart" });

    const products = await Product.find({
      _id: { $in: lines.map((line) => line._id) },
    });
    const byId = new Map(products.map((p) => [String(p._id), p]));

    // Products that no longer exist drop out, and nobody can have more of
    // something than there is. A sold out product stays, so it can be seen.
    const items = lines
      .filter((line) => byId.has(line._id))
      .map((line) => {
        const { _id, name, image, price, stock } = byId.get(line._id);
        const qty = Math.max(1, Math.min(line.qty, stock));
        const lineTotal = roundMoney(price * qty);
        return { _id, name, image, price, stock, qty, lineTotal };
      });

    res.json({
      items,
      totalPrice: roundMoney(
        items.reduce((sum, item) => sum + item.lineTotal, 0),
      ),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
