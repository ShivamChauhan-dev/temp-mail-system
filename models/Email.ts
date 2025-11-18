import mongoose from "mongoose";

const EmailSchema = new mongoose.Schema({
  oid: {
    type: String,
    required: true,
    unique: true,
  },
  tag: {
    type: String,
    required: true,
    index: true,
  },
  from: String,
  subject: String,
  text: String,
  html: String,
  timestamp: Number,
  receivedAt: {
    type: Date,
    default: Date.now,
  },
  // Auto-delete after 7 days
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 604800, // 7 days in seconds
  },
});

// Index for faster queries
EmailSchema.index({ tag: 1, timestamp: -1 });

export default mongoose.models.Email || mongoose.model("Email", EmailSchema);
