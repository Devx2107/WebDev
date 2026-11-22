const fs = require("fs/promises");
const path = require("path");
const Todos = require("./schemas/todos.schema");

async function addTodo(newTodo) {
  try {
    let highestPriorityTodo = await Todos.findOne().sort({
      priority: -1,
    });

    let currentTodoPriority = highestPriorityTodo?.priority + 1 || 1;

    /*
    let currentTodo = new Todos({
      name: newTodo,
      priority: currentTodoPriority
    })
    currentTodo.save();

    */
    await Todos.create({
      name: newTodo,
      priority: currentTodoPriority,
    });
  } catch (error) {
    throw error;
  }
}

async function updateTodo(id, newName) {
  try {
  } catch (error) {
    throw error;
  }
}

async function deleteTodo(id) {
  try {
    await Todos.deleteOne({
      _id: id,
    });
  } catch (error) {
    throw error;
  }
}

async function increasePriority(id) {
  try {
    let allTodos = await Todos.find();
    let indx = allTodos.findIndex((item) => item._id == id);

    console.log("index", indx);
    let prevTodo = allTodos[indx - 1];
    let currentTodo = allTodos[indx];
    if (indx <= 0) return;
    if (indx > allTodos.length - 1) return;
    [allTodos[indx - 1], allTodos[indx]] = [allTodos[indx], allTodos[indx - 1]];

    allTodos.map(async (item, indx) => {
      
    });

    console.log(allTodos);

    // let temp = prevTodo.priority;
    // prevTodo.priority = currentTodo.priority;
    // currentTodo.priority = temp;

    // await prevTodo.save();
    // await currentTodo.save();
  } catch (error) {
    throw error;
  }
}

async function decreasePriority(id) {
  try {
  } catch (error) {
    throw error;
  }
}

async function getTodos() {
  try {
    let allTodos = await Todos.find().sort({
      priority: 1,
    });
    return allTodos;
  } catch (error) {
    throw error;
  }
}

module.exports = {
  addTodo,
  deleteTodo,
  updateTodo,
  increasePriority,
  decreasePriority,
  getTodos,
};