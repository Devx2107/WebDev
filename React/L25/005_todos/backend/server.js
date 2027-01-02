require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const createApp = require("./app");
const Todo = require("./models/Todo");
const cors = require("cors");

async function start() {
  const port = process.env.PORT || 3333;
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/todo_app";

  await mongoose.connect(uri);
  await Todo.init();
  const app = createApp();
  app.use(cors()); // Allow sabhi ko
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
