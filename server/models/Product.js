import mongoose from "mongoose";
import { CATEGORIES } from "../constants.js";

// The product form uses the same limits (ExtraPhotosField and SpecsField)
const MAX_EXTRA_PHOTOS = 7;
const MAX_SPECS = 20;

const specSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: [true, "Give each specification a name"],
      trim: true,
      maxlength: [60, "Keep specification names under 60 characters"],
    },
    value: {
      type: String,
      required: [true, "Give each specification a value"],
      trim: true,
      maxlength: [200, "Keep specification values under 200 characters"],
    },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a product name"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Please provide a product description"],
    },
    price: {
      type: Number,
      required: [true, "Please provide a product price"],
      default: 0.0,
      min: [0, "The price can't be negative"],
    },
    category: {
      type: String,
      required: [true, "Please provide a product category"],
      // A product with an older category can keep it when something else changes
      validate: {
        validator(category) {
          return !this.isModified("category") || CATEGORIES.includes(category);
        },
        message: `Choose one of these categories: ${CATEGORIES.join(", ")}`,
      },
    },
    stock: {
      type: Number,
      required: [true, "Please provide stock quantity"],
      default: 0,
      min: [0, "The stock can't be negative"],
      validate: {
        validator: Number.isInteger,
        message: "The stock must be a whole number",
      },
    },
    image: {
      type: String,
      required: [true, "Please provide a product image URL"],
    },
    // Extra photos, shown after `image` on the product page
    images: {
      type: [String],
      validate: [
        {
          validator: (images) => images.length <= MAX_EXTRA_PHOTOS,
          message: `A product can have ${MAX_EXTRA_PHOTOS} extra photos`,
        },
        {
          validator: (images) =>
            images.every((image) => /^(https?:\/\/|\/images\/)\S+$/i.test(image)),
          message: "Extra photos must be uploaded, or a web address",
        },
      ],
    },
    specs: {
      type: [specSchema],
      validate: {
        validator: (specs) => specs.length <= MAX_SPECS,
        message: `A product can have ${MAX_SPECS} specifications`,
      },
    },
    rating: {
      type: Number,
      default: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Product", productSchema);
