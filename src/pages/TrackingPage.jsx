import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Banner from '../components/ui/Banner.jsx'
import { getClaimSync } from '../services/claimService.js'
import { STATUS, STATUS_META, HAPPY_PATH } from '../domain/claimStatus.js'
import { isEstimateReady, formatBRL } from '../services/estimateService.js'
import { maskCpf } from '../services/policyService.js'
import { record, AUDIT_EVENTS } from '../services/auditService.js'
import { track, FUNNEL_EVENTS } from '../analytics/funnel.js'

// Âncoras: estados de ramificação mapeados ao ponto canônico da jornada,
// para desenhar corretamente o que já passou e o que falta.
const ANCHOR = {
  [STATUS.PENDENCIA_CLIENTE]: STATUS.EM_TRIAGEM,
  [STATUS.EM_ANALISE_ADICIONAL]: STATUS.EM_ANALISE,
}

function fmt(iso) {
  try {
    return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
  } catch {
    return iso
  }
}

export default function TrackingPage() {
  const { protocol } = useParams()
  const [claim, setClaim] = useState(() => getClaimSync(protocol))
  const seen = useRef(false)

  // Polling leve: reflete a triagem automática e a estimativa ficando pronta.
  useEffect(() => {
    if (!seen.current) {
      seen.current = true
      if (getClaimSync(protocol)) {
        record(AUDIT_EVENTS.STATUS_VIEWED, {}, protocol)
        track(FUNNEL_EVENTS.TRACKING_VIEWED, { protocol })
      }
    }
    const id = setInterval(() => setClaim(getClaimSync(protocol)), 1500)
    return () => clearInterval(id)
  }, [protocol])

  if (!claim) {
    return (
      <main className="app-main">
        <Banner tone="warning" title="Sinistro não encontrado">
          Não encontramos um sinistro com o protocolo <strong>{protocol}</strong>.{' '}
          <Link to="/acompanhar">Tentar novamente</Link>.
        </Banner>
      </main>
    )
  }

  const meta = STATUS_META[claim.status]
  const anchor = ANCHOR[claim.status] || claim.status
  const anchorIdx = HAPPY_PATH.indexOf(anchor)
  const historyStatuses = new Set(claim.history.map((h) => h.status))
  const future = HAPPY_PATH.filter((s, i) => i > anchorIdx && !historyStatuses.has(s))
  const estimateReady = isEstimateReady(claim.estimate)

  return (
    <main className="app-main">
      {/* Cabeçalho do caso */}
      <div className="card">
        <div className="btn-row btn-row--between" style={{ alignItems: 'center' }}>
          <span className={`badge badge--${meta.tone}`}>{meta.label}</span>
          <span className="small muted mono">{claim.protocol}</span>
        </div>
        <h1 className="card__title" style={{ marginTop: 'var(--sp-3)' }}>
          {meta.short}
        </h1>
        <p className="muted small" style={{ margin: 0 }}>
          {claim.device.brand} {claim.device.model} · {claim.holderName.split(' ')[0]} ·{' '}
          {maskCpf(claim.cpf)}
        </p>
      </div>

      {/* Pendência com o cliente (ação esperada explicada) */}
      {claim.status === STATUS.PENDENCIA_CLIENTE && (
        <Banner tone="warning" title="Precisamos de uma ação sua">
          {claim.pendingAction}
        </Banner>
      )}

      {/* Estimativa preliminar */}
      <div className="card">
        <h2 className="card__title">Estimativa preliminar</h2>
        {!estimateReady ? (
          <div className="estimate-calc">
            <span className="spinner" aria-hidden="true" />
            <span>Calculando estimativa… isso leva alguns instantes.</span>
          </div>
        ) : (
          <>
            <div className="estimate-value">
              {formatBRL(claim.estimate.min)} – {formatBRL(claim.estimate.max)}
            </div>
            <p className="small muted" style={{ marginTop: 4 }}>
              Encaminhamento provável: <strong>{claim.estimate.kind}</strong> · prazo típico:{' '}
              {claim.estimate.typicalDays}
              <br />
              Gerada em {fmt(claim.estimate.createdAt)}.
            </p>
            <div className="disclaimer" style={{ marginTop: 'var(--sp-3)' }}>
              ⚠️ {claim.estimate.disclaimer}
            </div>
          </>
        )}
      </div>

      {/* Linha do tempo */}
      <div className="card">
        <h2 className="card__title">Andamento do sinistro</h2>
        <ol className="timeline">
          {claim.history.map((h, i) => {
            const m = STATUS_META[h.status]
            const isCurrent = i === claim.history.length - 1
            return (
              <li
                key={i}
                className={`timeline__item ${isCurrent ? 'timeline__item--current' : 'timeline__item--reached'}`}
              >
                <span className="timeline__dot" aria-hidden="true">
                  {isCurrent ? '●' : '✓'}
                </span>
                <div className="timeline__body">
                  <div className="timeline__title">{m.label}</div>
                  <div className="timeline__time">{fmt(h.at)}</div>
                  <div className="timeline__desc">{h.note || m.description}</div>
                </div>
              </li>
            )
          })}
          {future.map((s) => {
            const m = STATUS_META[s]
            return (
              <li key={s} className="timeline__item timeline__item--future">
                <span className="timeline__dot" aria-hidden="true">
                  ○
                </span>
                <div className="timeline__body">
                  <div className="timeline__title">{m.label}</div>
                  <div className="timeline__desc muted">{m.short}</div>
                </div>
              </li>
            )
          })}
        </ol>

        <Banner tone="info">
          A conclusão (aprovação, negativa ou pagamento) é sempre decidida pela{' '}
          <strong>análise humana</strong> da seguradora — este portal só faz a triagem.
        </Banner>
      </div>

      <p className="center small muted">
        <Link to="/acompanhar">← Consultar outro protocolo</Link> ·{' '}
        <Link to="/demo">Simular análise (console) →</Link>
      </p>
    </main>
  )
}
