import { ROLES } from "../constants.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { audit } from "../utils/audit.js";
import { paginate } from "../utils/paginate.js";
import { contains, readText } from "../utils/query.js";

// @desc    Get users with their order totals, biggest spenders first
// @route   GET /api/users?search=&role=&page=
// @access  Private/Admin
export const getUsers = async (req, res) => {
  const search = readText(req.query.search);
  const role = readText(req.query.role);
  const pipeline = [
    ...(role ? [{ $match: { role } }] : []),
    ...(search
      ? [{ $match: { $or: [{ name: contains(search) }, { email: contains(search) }] } }]
      : []),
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
        role: 1,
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
};

// Admins can't change or delete themselves, so there is always one left
const findOtherUser = async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    res.status(400).json({ message: "You can't do this to your own account" });
    return null;
  }
  const user = await User.findById(req.params.id);
  if (!user) res.status(404).json({ message: "User not found" });
  return user;
};

// @desc    Change a user's role
// @route   PUT /api/users/:id/role
// @access  Private/Admin
export const updateRole = async (req, res) => {
  const role = req.body?.role;
  if (!ROLES.includes(role)) {
    return res.status(400).json({ message: "Unknown role" });
  }
  const user = await findOtherUser(req, res);
  if (!user) return;

  const previous = user.role;
  if (previous !== role) {
    await User.updateOne({ _id: user._id }, { $set: { role } });
    await audit(req.user, "account.role", user.email, `${previous} to ${role}`);
  }
  res.json({ _id: user._id, role });
};

// @desc    Delete a user. Their orders and reviews stay, without a name.
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  const user = await findOtherUser(req, res);
  if (!user) return;

  // A delivery still needs the customer's details
  const open = await Order.exists({
    user: user._id,
    status: { $in: ["processing", "shipped", null] },
    isDelivered: { $ne: true },
  });
  if (open) {
    return res
      .status(409)
      .json({ message: "This user has an order on its way. Finish it first." });
  }
  await user.deleteOne();
  await audit(req.user, "account.deleted", user.email);
  res.json({ message: "User removed" });
};
