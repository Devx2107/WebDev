const router = require("express").Router();
const { requireLogin } = require("../middleware/auth");
const { validateId, validateFields, inOrder } = require("../middleware/todo");
const todos = require("../controllers/todo.controller");

router.use(requireLogin);
router.get("/todos", inOrder(todos.getTodos));
router.get("/add-todo", validateFields, inOrder(todos.addTodo));
router.post("/update-todo", validateId, validateFields, inOrder(todos.updateTodo));
router.get("/delete-todo", validateId, inOrder(todos.deleteTodo));
router.get("/increase-priority", validateId, inOrder(todos.increasePriority));
router.get("/decrease-priority", validateId, inOrder(todos.decreasePriority));

module.exports = router;
