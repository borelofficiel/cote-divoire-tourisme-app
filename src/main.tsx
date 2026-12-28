import React from 'react'
import ReactDOM from 'react-dom/client'
import App from "./app/App"
import './styles/index.css'
import { applyTheme, prefersDark } from './app/lib/theme'

// Thème appliqué avant le premier rendu (pas de flash clair)
applyTheme(prefersDark())

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
