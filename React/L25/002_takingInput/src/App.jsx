import React from 'react';
import {useState} from 'react';


const App = () => {
  

  function movieHandler (ev) {
    setMovie(ev.target.value);
  }
  return (
    <div>
        <div> Movie : { movie.length > 0 ? movie : 'No movie entered' }</div>
        {/* either do this or that , either a arrow fucntion here or a regular function */}
        <input onChange = { movieHandler} type= "text" placeholder='Enter the movie' /> 
        <input onChange = { (ev) => setMovie( ev.target.value)} type= "text" placeholder='Enter the movie' />
    </div>
  );
};  

export default App
