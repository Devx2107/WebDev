const mongoose = require("mongoose");

const TodoSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    status: { type: String, required: true, default: "pending", trim: true },
    priority: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  },
  { versionKey: false },
);

TodoSchema.index({ user_id: 1, priority: 1 });

module.exports = mongoose.model("Todo", TodoSchema);
