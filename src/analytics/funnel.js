import { append, list, COLLECTIONS } from '../mocks/db.js'
import { getSessionId } from '../services/session.js'
import { uid, nowISO } from '../services/util.js'

// Instrumentação de funil (RNF "Observabilidade de produto" / KPIs seção 3.1).
//
// Nesta fase (frontend only), os eventos são gravados localmente e podem ser
// inspecionados no Console de Demonstração. Em produção, este mesmo ponto de
// captura enviaria para uma ferramenta de analytics.

export const FUNNEL_EVENTS = {
  FLOW_STARTED: 'funnel.flow_started',
  STEP_VIEWED: 'funnel.step_viewed',
  STEP_COMPLETED: 'funnel.step_completed',
  PHOTO_ADDED: 'funnel.photo_added',
  FLOW_COMPLETED: 'funnel.flow_completed',
  FLOW_ABANDONED: 'funnel.flow_abandoned',
  ESTIMATE_SEEN: 'funnel.estimate_seen',
  TRACKING_VIEWED: 'funnel.tracking_viewed',
}

export function track(event, props = {}) {
  const entry = {
    id: uid('fnl'),
    ts: nowISO(),
    sessionId: getSessionId(),
    event,
    props,
  }
  append(COLLECTIONS.FUNNEL, entry)
  // Espelho no console do navegador — útil na apresentação do exercício.
  // eslint-disable-next-line no-console
  console.debug('[funnel]', event, props)
  return entry
}

export function getFunnelEvents() {
  return list(COLLECTIONS.FUNNEL).slice().sort((a, b) => a.ts.localeCompare(b.ts))
}

// Resumo simples do funil para exibir métricas na tela de demonstração.
export function summarizeFunnel() {
  const events = getFunnelEvents()
  const bySession = new Map()
  for (const e of events) {
    if (!bySession.has(e.sessionId)) bySession.set(e.sessionId, new Set())
    bySession.get(e.sessionId).add(e.event)
  }
  let started = 0
  let completed = 0
  for (const set of bySession.values()) {
    if (set.has(FUNNEL_EVENTS.FLOW_STARTED)) started++
    if (set.has(FUNNEL_EVENTS.FLOW_COMPLETED)) completed++
  }
  return {
    totalEvents: events.length,
    sessions: bySession.size,
    started,
    completed,
    completionRate: started ? Math.round((completed / started) * 100) : 0,
  }
}
