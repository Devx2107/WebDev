const mongoose = require("mongoose");

function validateId(req, res, next) {
  const id = req.method === "POST" ? req.body?._id : req.query._id;
  if (typeof id !== "string" || !mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ error: "A valid todo _id is required." });
  }
  req.todoId = id;
  next();
}

function validateFields(req, res, next) {
  const input = req.method === "POST" ? req.body : req.query;
  const fields = {};

  for (const key of ["name", "description", "status"]) {
    const value = input[key];
    if (value === undefined) continue;
    if (typeof value !== "string" || (key !== "description" && !value.trim())) {
      return res.status(400).json({ error: "Invalid " + key + "." });
    }
    fields[key] = value.trim();
  }

  if (input.priority !== undefined) {
    const priority = typeof input.priority === "string" ? Number(input.priority) : input.priority;
    if (!Number.isSafeInteger(priority) || priority < 1) {
      return res.status(400).json({ error: "Priority must be a positive integer." });
    }
    fields.priority = priority;
  }

  if (req.method === "GET" && !fields.name) {
    return res.status(400).json({ error: "A todo name is required." });
  }
  if (!Object.keys(fields).length) {
    return res.status(400).json({ error: "Provide at least one field to update." });
  }
  req.todoFields = fields;
  next();
}

// Serialize requests so overlapping changes cannot claim the same priority.
let pending = Promise.resolve();

function inOrder(handler) {
  return (req, res) => {
    const run = () => handler(req, res);
    pending = pending.then(run, run);
    return pending;
  };
}

module.exports = { validateId, validateFields, inOrder };
