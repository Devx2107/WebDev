import { useEffect, useState } from "react";
import "./App.css";

const App = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("https://dummyjson.com/todos", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Couldn't load tasks.");
        return res.json();
      })
      .then(({ todos }) => setTodos(todos))
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const completed = todos.filter((t) => t.completed).length;

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <h1>My Tasks<span>.</span></h1>
          <p>Keep track of your to-do list.</p>
        </div>
        <div className="summary">
          <strong>{completed}/{todos.length}</strong>
          <span>Completed</span>
        </div>
      </header>
      {loading && <p className="loading" role="status">Load ho raha hai…</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <ul className="todo-list">
        {todos.map((t) => (
          <li key={t.id} className={`todo-card ${t.completed ? "completed" : ""}`}>
            <span className="todo-icon" aria-hidden="true">
              {t.completed ? "✓" : "○"}
            </span>
            <div className="todo-content">
              <span className="todo-id">Task #{t.id}</span>
              <p>{t.todo}</p>
            </div>
            <span className="status">{t.completed ? "Completed" : "Pending"}</span>
          </li>
        ))}
      </ul>
    </main>
  );
};

export default App;
