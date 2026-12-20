import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/tokens.css'
import './app/App.css'
import './styles/workbench-craft.css'
import { App } from './app/App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
