// Import React plus the hooks used to manage state and direct input references.
import React, { useRef, useState } from "react";
//useState is a built-in React Hook that lets you add and manage state variables inside functional components
//useRef is a built-in React Hook that lets you persist a mutable value across renders without triggering a re-render when it updates
// Define the starting todo items that populate the application on its first render.
const initialTodos = [
  // Provide a cricket todo with its name and an accompanying description.
  { name: "Cricket", description: "Love Cricket" },
  // Provide a dance todo with its name and an accompanying description.
  { name: "Dance", description: "Love Dance" },
  // Provide a singing todo with its name and an accompanying description.
  { name: "Sing", description: "Love Sing" },
];

// Define a component that receives and displays the current todo list.
function PrintTodos({ todos }) {
  // Log a message each time this component renders so its execution is visible in the console.
  console.log("Running Print Todos");
  // Return the unordered list markup that represents all todos.
  return (
    <ul>
      {todos.map((t, indx) => (
        <li key={indx}>
          {t.name} - {t.description}
        </li>
      ))}
    </ul>
  );
}

// Define the main todo-management component.
function TodoApp() {
  // Log a message when the todo application component renders.
  console.log("Running Todo App");
  // Create todo state initialized with initialTodos and a setter for replacing the state.
  const [todos, setTodos] = useState(initialTodos);
  // Create a ref that can access the name input DOM element.
  const nameRef = useRef();
  // Create a ref that can access the description input DOM element.
  const descriptionRef = useRef();

  // Define the handler that runs when the Add Todo button is clicked.
  function addTodoHandler() {
    // Read the current text entered in the todo name input.
    let nameValue = nameRef.current.value;
    // Read the current text entered in the todo description input.
    let descriptionValue = descriptionRef.current.value;

    // Create a new array copy so the existing todos state is not mutated directly.
    let newTodos = [...todos];
    // Append a new todo object containing the entered name and description.
    newTodos.push({
      // Store the captured name as the new todo's name property.
      name: nameValue,
      // Store the captured description as the new todo's description property.
      description: descriptionValue,
    });

    // Replace todo state with the updated array to trigger a re-render.
    setTodos(newTodos);
  }

  // Return the component's visible input, button, and todo-list interface.
  return (
    <div>
      <input ref={nameRef} type="text" placeholder="Enter Todo Name" />
      <input
        ref={descriptionRef}
        type="text"
        placeholder="Enter Todo Description"
      />
      <button onClick={addTodoHandler}>Add Todo</button>
      <PrintTodos todos={todos} />
    </div>
  );
}

// Define the root application component as an arrow function.
const App = () => {
  // Log a message each time the root App component renders.
  console.log("running app");
  // Return the application's top-level layout.
  return (
    <div>
      <span id="span">I am a span</span>
      <TodoApp />
    </div>
  );
};

// Export App as the default module export for use by the React entry point.
export default App;