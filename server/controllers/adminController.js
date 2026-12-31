import { LOW_STOCK_LIMIT } from "../constants.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { onlySales, withStatus } from "../utils/orderStages.js";
import { readTimeZone } from "../utils/query.js";

const RANGES = {
  week: { unit: "day", count: 7 },
  month: { unit: "day", count: 30 },
  year: { unit: "month", count: 12 },
};

const DAY = 24 * 60 * 60 * 1000;

// The days or months of a range, oldest first, ending with the current one.
// Keys look like "2026-12-31" or "2026-12", so they also sort by date.
const makePeriods = ({ unit, count }, timeZone) => {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type) => Number(today.find((p) => p.type === type).value);
  const [year, month, day] = [part("year"), part("month") - 1, part("day")];

  return Array.from({ length: count }, (_, i) => {
    const back = count - 1 - i;
    const date = new Date(
      unit === "day"
        ? Date.UTC(year, month, day - back)
        : Date.UTC(year, month - back, 1),
    );
    const label = (options) =>
      date.toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
    const dayLabel = { day: "numeric", month: "short" };
    return {
      key: date.toISOString().slice(0, unit === "day" ? 10 : 7),
      start: date,
      short: label(unit === "day" ? dayLabel : { month: "short" }),
      long: label(
        unit === "day" ? dayLabel : { month: "long", year: "numeric" },
      ),
    };
  });
};

// @desc    Get the headline figures of the shop
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getStats = async (req, res) => {
  try {
    const [[orders], [products]] = await Promise.all([
      Order.aggregate([
        withStatus,
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            sales: {
              $sum: {
                $cond: [{ $eq: ["$status", "cancelled"] }, 0, "$totalPrice"],
              },
            },
            toDeliver: {
              $sum: {
                $cond: [{ $in: ["$status", ["processing", "shipped"]] }, 1, 0],
              },
            },
          },
        },
      ]),
      Product.aggregate([
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            lowStock: {
              $sum: { $cond: [{ $lte: ["$stock", LOW_STOCK_LIMIT] }, 1, 0] },
            },
          },
        },
      ]),
    ]);
    res.json({
      totalSales: orders?.sales ?? 0,
      orders: orders?.count ?? 0,
      toDeliver: orders?.toDeliver ?? 0,
      products: products?.count ?? 0,
      lowStock: products?.lowStock ?? 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get sales over time, best sellers and sales by category
// @route   GET /api/admin/sales?range=week|month|year&timeZone=Europe/Paris
// @access  Private/Admin
export const getSales = async (req, res) => {
  try {
    const { range } = req.query;
    if (typeof range !== "string" || !Object.hasOwn(RANGES, range)) {
      return res.status(400).json({ message: "Unknown period" });
    }
    const timeZone = readTimeZone(req.query.timeZone);
    const { unit } = RANGES[range];
    const periods = makePeriods(RANGES[range], timeZone);

    const inRange = [
      withStatus,
      onlySales,
      // A quick first cut, with a day to spare for time zones
      {
        $match: {
          createdAt: { $gte: new Date(periods[0].start.getTime() - DAY) },
        },
      },
      {
        $addFields: {
          period: {
            $dateToString: {
              date: "$createdAt",
              format: unit === "day" ? "%Y-%m-%d" : "%Y-%m",
              timezone: timeZone,
            },
          },
        },
      },
      { $match: { period: { $in: periods.map((p) => p.key) } } },
    ];
    const itemTotals = {
      units: { $sum: "$orderItems.qty" },
      sales: { $sum: { $multiply: ["$orderItems.qty", "$orderItems.price"] } },
    };

    const [totals, bestSellers, categories] = await Promise.all([
      Order.aggregate([
        ...inRange,
        {
          $group: {
            _id: "$period",
            sales: { $sum: "$totalPrice" },
            orders: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        ...inRange,
        { $sort: { createdAt: -1 } }, // Use each product's most recent name
        { $unwind: "$orderItems" },
        {
          $group: {
            _id: "$orderItems.product",
            name: { $first: "$orderItems.name" },
            ...itemTotals,
          },
        },
        { $sort: { units: -1, sales: -1, _id: 1 } },
        { $limit: 5 },
      ]),
      Order.aggregate([
        ...inRange,
        { $unwind: "$orderItems" },
        {
          $lookup: {
            from: Product.collection.name,
            localField: "orderItems.product",
            foreignField: "_id",
            pipeline: [{ $project: { category: 1 } }],
            as: "product",
          },
        },
        {
          $group: {
            _id: {
              $ifNull: [{ $first: "$product.category" }, "Deleted products"],
            },
            ...itemTotals,
          },
        },
        { $sort: { sales: -1, _id: 1 } },
      ]),
    ]);

    const byPeriod = new Map(totals.map((total) => [total._id, total]));
    res.json({
      sales: totals.reduce((sum, total) => sum + total.sales, 0),
      orders: totals.reduce((sum, total) => sum + total.orders, 0),
      periods: periods.map(({ key, short, long }) => ({
        key,
        short,
        long,
        sales: byPeriod.get(key)?.sales ?? 0,
        orders: byPeriod.get(key)?.orders ?? 0,
      })),
      bestSellers,
      categories: categories.map(({ _id, ...total }) => ({
        _id,
        name: _id,
        ...total,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
