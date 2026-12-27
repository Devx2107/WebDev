const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const request = require("supertest");
const createApp = require("../app");
const User = require("../models/User");
const Todo = require("../models/Todo");

const dbName = "todo_test_" + randomUUID();
const sessionSecret = randomUUID();
let app;

before(async () => {
  process.env.NODE_ENV = "test";
  await mongoose.connect(process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017", {
    dbName,
    serverSelectionTimeoutMS: 5000,
  });
  await Promise.all([User.init(), Todo.init()]);
  app = createApp(sessionSecret);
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

async function signIn(username) {
  const agent = request.agent(app);
  const credentials = { username, password: "test password" };
  await agent.post("/signup").send(credentials).expect(201);
  await agent.post("/login").send(credentials).expect(200);
  return agent;
}

async function add(agent, name, fields = {}) {
  const response = await agent
    .get("/add-todo")
    .query({ name, ...fields })
    .expect(201);
  return response.body.todo;
}

async function list(agent) {
  const response = await agent.get("/todos").expect(200);
  return response.body.todos;
}

test("signup hashes passwords and Passport maintains a session until logout", async () => {
  const agent = request.agent(app);
  const credentials = { username: "alice", password: "new password" };
  await agent.get("/todos").expect(401);
  await agent.post("/signup").send({ username: "alice" }).expect(400);
  const signup = await agent.post("/signup").type("form").send(credentials).expect(201);
  assert.equal(signup.body.user.password, undefined);
  const user = await User.findById(signup.body.user._id).select("+password");
  assert.notEqual(user.password, credentials.password);
  await agent.post("/signup").send(credentials).expect(409);
  await agent
    .post("/login")
    .send({ ...credentials, password: "wrong" })
    .expect(401);
  await agent.get("/todos").expect(401);

  const login = await agent.post("/login").type("form").send(credentials).expect(200);
  assert.deepEqual(login.body.user, signup.body.user);
  const cookie = login.headers["set-cookie"][0].split(";")[0];
  assert.deepEqual(await list(agent), []);
  const restartedApp = createApp(sessionSecret);
  await request(restartedApp).get("/todos").set("Cookie", cookie).expect(200);
  await agent.post("/logout").expect(204);
  await agent.get("/todos").expect(401);
  await request(app).get("/todos").set("Cookie", cookie).expect(401);
});

test("add, read, edit and delete persist the requested fields for the logged-in user", async () => {
  const agent = await signIn("writer");
  const todo = await add(agent, "Read", { description: "Chapter 1", status: "open", priority: 1 });
  assert.equal(todo.description, "Chapter 1");
  assert.equal(todo.status, "open");
  await agent
    .post("/update-todo")
    .type("form")
    .send({ _id: todo._id, status: "in progress" })
    .expect(200);
  assert.deepEqual(await list(agent), [{ ...todo, status: "in progress" }]);
  const second = await add(agent, "Review");
  assert.equal(second.status, "pending");
  assert.equal(second.priority, 2);
  const fields = { name: "Read again", description: "", status: "done", priority: 2 };
  await agent
    .post("/update-todo")
    .send({ _id: todo._id, ...fields })
    .expect(200);
  assert.deepEqual(await list(agent), [
    { ...second, priority: 1 },
    { ...todo, ...fields },
  ]);
  await agent.get("/delete-todo").query({ _id: second._id }).expect(200);
  assert.deepEqual(await list(agent), [{ ...todo, ...fields, priority: 1 }]);
  await agent.get("/delete-todo").query({ _id: second._id }).expect(404);
});

test("priority changes swap neighbors and reject the first and last boundaries", async () => {
  const agent = await signIn("planner");
  const first = await add(agent, "First");
  await agent.get("/increase-priority").query({ _id: first._id }).expect(409);
  await agent.get("/decrease-priority").query({ _id: first._id }).expect(409);
  const last = await add(agent, "Last", { priority: 5 });
  const middle = await add(agent, "Middle", { priority: 5 });
  assert.deepEqual(
    (await list(agent)).map((t) => t.priority),
    [1, 5, 6],
  );
  await agent.get("/increase-priority").query({ _id: first._id }).expect(409);
  await agent.get("/decrease-priority").query({ _id: last._id }).expect(409);
  await agent.get("/increase-priority").query({ _id: middle._id }).expect(200);
  assert.deepEqual(
    (await list(agent)).map((t) => t.name),
    ["Middle", "First", "Last"],
  );
  await agent.get("/decrease-priority").query({ _id: first._id }).expect(200);
  assert.deepEqual(
    (await list(agent)).map((t) => t.name),
    ["Middle", "Last", "First"],
  );
});

test("other users cannot read, change, reorder or delete someone else's todos", async () => {
  const owner = await signIn("owner");
  const other = await signIn("other");
  const first = await add(owner, "Private");
  const second = await add(owner, "Also private");
  assert.deepEqual(await list(other), []);
  const own = await add(other, "Mine", { user_id: first.user_id });
  assert.notEqual(own.user_id, first.user_id);
  const id = { _id: first._id };
  await other
    .post("/update-todo")
    .send({ ...id, name: "Changed" })
    .expect(404);
  for (const route of ["/increase-priority", "/decrease-priority", "/delete-todo"]) {
    await other.get(route).query(id).expect(404);
  }
  assert.deepEqual(await list(owner), [first, second]);
  assert.deepEqual(await list(other), [own]);
});

test("invalid inputs and browser probes leave the list unchanged", async () => {
  const agent = await signIn("validator");
  const todo = await add(agent, "Keep");
  await agent.get("/add-todo").query({ name: " " }).expect(400);
  await agent.get("/add-todo").query({ name: "Bad", priority: 1.5 }).expect(400);
  await agent.get("/increase-priority").query({ _id: "invalid" }).expect(400);
  await agent
    .post("/update-todo")
    .send({ _id: todo._id, priority: { toString: null } })
    .expect(400);
  await agent.post("/update-todo").send({ _id: todo._id, user_id: "bad" }).expect(400);
  await agent
    .post("/update-todo")
    .send({ _id: todo._id, name: { $ne: "" } })
    .expect(400);
  await agent.head("/delete-todo").query({ _id: todo._id }).expect(405);
  await agent
    .get("/delete-todo")
    .set("Sec-Fetch-Site", "cross-site")
    .query({ _id: todo._id })
    .expect(403);
  assert.deepEqual(await list(agent), [todo]);
});

test("overlapping appends get distinct priorities", async () => {
  const agent = await signIn("parallel");
  await Promise.all(["A", "B", "C", "D"].map((name) => add(agent, name)));
  assert.deepEqual(
    (await list(agent)).map((t) => t.priority),
    [1, 2, 3, 4],
  );
});

test("unauthenticated users cannot access any todo endpoint", async () => {
  for (const path of [
    "/todos",
    "/add-todo",
    "/delete-todo",
    "/increase-priority",
    "/decrease-priority",
  ]) {
    await request(app).get(path).expect(401);
  }
  await request(app).post("/update-todo").send({ name: "Other" }).expect(401);
});
