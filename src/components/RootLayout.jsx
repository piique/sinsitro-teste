import { Link, NavLink, Outlet } from 'react-router-dom'
import { ClaimFlowProvider } from '../context/ClaimFlowContext.jsx'

// Casca do app: faixa de demonstração + cabeçalho + conteúdo + rodapé.
// O provider do fluxo envolve tudo para que qualquer rota possa lê-lo.
export default function RootLayout() {
  return (
    <ClaimFlowProvider>
      <div className="app">
        <div className="demo-ribbon">
          ⚠️ Ambiente de DEMONSTRAÇÃO — dados simulados, sem backend. Não representa a ACME real.
        </div>

        <header className="app-header">
          <div className="app-header__inner">
            <Link to="/" className="brand">
              <span className="brand__logo">A</span>
              <span>
                ACME Seguros
                <small>Portal de Sinistros</small>
              </span>
            </Link>
            <nav className="app-header__nav" aria-label="Navegação principal">
              <NavLink to="/abrir">Abrir</NavLink>
              <NavLink to="/acompanhar">Acompanhar</NavLink>
              <NavLink to="/demo">Console</NavLink>
            </nav>
          </div>
        </header>

        <Outlet />

        <footer className="app-footer">
          <p style={{ margin: 0 }}>
            ACME Seguros (fictícia) · Portal de Sinistros — Fatia 1 (frontend, dados simulados).
            <br />
            Este site faz triagem e encaminhamento. Ele <strong>não aprova, nega nem paga</strong>{' '}
            sinistros — toda decisão é da análise humana da seguradora.
          </p>
        </footer>
      </div>
    </ClaimFlowProvider>
  )
}
