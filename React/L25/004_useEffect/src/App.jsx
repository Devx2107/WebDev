import React from "react";
import { useEffect } from "react";
import { useState } from "react";

const App = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    
    console.log("App");
    fetch("https://dummyjson.com/todos")
      .then((res) => res.json())
      .then(({ todos }) => {
        setTodos(todos);
        setLoading(false)
      });
  }, []);

  return (
    <div>
      loading: {loading ? "Load ho raha hai" : ""}
      {todos.map((t) => {
        return (
          <li>
            id = {t.id} <br />
            todos = {t.todo} <br />
            completed = {t.completed ? "True" : "False"} <br />
            <hr />
          </li>
        );
      })}
    </div>
  );
};

export default App;