import Order from "../models/Order.js";
import User from "../models/User.js";
import { paginate } from "../utils/paginate.js";

// @desc    Get customers with their order totals, biggest spenders first
// @route   GET /api/users?page=
// @access  Private/Admin
export const getCustomers = async (req, res) => {
  try {
    const pipeline = [
      { $match: { role: "customer" } },
      {
        $lookup: {
          from: Order.collection.name,
          localField: "_id",
          foreignField: "user",
          pipeline: [{ $project: { status: 1, totalPrice: 1 } }],
          as: "orders",
        },
      },
      // Name each field, so nothing private is ever sent by accident
      {
        $project: {
          name: 1,
          email: 1,
          createdAt: 1,
          orderCount: { $size: "$orders" },
          spent: {
            $sum: {
              $map: {
                input: "$orders",
                in: {
                  $cond: [
                    { $eq: ["$$this.status", "cancelled"] },
                    0,
                    "$$this.totalPrice",
                  ],
                },
              },
            },
          },
        },
      },
    ];
    res.json(
      await paginate(User, pipeline, { query: req.query, sort: { spent: -1 } }),
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
