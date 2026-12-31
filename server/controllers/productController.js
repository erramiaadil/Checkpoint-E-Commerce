import mongoose from "mongoose";
import { CATEGORIES } from "../constants.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
import User from "../models/User.js";
import { joinOne } from "../utils/joinOne.js";
import { onlySales } from "../utils/orderStages.js";
import { paginate } from "../utils/paginate.js";
import { publicName } from "../utils/publicName.js";
import { contains, readNumber, readText } from "../utils/query.js";

const SORTS = {
  newest: { createdAt: -1 },
  priceLow: { price: 1 },
  priceHigh: { price: -1 },
  rating: { rating: -1 },
  stockLow: { stock: 1 },
};
const HOME_ROW = 4; // Products in each row of the home page
const HOME_REVIEWS = 3;
const NEWEST_FIRST = { $sort: { createdAt: -1, _id: -1 } };

// What each category holds: how many products, a photo and its price range
const summariseCategories = () =>
  Product.aggregate([
    NEWEST_FIRST,
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
        image: { $first: "$image" },
        lowest: { $min: "$price" },
        highest: { $max: "$price" },
      },
    },
  ]);

// Only the shop's own categories that contain something, in the shop's order
const inShopOrder = (summaries) =>
  CATEGORIES.flatMap((name) => {
    const found = summaries.find((summary) => summary._id === name);
    return found ? [{ name, count: found.count, image: found.image }] : [];
  });

// @desc    Search, filter and sort products, one page at a time
// @route   GET /api/products?keyword=&category=&min=&max=&stock=in&sort=&page=&limit=
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const keyword = readText(req.query.keyword);
    const category = readText(req.query.category);
    const sort = readText(req.query.sort);

    const summaries = await summariseCategories();
    const lowest = summaries.length
      ? Math.floor(Math.min(...summaries.map((c) => c.lowest)))
      : 0;
    const highest = summaries.length
      ? Math.ceil(Math.max(...summaries.map((c) => c.highest)))
      : 0;
    const inLimits = (price) => Math.min(highest, Math.max(lowest, price));
    const min = inLimits(readNumber(req.query.min, lowest));
    const max = Math.max(min, inLimits(readNumber(req.query.max, highest)));

    const filters = { price: { $gte: min, $lte: max } };
    if (keyword) {
      filters.$or = [
        { name: contains(keyword) },
        { category: contains(keyword) },
      ];
    }
    if (readText(req.query.stock) === "in") filters.stock = { $gt: 0 };

    // The counts beside the categories ignore the chosen category, so they
    // show what choosing another one would give
    const counts = await Product.aggregate([
      { $match: filters },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    const results = await paginate(
      Product,
      [
        { $match: filters },
        ...(category && category !== "All" ? [{ $match: { category } }] : []),
      ],
      {
        query: req.query,
        size: 12,
        sort: Object.hasOwn(SORTS, sort) ? SORTS[sort] : SORTS.newest,
      },
    );

    res.json({
      ...results,
      price: { min, max, lowest, highest },
      categories: [
        {
          name: "All",
          count: counts.reduce((sum, { count }) => sum + count, 0),
        },
        ...inShopOrder(summaries).map(({ name }) => ({
          name,
          count: counts.find(({ _id }) => _id === name)?.count ?? 0,
        })),
      ],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// The products ordered most, leaving out any that are no longer sold
const findBestSellers = () =>
  Order.aggregate([
    onlySales,
    { $unwind: "$orderItems" },
    {
      $group: {
        _id: "$orderItems.product",
        units: { $sum: "$orderItems.qty" },
      },
    },
    {
      $lookup: {
        from: Product.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: "$product" },
    { $sort: { units: -1, _id: -1 } },
    { $limit: HOME_ROW },
    { $replaceRoot: { newRoot: "$product" } },
  ]);

// The latest reviews with four stars or more
const findHomeReviews = async () => {
  const reviews = await Review.aggregate([
    { $match: { rating: { $gte: 4 } } },
    ...joinOne(Product, "product", { name: 1, image: 1 }),
    { $match: { "product._id": { $exists: true } } },
    NEWEST_FIRST,
    { $limit: HOME_REVIEWS },
    ...joinOne(User, "user", { name: 1 }),
  ]);
  // One or two would look like nobody buys here
  if (reviews.length < HOME_REVIEWS) return [];
  return reviews.map(
    ({ _id, rating, comment, verifiedPurchase, product, user }) => ({
      _id,
      rating,
      comment,
      verifiedPurchase,
      product,
      name: publicName(user?.name),
    }),
  );
};

// @desc    Get what the home page shows
// @route   GET /api/products/home
// @access  Public
export const getHome = async (req, res) => {
  try {
    const [
      [featured],
      summaries,
      bestSellers,
      newArrivals,
      reviews,
    ] = await Promise.all([
      Product.aggregate([
        { $match: { stock: { $gt: 0 } } },
        { $sort: { rating: -1, createdAt: -1, _id: -1 } },
        { $limit: 1 },
      ]),
      summariseCategories(),
      findBestSellers(),
      Product.aggregate([NEWEST_FIRST, { $limit: HOME_ROW }]),
      findHomeReviews(),
    ]);
    res.json({
      featured: featured ?? null,
      categories: inShopOrder(summaries),
      bestSellers,
      newArrivals,
      reviews,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get the categories shoppers can browse, and all that products can use
// @route   GET /api/products/categories
// @access  Public
export const getCategories = async (req, res) => {
  try {
    const inUse = inShopOrder(await summariseCategories());
    res.json({ inUse: inUse.map(({ name }) => name), all: CATEGORIES });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get four other products, starting with the same category
// @route   GET /api/products/:id/related
// @access  Public
export const getRelatedProducts = async (req, res) => {
  try {
    const product = mongoose.isValidObjectId(req.params.id)
      ? await Product.findById(req.params.id)
      : null;
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(
      await Product.aggregate([
        { $match: { _id: { $ne: product._id } } },
        {
          $addFields: {
            sameCategory: { $eq: ["$category", product.category] },
          },
        },
        { $sort: { sameCategory: -1, createdAt: -1, _id: -1 } },
        { $limit: 4 },
        { $unset: "sameCategory" },
      ]),
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Invalid product ID" });
  }
};

// @desc    Create a new product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res) => {
  try {
    const { name, price, description, category, stock, image, images, specs } =
      req.body;
    const product = new Product({
      name,
      price,
      description,
      category,
      stock,
      image,
      images,
      specs,
    });
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    Object.assign(product, req.body);
    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Set a product's stock
// @route   PUT /api/products/:id/stock
// @access  Private/Admin
export const updateStock = async (req, res) => {
  try {
    const { stock, previous } = req.body ?? {};
    if (![stock, previous].every((n) => Number.isSafeInteger(n) && n >= 0)) {
      return res
        .status(400)
        .json({ message: "Stock must be a whole number of 0 or more" });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Only change the stock the admin was looking at. If a customer has bought
    // one since, saving would put that sold item back on sale.
    const updated = await Product.findOneAndUpdate(
      { _id: req.params.id, stock: previous },
      { $set: { stock } },
      { returnDocument: "after" },
    );
    if (updated) return res.json(updated);

    const current = await Product.findById(req.params.id);
    if (!current) return res.status(404).json({ message: "Product not found" });
    res.status(409).json({
      message: `The stock of ${current.name} changed to ${current.stock} while you were editing. Check it and try again.`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    await product.deleteOne();
    await Review.deleteMany({ product: product._id });
    res.json({ message: "Product removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
