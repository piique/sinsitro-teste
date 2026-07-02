import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Banner from '../components/ui/Banner.jsx'
import { listClaims, analystTransition } from '../services/claimService.js'
import { nextStatuses, STATUS, STATUS_META } from '../domain/claimStatus.js'
import { getAllEvents, getEventsForProtocol, AUDIT_LABELS } from '../services/auditService.js'
import { summarizeFunnel } from '../analytics/funnel.js'
import { resetAll } from '../mocks/db.js'

// Sugestão de ação para a pendência (o analista pede algo ao cliente).
const PENDING_NOTES = {
  [STATUS.PENDENCIA_CLIENTE]: 'A foto do IMEI ficou ilegível. Por favor, reenvie com os números nítidos.',
}

function fmt(iso) {
  try {
    return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'medium' })
  } catch {
    return iso
  }
}

// Console de demonstração (não faz parte da jornada do cliente).
// Reúne três coisas do PRD que precisam ser DEMONSTRÁVEIS:
//  1. Decisão humana (RN1): o "analista" move o caso pela máquina de estados.
//  2. Trilha de auditoria append-only (US-D1).
//  3. Métricas de funil (KPIs, seção 3.1).
export default function DemoConsolePage() {
  const [tick, setTick] = useState(0)
  const [selected, setSelected] = useState(null)
  const [msg, setMsg] = useState('')
  const refresh = () => setTick((t) => t + 1)

  const claims = listClaims()
  const claim = claims.find((c) => c.id === selected) || claims[0] || null
  const events = claim ? getEventsForProtocol(claim.id) : getAllEvents()
  const funnel = summarizeFunnel()

  // Reaplica transições automáticas (triagem) enquanto a página estiver aberta.
  useEffect(() => {
    const id = setInterval(refresh, 1500)
    return () => clearInterval(id)
  }, [])

  async function doTransition(to) {
    setMsg('')
    const res = await analystTransition(claim.id, to, undefined, PENDING_NOTES[to])
    if (!res.ok) setMsg(res.reason)
    refresh()
  }

  function onReset() {
    if (confirm('Apagar TODOS os dados locais da demo (sinistros, auditoria, funil)?')) {
      resetAll()
      window.location.reload()
    }
  }

  return (
    <main className="app-main app-main--wide">
      <Banner tone="warning" title="Console de demonstração">
        Área técnica do exercício — <strong>não</strong> faz parte da jornada do cliente. Aqui o
        "analista humano" move o caso e inspecionamos a trilha de auditoria e as métricas.
      </Banner>

      {/* Métricas de funil (KPIs seção 3.1) */}
      <div className="card">
        <h2 className="card__title">Funil (instrumentação de produto)</h2>
        <div className="btn-row" style={{ gap: 'var(--sp-5)', flexWrap: 'wrap' }}>
          <Metric label="Sessões" value={funnel.sessions} />
          <Metric label="Iniciaram" value={funnel.started} />
          <Metric label="Concluíram" value={funnel.completed} />
          <Metric label="Taxa de conclusão" value={`${funnel.completionRate}%`} />
          <Metric label="Eventos" value={funnel.totalEvents} />
        </div>
      </div>

      {claims.length === 0 ? (
        <Banner tone="info">
          Nenhum sinistro aberto ainda. <Link to="/abrir">Abrir um sinistro</Link> para ver o fluxo.
        </Banner>
      ) : (
        <div className="card">
          <h2 className="card__title">Sinistros ({claims.length})</h2>
          <div className="field">
            <label className="field__label" htmlFor="sel">
              Caso
            </label>
            <select
              id="sel"
              className="select"
              value={claim?.id}
              onChange={(e) => setSelected(e.target.value)}
            >
              {claims.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.protocol} — {c.report.damageLabel} — {STATUS_META[c.status].label}
                </option>
              ))}
            </select>
          </div>

          {claim && (
            <>
              <p className="small">
                Estado atual: <span className={`badge badge--${STATUS_META[claim.status].tone}`}>{STATUS_META[claim.status].label}</span>{' '}
                <Link to={`/acompanhar/${claim.protocol}`}>ver como o cliente vê →</Link>
              </p>

              <h3 style={{ marginTop: 'var(--sp-4)' }}>Ações do analista (decisão humana)</h3>
              {nextStatuses(claim.status).length === 0 ? (
                <p className="muted small">Caso concluído — não há próximas transições.</p>
              ) : (
                <div className="btn-row">
                  {nextStatuses(claim.status).map((to) => (
                    <button key={to} className="btn btn--secondary btn--sm" onClick={() => doTransition(to)}>
                      → {STATUS_META[to].label}
                    </button>
                  ))}
                </div>
              )}
              {msg && <div className="field__error" style={{ marginTop: 'var(--sp-2)' }}>{msg}</div>}
            </>
          )}
        </div>
      )}

      {/* Trilha de auditoria (append-only) */}
      <div className="card">
        <h2 className="card__title">
          Trilha de auditoria {claim ? `— ${claim.protocol}` : '(todos os eventos)'}
        </h2>
        <p className="card__subtitle">Imutável e cronológica (append-only) — {events.length} eventos.</p>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Data/hora</th>
                <th>Evento</th>
                <th>Sessão</th>
                <th>Detalhes</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 && (
                <tr>
                  <td colSpan="4" className="muted">
                    Nenhum evento ainda.
                  </td>
                </tr>
              )}
              {events.map((e) => (
                <tr key={e.id}>
                  <td className="mono">{fmt(e.ts)}</td>
                  <td>{AUDIT_LABELS[e.type] || e.type}</td>
                  <td className="mono small muted">{e.sessionId.slice(-6)}</td>
                  <td className="small muted">{JSON.stringify(e.payload)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="btn-row">
        <button className="btn btn--danger btn--sm" onClick={onReset}>
          Resetar dados da demo
        </button>
      </div>
    </main>
  )
}

function Metric({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 'var(--fs-2xl)', fontWeight: 900, color: 'var(--acme-800)' }}>{value}</div>
      <div className="small muted">{label}</div>
    </div>
  )
}
