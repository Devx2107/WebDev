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

  // Only these fields can be supplied by the client. Ownership comes from Passport.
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

// Keep overlapping requests for the same list in order on this Express server.
// Different users can still work on their lists concurrently.
const pending = new Map();

function inOrder(handler) {
  return async (req, res) => {
    const key = req.user.id;
    const previous = pending.get(key) || Promise.resolve();
    const run = () => handler(req, res);
    const current = previous.then(run, run);
    pending.set(key, current);
    try {
      await current;
    } finally {
      if (pending.get(key) === current) pending.delete(key);
    }
  };
}

module.exports = { validateId, validateFields, inOrder };
