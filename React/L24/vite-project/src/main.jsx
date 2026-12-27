import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
  //  Runs twice due to StrictMode, which is a development mode feature that helps identify potential problems in an application. It intentionally double-invokes certain lifecycle methods and functions to help developers catch side effects and other issues early in the development process.
)
