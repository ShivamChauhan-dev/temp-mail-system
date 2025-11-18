import mongoose from "mongoose";

const TempEmailSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  tag: {
    type: String,
    required: true,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400, // Auto-delete after 24 hours (1 day)
  },
});

export default mongoose.models.TempEmail ||
  mongoose.model("TempEmail", TempEmailSchema);
