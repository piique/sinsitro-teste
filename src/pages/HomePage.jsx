import { Link } from 'react-router-dom'
import Banner from '../components/ui/Banner.jsx'

// Landing: proposta de valor + dois caminhos (abrir / acompanhar).
export default function HomePage() {
  return (
    <main className="app-main">
      <section className="hero">
        <span className="badge badge--info">Seguro de Celular</span>
        <h1>Abriu, fotografou, acompanhou.</h1>
        <p>Abra seu sinistro em minutos, por fotos guiadas, e acompanhe cada etapa — sem ligar para ninguém.</p>
        <div className="hero-actions">
          <Link to="/abrir" className="btn btn--primary btn--block">
            Abrir um sinistro
          </Link>
          <Link to="/acompanhar" className="btn btn--secondary btn--block">
            Acompanhar meu sinistro
          </Link>
        </div>
      </section>

      <div className="steps-preview">
        <div className="step-chip">
          <span aria-hidden="true">🪪</span>Identifique-se
        </div>
        <div className="step-chip">
          <span aria-hidden="true">📝</span>Relate o dano
        </div>
        <div className="step-chip">
          <span aria-hidden="true">📷</span>Fotos guiadas
        </div>
        <div className="step-chip">
          <span aria-hidden="true">📍</span>Acompanhe
        </div>
      </div>

      <div className="card" style={{ marginTop: 'var(--sp-5)' }}>
        <h3>Como funciona</h3>
        <p className="muted small">
          Você envia as fotos no padrão que a análise precisa e recebe uma <strong>estimativa preliminar</strong>{' '}
          em minutos. Depois é só acompanhar o status, como quem rastreia uma encomenda.
        </p>
        <Banner tone="info" title="Transparência">
          Este portal faz a <strong>triagem</strong> e o encaminhamento do seu caso. A aprovação, negativa
          ou pagamento é sempre decidida por um analista humano da seguradora.
        </Banner>
      </div>

      <p className="center small muted" style={{ marginTop: 'var(--sp-4)' }}>
        Exercício em grupo (dados simulados) ·{' '}
        <Link to="/demo">Console de demonstração →</Link>
      </p>
    </main>
  )
}
