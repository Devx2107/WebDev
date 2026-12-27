require("dotenv").config({ quiet: true });
const { randomBytes } = require("node:crypto");
const mongoose = require("mongoose");
const createApp = require("./app");
const User = require("./models/User");
const Todo = require("./models/Todo");

async function start() {
  const port = process.env.PORT || 3333;
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/todo_app";
  if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET) {
    throw new Error("Set SESSION_SECRET in production.");
  }
  const secret = process.env.SESSION_SECRET || randomBytes(32).toString("hex");

  await mongoose.connect(uri);
  await Promise.all([User.init(), Todo.init()]);
  const app = createApp(secret);
  app.listen(port, (error) => {
    if (error) {
      console.error("Could not start the server:", error.message);
      mongoose.disconnect();
      process.exitCode = 1;
      return;
    }
    console.log("Todo API listening on http://localhost:" + port);
  });
}

start().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
