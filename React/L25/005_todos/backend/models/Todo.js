const mongoose = require("mongoose");

const TodoSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    status: { type: String, required: true, default: "pending", trim: true },
    priority: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
      default: 1, // added this to just run it faster doesnt really have a significane 
    },
  },
  { collection: "shared_todos", versionKey: false },
);

TodoSchema.index({ priority: 1 });

module.exports = mongoose.model("Todo", TodoSchema);
