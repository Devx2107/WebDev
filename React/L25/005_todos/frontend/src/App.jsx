import React, { useEffect, useState } from "react";

const App = () => {
  const [todos, setTodos] = useState([]);
  useEffect(() => {
    fetch("http://localhost:3333/todos")
      .then((res) => res.json())
      .then((data) => {
        setTodos(data.todos);
      });
  }, []);

  function fetchLatestTodos() {
    fetch("http://localhost:3333/todos")
      .then((res) => res.json())
      .then((data) => {
        console.log(data.todos)
        setTodos(data.todos);
      });
  }
  return (
    <div>
      Todo App
      <AddTodo fetchLatestTodos={fetchLatestTodos} />
      {todos.map(t=>{
        return <div key={t._id}>
          Name: {t.name} <br/>
          Description: {t.description} <br/>
          priority: {t.priority} <br/>
          status: {t.status} <br/>
        </div>
      })}
    </div>
  );
};

function AddTodo({fetchLatestTodos}) {
  // 1. Read information via input boxes
  // 2. Backend update
  // 3. Get the latest todos
  // 4. update Todos state
  const [todoInfo, setTodoInfo] = useState({
    name: "",
    description: "",
    status: "",
  });

  function updateTodoInfo(key, value) {
    setTodoInfo((prevInfo) => {
      return {
        ...prevInfo,
        [key]: value,
      };
    });
  }

  function todoHandler() {
    fetch("http://localhost:3333/add-todo", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(todoInfo),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Request failed");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Success:", data);
        fetchLatestTodos();
      });
  }

  return (
    <div>
      Name: {todoInfo.name} <br />
      description: {todoInfo.description} <br />
      status: {todoInfo.status} <br />
      <input
        onChange={(ev) => updateTodoInfo("name", ev.target.value)}
        type="text"
        placeholder="Enter Todo Name"
      />
      <input
        onChange={(ev) => updateTodoInfo("description", ev.target.value)}
        type="text"
        placeholder="Enter Todo Description"
      />
      <input
        onChange={(ev) => updateTodoInfo("status", ev.target.value)}
        type="text"
        placeholder="Enter Todo Status"
      />
      <button onClick={todoHandler}>Add Todo</button>
    </div>
  );
}

export default App;