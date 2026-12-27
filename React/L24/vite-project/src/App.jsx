import React, { useState } from 'react'

function Counter(){
  console.log("Running Counter Function")
  let count = 0;

  function clickHandler(){
    count++; // Changing this variable doesn't update DOM
    console.log(count);
  }

  return <div>
    {count}
    <button onClick={clickHandler}>Update</button>
  </div>
}

function NewCounter(){
  console.log("Running NewCounter Function")
  // Jiske change hone se DOM change ho we call them state variables
  // count is immutable, that means it can only be updated via setCount
  // We cannot do this count++ or count = count+1
  // useState is called as HOOK
  const [count, setCount] = useState(0); // we use a state so that theres no need to re-render the entire component when this variable changes, only the part of the DOM that needs to be updated will be updated

  function clickHandler(){
    setCount(count+1); // next counter is being set to the current counter + 1, this will update the state and also update the DOM when they change
  }

  function superCountHandler(){
    const rndm = Math.floor(Math.random() * 10) + 1;
    setCount(currentCount => currentCount + rndm);
  }

  return <div>
    {count} 
    <button
      onClick={clickHandler}
      style={{
        background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
        border: '1px solid rgba(255, 255, 255, 0.35)',
        borderRadius: '999px',
        boxShadow: '0 8px 20px rgba(37, 99, 235, 0.35)',
        color: '#fff',
        cursor: 'pointer',
        fontSize: '1rem',
        fontWeight: 700,
        letterSpacing: '0.04em',
        margin: '0.75rem',
        padding: '0.75rem 1.5rem',
        textShadow: '0 1px 2px rgba(0, 0, 0, 0.25)',
        transition: 'transform 150ms ease, box-shadow 150ms ease',
      }}
    >
      Update
    </button>
    <button
      onClick={superCountHandler}
      style={{
        background: 'linear-gradient(135deg, #f97316 0%, #ef4444 45%, #a21caf 100%)',
        border: '2px solid rgba(255, 255, 255, 0.75)',
        borderRadius: '999px',
        boxShadow: '0 0 12px rgba(249, 115, 22, 0.8), 0 0 32px rgba(239, 68, 68, 0.55), inset 0 2px 3px rgba(255, 255, 255, 0.4)',
        color: '#fff',
        cursor: 'pointer',
        fontSize: '1rem',
        fontWeight: 900,
        letterSpacing: '0.14em',
        margin: '0.75rem',
        padding: '0.9rem 1.6rem',
        textShadow: '0 2px 5px rgba(69, 10, 10, 0.65)',
        textTransform: 'uppercase',
        transition: 'transform 150ms ease, box-shadow 150ms ease',
      }}
    >
      Super Count
    </button>
  </div>
}

const App = () => {
  return (
    <div>
      {/* <Counter /> */}
      <NewCounter/>
    </div>
  )
}

export default App