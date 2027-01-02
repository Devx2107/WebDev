const { before, beforeEach, after, test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const request = require("supertest");
const createApp = require("../app");
const Todo = require("../models/Todo");

const dbName = "todo_test_" + randomUUID();
const app = createApp();

before(async () => {
  await mongoose.connect(process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017", {
    dbName,
    serverSelectionTimeoutMS: 5000,
  });
  await Todo.init();
});

beforeEach(async () => {
  await Todo.deleteMany({});
});

after(async () => {
  try {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) {
      await mongoose.connection.dropDatabase();
    }
  } finally {
    await mongoose.disconnect();
  }
});

async function add(name, fields = {}) {
  const response = await request(app)
    .get("/add-todo")
    .query({ name, ...fields })
    .expect(201);
  return response.body.todo;
}

async function list() {
  const response = await request(app).get("/todos").expect(200);
  return response.body.todos;
}

test("account routes are absent and the shared list needs no cookies", async () => {
  for (const path of ["/signup", "/login", "/logout"]) {
    await request(app).post(path).expect(404);
  }
  const response = await request(app).get("/add-todo").query({ name: "Shared" }).expect(201);
  assert.equal(response.headers["set-cookie"], undefined);
  assert.deepEqual(await list(), [response.body.todo]);
});

test("add, read, edit and delete persist the requested fields", async () => {
  const todo = await add("Read", { description: "Chapter 1", status: "open", priority: 1 });
  assert.equal(todo.description, "Chapter 1");
  assert.equal(todo.status, "open");
  await request(app)
    .post("/update-todo")
    .type("form")
    .send({ _id: todo._id, status: "in progress" })
    .expect(200);
  assert.deepEqual(await list(), [{ ...todo, status: "in progress" }]);
  const second = await add("Review");
  assert.equal(second.status, "pending");
  assert.equal(second.priority, 2);
  const fields = { name: "Read again", description: "", status: "done", priority: 2 };
  await request(app)
    .post("/update-todo")
    .send({ _id: todo._id, ...fields })
    .expect(200);
  assert.deepEqual(await list(), [
    { ...second, priority: 1 },
    { ...todo, ...fields },
  ]);
  await request(app).get("/delete-todo").query({ _id: second._id }).expect(200);
  assert.deepEqual(await list(), [{ ...todo, ...fields, priority: 1 }]);
  await request(app).get("/delete-todo").query({ _id: second._id }).expect(404);
});

test("priority changes swap neighbors and reject the first and last boundaries", async () => {
  const first = await add("First");
  await request(app).get("/increase-priority").query({ _id: first._id }).expect(409);
  await request(app).get("/decrease-priority").query({ _id: first._id }).expect(409);
  const last = await add("Last", { priority: 5 });
  const middle = await add("Middle", { priority: 5 });
  assert.deepEqual(
    (await list()).map((t) => t.priority),
    [1, 5, 6],
  );
  await request(app).get("/increase-priority").query({ _id: first._id }).expect(409);
  await request(app).get("/decrease-priority").query({ _id: last._id }).expect(409);
  await request(app).get("/increase-priority").query({ _id: middle._id }).expect(200);
  assert.deepEqual(
    (await list()).map((t) => t.name),
    ["Middle", "First", "Last"],
  );
  await request(app).get("/decrease-priority").query({ _id: first._id }).expect(200);
  assert.deepEqual(
    (await list()).map((t) => t.name),
    ["Middle", "Last", "First"],
  );
});

test("the shared list leaves previously private todos untouched", async () => {
  const previous = mongoose.connection.collection("todos");
  const { insertedId } = await previous.insertOne({ name: "Private", priority: 1 });
  const todo = await add("Shared");
  assert.equal(todo.priority, 1);
  assert.deepEqual(await list(), [todo]);
  await request(app).get("/delete-todo").query({ _id: insertedId.toString() }).expect(404);
  assert.ok(await previous.findOne({ _id: insertedId }));
});

test("invalid inputs and browser probes leave the list unchanged", async () => {
  const todo = await add("Keep");
  await request(app).get("/add-todo").query({ name: " " }).expect(400);
  await request(app).get("/add-todo").query({ name: "Bad", priority: 1.5 }).expect(400);
  await request(app).get("/increase-priority").query({ _id: "invalid" }).expect(400);
  await request(app)
    .post("/update-todo")
    .send({ _id: todo._id, priority: { toString: null } })
    .expect(400);
  await request(app).post("/update-todo").send({ _id: todo._id, unknown: "bad" }).expect(400);
  await request(app)
    .post("/update-todo")
    .send({ _id: todo._id, name: { $ne: "" } })
    .expect(400);
  await request(app).head("/delete-todo").query({ _id: todo._id }).expect(405);
  await request(app)
    .get("/delete-todo")
    .set("Sec-Fetch-Site", "cross-site")
    .query({ _id: todo._id })
    .expect(403);
  assert.deepEqual(await list(), [todo]);
});

test("overlapping appends get distinct priorities", async () => {
  await Promise.all(["A", "B", "C", "D"].map((name) => add(name)));
  assert.deepEqual(
    (await list()).map((t) => t.priority),
    [1, 2, 3, 4],
  );
});
