import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './router.jsx'
import { seedIfEmpty } from './mocks/seed.js'
import './styles/tokens.css'
import './styles/global.css'

// Popula o "banco" local (localStorage) com apólices de demonstração,
// caso ainda não exista nada. Idempotente.
seedIfEmpty()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
)
