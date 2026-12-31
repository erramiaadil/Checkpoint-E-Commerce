import mongoose from "mongoose";
import Image from "../models/Image.js";

// Look at the file itself: its name and declared type can't be trusted
const detectType = (file) => {
  if (file.subarray(0, 3).toString("hex") === "ffd8ff") return "image/jpeg";
  if (file.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") {
    return "image/png";
  }
  if (
    file.subarray(0, 4).toString("latin1") === "RIFF" &&
    file.subarray(8, 12).toString("latin1") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
};

// @desc    Upload a product photo (the request body is the file itself)
// @route   POST /api/images
// @access  Private/Admin
export const uploadImage = async (req, res) => {
  try {
    const contentType = Buffer.isBuffer(req.body) && detectType(req.body);
    if (!contentType) {
      return res
        .status(400)
        .json({ message: "Choose a JPG, PNG or WebP photo" });
    }

    const image = new Image({ data: req.body, contentType });
    await image.save();
    // Relative to the API address, so it still works after moving servers
    res.status(201).json({ image: `/images/${image._id}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get an uploaded photo
// @route   GET /api/images/:id
// @access  Public
export const getImage = async (req, res) => {
  try {
    const image =
      mongoose.isValidObjectId(req.params.id) &&
      (await Image.findById(req.params.id));
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }
    res.set({
      "Content-Type": image.contentType,
      "X-Content-Type-Options": "nosniff",
      // A new photo always gets a new address, so browsers can keep this one
      "Cache-Control": "public, max-age=31536000, immutable",
    });
    res.send(image.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
