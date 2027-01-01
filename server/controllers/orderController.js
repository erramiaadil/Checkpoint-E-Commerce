import mongoose from "mongoose";
import { ordersPlaced } from "../middleware/metrics.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { audit } from "../utils/audit.js";
import { logger } from "../utils/logger.js";
import { roundMoney } from "../utils/money.js";
import { withStatus } from "../utils/orderStages.js";
import { paginate } from "../utils/paginate.js";
import { contains, readText, readTimeZone } from "../utils/query.js";

// The short number shown on the site
const orderNumber = (order) => `#${String(order._id).slice(-8).toUpperCase()}`;

// Put back stock that was reserved for an order that could not be completed
const releaseStock = async (reserved) => {
  for (const { product, qty } of reserved) {
    await Product.findByIdAndUpdate(product, { $inc: { stock: qty } });
  }
};

// Reads what the customer wants as product id -> quantity. Repeated lines for
// the same product are combined.
export const readOrderItems = (orderItems) => {
  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    return { problem: "No order items provided" };
  }
  const quantities = new Map();
  for (const item of orderItems) {
    if (typeof item?._id !== "string" || !mongoose.isValidObjectId(item._id)) {
      return { problem: "Invalid product ID" };
    }
    if (!Number.isInteger(item.qty) || item.qty < 1) {
      return { problem: "Quantity must be a whole number of at least 1" };
    }
    quantities.set(item._id, (quantities.get(item._id) ?? 0) + item.qty);
  }
  return { quantities };
};

