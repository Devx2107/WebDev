const Todo = require("../models/Todo");

async function getTodos(req, res) {
  const todos = await Todo.find().sort({ priority: 1 });
  res.json({ todos });
}

async function addTodo(req, res) {
  let { priority } = req.todoFields;
  const append = priority === undefined;
  const insert = !append && (await Todo.exists({ priority }));
  if (append || insert) {
    const last = await Todo.findOne().sort({ priority: -1 });
    if (last?.priority === Number.MAX_SAFE_INTEGER) {
      return res.status(409).json({ error: "No higher priority number is available." });
    }
    if (append) priority = (last?.priority ?? 0) + 1;
  }
  if (insert) {
    // Make room when inserting at an occupied priority.
    await Todo.updateMany({ priority: { $gte: priority } }, { $inc: { priority: 1 } });
  }
  const todo = await Todo.create({ ...req.todoFields, priority });
  res.status(201).json({ todo });
}

async function deleteTodo(req, res) {
  const todo = await Todo.findByIdAndDelete(req.todoId).orFail();
  await Todo.updateMany({ priority: { $gt: todo.priority } }, { $inc: { priority: -1 } });
  res.json({ todo });
}

async function swapPriorities(todo, other, changes = {}) {
  const { priority } = todo;
  todo.set({ ...changes, priority: other.priority });
  await todo.validate();
  await Todo.bulkWrite([
    {
      updateOne: {
        filter: { _id: todo._id },
        update: { $set: { ...changes, priority: todo.priority } },
      },
    },
    {
      updateOne: {
        filter: { _id: other._id },
        update: { $set: { priority } },
      },
    },
  ]);
}

async function updateTodo(req, res) {
  const todo = await Todo.findById(req.todoId).orFail();
  const { priority } = req.todoFields;
  if (priority !== undefined && priority !== todo.priority) {
    const other = await Todo.findOne({ priority });
    if (other) {
      await swapPriorities(todo, other, req.todoFields);
      return res.json({ todo });
    }
  }
  todo.set(req.todoFields);
  await todo.save();
  res.json({ todo });
}

function changePriority(direction) {
  return async (req, res) => {
    const todo = await Todo.findById(req.todoId).orFail();
    const up = direction === "increase";
    // Lower numbers come first. Look for the closest neighbor even if there is a gap.
    const priority = up ? { $lt: todo.priority } : { $gt: todo.priority };
    const neighbor = await Todo.findOne({ priority }).sort({ priority: up ? -1 : 1 });
    if (!neighbor) {
      const error = up ? "The first todo cannot move up." : "The last todo cannot move down.";
      return res.status(409).json({ error });
    }
    await swapPriorities(todo, neighbor);
    res.json({ todo });
  };
}

module.exports = {
  getTodos,
  addTodo,
  updateTodo,
  deleteTodo,
  increasePriority: changePriority("increase"),
  decreasePriority: changePriority("decrease"),
};
