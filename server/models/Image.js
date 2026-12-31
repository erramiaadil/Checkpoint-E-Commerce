import mongoose from "mongoose";

// Uploaded product photos live in the database, not on the server's disk,
// because most hosts wipe that disk on every restart or deployment.
const imageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
  },
  { timestamps: true },
);

export default mongoose.model("Image", imageSchema);
