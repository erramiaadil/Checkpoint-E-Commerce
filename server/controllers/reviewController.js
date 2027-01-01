import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
import User from "../models/User.js";
import { audit } from "../utils/audit.js";
import { joinOne } from "../utils/joinOne.js";
import { paginate } from "../utils/paginate.js";
import { publicName } from "../utils/publicName.js";
import { readText } from "../utils/query.js";

const hasOrdered = async (userId, productId) =>
  Boolean(
    await Order.findOne({
      user: userId,
      "orderItems.product": productId,
      status: { $ne: "cancelled" },
    }),
  );

// Keep the average and count stored on the product in step with its reviews
const updateProductRating = async (productId) => {
  const reviews = await Review.find({ product: productId });
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  await Product.findByIdAndUpdate(productId, {
    $set: {
      rating: reviews.length ? total / reviews.length : 0,
      numReviews: reviews.length,
    },
  });
};

const sendError = (res, error) => {
  if (error.code === 11000) {
    return res
      .status(409)
      .json({ message: "You have already reviewed this product" });
  }
  if (error.name === "CastError") {
    return res.status(404).json({ message: "Not found" });
  }
  if (error.name === "ValidationError") {
    const [first] = Object.values(error.errors);
    const message =
      first.name === "CastError" ? `Invalid ${first.path}` : first.message;
    return res.status(400).json({ message });
  }
  throw error;
};

// Finds the review named in the address, making sure it is for this product
const findReview = (req) =>
  Review.findOne({ _id: req.params.reviewId, product: req.params.id });

// @desc    Get the reviews of a product, newest first, with their average
//          and how many there are for each number of stars
// @route   GET /api/products/:id/reviews
// @access  Public
export const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.id })
      .populate("user", "name")
      .sort({ createdAt: -1 });
    const total = reviews.length;
    res.json({
      total,
      average: total
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / total
        : 0,
      stars: [5, 4, 3, 2, 1].map((stars) => ({
        stars,
        count: reviews.filter((review) => review.rating === stars).length,
      })),
      reviews: reviews.map((review) => ({
        _id: review._id,
        user: { _id: review.user?._id, name: publicName(review.user?.name) },
        rating: review.rating,
        comment: review.comment,
        verifiedPurchase: review.verifiedPurchase,
        createdAt: review.createdAt,
      })),
    });
  } catch (error) {
    sendError(res, error);
  }
};

// @desc    Get the reviews of every product, one page at a time
// @route   GET /api/reviews?sort=newest|lowest&page=
// @access  Private/Admin
export const getAllReviews = async (req, res) => {
  try {
    res.json(
      await paginate(
        Review,
        [
          ...joinOne(Product, "product", { name: 1, image: 1 }),
          { $match: { "product._id": { $exists: true } } },
        ],
        {
          query: req.query,
          sort:
            readText(req.query.sort) === "lowest"
              ? { rating: 1 }
              : { createdAt: -1 },
          finish: joinOne(User, "user", { name: 1 }),
        },
      ),
    );
  } catch (error) {
    sendError(res, error);
  }
};

// @desc    Review a product (once per customer)
// @route   POST /api/products/:id/reviews
// @access  Private
export const createReview = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const mine = { product: product._id, user: req.user._id };
    if (await Review.findOne(mine)) {
      return res
        .status(409)
        .json({ message: "You have already reviewed this product" });
    }

    const review = new Review({
      ...mine,
      rating: req.body?.rating,
      comment: req.body?.comment,
      verifiedPurchase: await hasOrdered(req.user._id, product._id),
    });
    await review.save();
    await updateProductRating(product._id);
    res.status(201).json(review);
  } catch (error) {
    sendError(res, error);
  }
};

// @desc    Change your own review
// @route   PUT /api/products/:id/reviews/:reviewId
// @access  Private (author only)
export const updateReview = async (req, res) => {
  try {
    const review = await findReview(req);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    if (String(review.user) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ message: "You can only edit your own review" });
    }

    review.rating = req.body?.rating;
    review.comment = req.body?.comment;
    review.verifiedPurchase = await hasOrdered(req.user._id, review.product);
    await review.save();
    await updateProductRating(review.product);
    res.json(review);
  } catch (error) {
    sendError(res, error);
  }
};

// @desc    Delete a review
// @route   DELETE /api/products/:id/reviews/:reviewId
// @access  Private (author or admin)
export const deleteReview = async (req, res) => {
  try {
    const review = await findReview(req);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }
    if (
      String(review.user) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "You can only delete your own review" });
    }

    await review.deleteOne();
    await updateProductRating(review.product);
    await audit(
      req.user,
      "review.deleted",
      "",
      `${review.rating} stars: ${review.comment.slice(0, 80)}`,
    );
    res.json({ message: "Review removed" });
  } catch (error) {
    sendError(res, error);
  }
};