// @desc    Create new order & decrement product inventory
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res) => {
  const reserved = [];

  try {
    const { orderItems, shippingAddress, paymentMethod } = req.body ?? {};

    // 1. Only the product id and quantity are taken from the client
    const { quantities, problem } = readOrderItems(orderItems);
    if (problem) return res.status(400).json({ message: problem });

    // 2. Build the order lines from the database, including the price
    const items = [];
    for (const [id, qty] of quantities) {
      const product = await Product.findById(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Only ${product.stock} units left.`,
        });
      }
      items.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        qty,
      });
    }

    const itemsPrice = roundMoney(
      items.reduce((sum, item) => sum + item.price * item.qty, 0),
    );
    const shippingPrice = 0; // Free shipping

    const order = new Order({
      orderItems: items,
      user: req.user._id,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice: roundMoney(itemsPrice + shippingPrice),
    });

    // 3. Reject incomplete orders before touching any stock
    await order.validate();

    // 4. Reserve stock. The stock condition makes each update atomic, so two
    //    simultaneous orders cannot both take the last unit.
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.qty } },
        { $inc: { stock: -item.qty } },
      );
      if (!updated) {
        await releaseStock(reserved.splice(0));
        return res
          .status(400)
          .json({ message: `Insufficient stock for "${item.name}".` });
      }
      reserved.push(item);
    }

    const createdOrder = await order.save();
    reserved.length = 0; // The order now owns this stock

    ordersPlaced.inc();
    await audit(
      req.user,
      "order.placed",
      orderNumber(createdOrder),
      `$${createdOrder.totalPrice.toFixed(2)}`,
    );
    res.status(201).json(createdOrder);
  } catch (error) {
    try {
      await releaseStock(reserved);
    } catch (releaseError) {
      logger.error({ err: releaseError }, "Failed to restore stock");
    }
    if (error.name !== "ValidationError") throw error;
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json(
    orders.map((order) => ({
      ...order.toObject(),
      itemCount: order.orderItems.reduce((sum, item) => sum + item.qty, 0),
    })),
  );
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email",
  );

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  // Ensure only the owner, staff or an admin can view this specific order.
  // There is no owner left if the customer's account was deleted.
  if (
    String(order.user?._id) !== String(req.user._id) &&
    req.user.role === "customer"
  ) {
    return res
      .status(403)
      .json({ message: "Not authorized to view this order" });
  }

  res.json(order);
};

// @desc    Search and filter all orders, newest first, one page at a time
// @route   GET /api/orders?search=&status=&from=&to=&timeZone=&page=
// @access  Private/Staff
export const getAllOrders = async (req, res) => {
  const search = readText(req.query.search);
  const status = readText(req.query.status);
  const timeZone = readTimeZone(req.query.timeZone);

  // Days are compared as text such as "2026-12-31", in the admin's time zone.
  // Both days are included.
  const day = {
    $dateToString: {
      date: "$createdAt",
      format: "%Y-%m-%d",
      timezone: timeZone,
    },
  };
  const days = [
    ["$gte", readText(req.query.from)],
    ["$lte", readText(req.query.to)],
  ]
    .filter(([, date]) => /^\d{4}-\d{2}-\d{2}$/.test(date))
    .map(([compare, date]) => ({ [compare]: [day, date] }));

  const pipeline = [
    withStatus,
    ...(status ? [{ $match: { status } }] : []),
    ...(days.length ? [{ $match: { $expr: { $and: days } } }] : []),
    {
      $lookup: {
        from: User.collection.name,
        localField: "user",
        foreignField: "_id",
        pipeline: [{ $project: { name: 1, email: 1 } }],
        as: "user",
      },
    },
    { $addFields: { user: { $first: "$user" } } },
  ];
  if (search) {
    pipeline.push(
      {
        $addFields: {
          // The short number shown on the site: # and the last 8 characters
          number: {
            $concat: ["#", { $substrCP: [{ $toString: "$_id" }, 16, 8] }],
          },
        },
      },
      {
        $match: {
          $or: ["number", "user.name", "user.email"].map((field) => ({
            [field]: contains(search),
          })),
        },
      },
      { $unset: "number" },
    );
  }

  res.json(
    await paginate(Order, pipeline, {
      query: req.query,
      sort: { createdAt: -1 },
    }),
  );
};

// Each step an order can move to, where it must come from, and what to record.
// null matches orders placed before statuses existed.
const STEPS = {
  shipped: {
    from: ["processing", null],
    changes: () => ({ shippedAt: new Date() }),
  },
  delivered: {
    from: ["shipped"],
    changes: () => ({ isDelivered: true, deliveredAt: new Date() }),
  },
  cancelled: {
    from: ["processing", null], // Once shipped, the goods have left the shop
    changes: () => ({ cancelledAt: new Date() }),
  },
};

// @desc    Move an order to its next step, or cancel it
// @route   PUT /api/orders/:id/status
// @access  Private/Staff to ship and deliver, Private/Admin to cancel
export const updateOrderStatus = async (req, res) => {
  const status = req.body?.status;
  if (typeof status !== "string" || !Object.hasOwn(STEPS, status)) {
    return res.status(400).json({ message: "Unknown order status" });
  }
  if (status === "cancelled" && req.user.role !== "admin") {
    return res.status(403).json({ message: "Only an admin can cancel orders" });
  }

  // Checking and changing the status in one step means two admins can't
  // both cancel an order and put its stock back twice.
  const { from, changes } = STEPS[status];
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, status: { $in: from }, isDelivered: { $ne: true } },
    { $set: { status, ...changes() } },
    { returnDocument: "after" },
  );

  if (!order) {
    const current = await Order.findById(req.params.id);
    return current
      ? res.status(409).json({
          message: `This order is ${current.status}, so it can't be marked as ${status}. Refresh the page to see its latest status.`,
        })
      : res.status(404).json({ message: "Order not found" });
  }

  await audit(req.user, `order.${status}`, orderNumber(order));

  if (status === "cancelled") {
    try {
      await releaseStock(order.orderItems);
    } catch (error) {
      logger.error({ err: error }, "Failed to restore stock");
      return res.status(500).json({
        message:
          "The order is cancelled, but its stock couldn't all be put back. Check the stock of its products.",
      });
    }
  }
  res.json(order);
};
