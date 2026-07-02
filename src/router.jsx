// HashRouter (URLs com #) para funcionar em GitHub Pages sem 404 ao atualizar
// uma rota profunda (ex.: /acompanhar/SIN-...). Não requer config de servidor.
import { createHashRouter, Navigate } from 'react-router-dom'
import RootLayout from './components/RootLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import FlowPage from './pages/FlowPage.jsx'
import TrackByProtocolPage from './pages/TrackByProtocolPage.jsx'
import TrackingPage from './pages/TrackingPage.jsx'
import DemoConsolePage from './pages/DemoConsolePage.jsx'

// Com HashRouter as rotas vivem após o '#'. O `base` do Vite já resolve o
// subcaminho do GitHub Pages para os assets/index.html, então NÃO passamos
// basename aqui — as rotas continuam sendo '/', '/abrir', etc.
export const router = createHashRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'abrir', element: <FlowPage /> },
      { path: 'acompanhar', element: <TrackByProtocolPage /> },
      // Protocolo vai no path (não é dado sensível). CPF nunca vai na URL (RNF).
      { path: 'acompanhar/:protocol', element: <TrackingPage /> },
      { path: 'demo', element: <DemoConsolePage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
