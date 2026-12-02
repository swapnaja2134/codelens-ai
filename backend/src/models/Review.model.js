const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    language: {
      type: String,
      required: true,
      default: "javascript",
    },
    originalCode: {
      type: String,
      required: true,
    },
    aiResponse: {
      type: String,
      required: true,
    },
    reviewMode: {
      type: String,
      enum: ["review", "optimize", "explain","tests"],
      default: "review",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);