const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
  name: String,
  priority: Number,
});

module.exports = mongoose.model('Todo', todoSchema);

const todoSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: [true, 'Enter a task name.'] },
  priority: {
    type: Number,
    required: true,
    default: 1,
    min: [1, 'Priority must be at least 1.'],
    validate: [Number.isSafeInteger, 'Priority must be a whole number.'],
  },
  done: { type: Boolean, default: false },
}, { timestamps: true });