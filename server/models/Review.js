import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Product",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    rating: {
      type: Number,
      required: [true, "Choose a rating from 1 to 5 stars"],
      min: [1, "Choose a rating from 1 to 5 stars"],
      max: [5, "Choose a rating from 1 to 5 stars"],
      validate: {
        validator: Number.isInteger,
        message: "Choose a rating from 1 to 5 stars",
      },
    },
    comment: {
      type: String,
      required: [true, "Write a comment"],
      trim: true,
      maxlength: [1000, "Keep your comment under 1000 characters"],
    },
    // True when the customer had ordered the product at the time of writing
    verifiedPurchase: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// One review per customer for each product
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
