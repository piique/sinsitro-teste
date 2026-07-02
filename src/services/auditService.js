import { append, list, COLLECTIONS } from '../mocks/db.js'
import { getSessionId } from './session.js'
import { uid, nowISO } from './util.js'

// Trilha de auditoria (Épico D / RN2).
//
// APPEND-ONLY: este módulo expõe apenas `record` (gravar) e leituras. Não há
// nenhuma função de editar/apagar exposta ao fluxo do cliente. Cada evento é
// imutável e carimbado com data/hora e id de sessão.

// Catálogo de tipos de evento auditáveis (US-D1).
export const AUDIT_EVENTS = {
  FLOW_STARTED: 'FLOW_STARTED',
  POLICY_IDENTIFIED: 'POLICY_IDENTIFIED',
  STEP_COMPLETED: 'STEP_COMPLETED',
  PHOTO_UPLOADED: 'PHOTO_UPLOADED',
  PHOTO_REPLACED: 'PHOTO_REPLACED',
  PHOTO_REJECTED: 'PHOTO_REJECTED',
  DECLARATION_ACCEPTED: 'DECLARATION_ACCEPTED',
  CLAIM_CREATED: 'CLAIM_CREATED',
  ESTIMATE_GENERATED: 'ESTIMATE_GENERATED',
  STATUS_VIEWED: 'STATUS_VIEWED',
  STATUS_CHANGED: 'STATUS_CHANGED',
}

// Descrições em linguagem simples para exibir no console de auditoria.
export const AUDIT_LABELS = {
  FLOW_STARTED: 'Início do fluxo de abertura',
  POLICY_IDENTIFIED: 'Apólice identificada',
  STEP_COMPLETED: 'Etapa concluída',
  PHOTO_UPLOADED: 'Foto enviada',
  PHOTO_REPLACED: 'Foto substituída',
  PHOTO_REJECTED: 'Foto reprovada na validação',
  DECLARATION_ACCEPTED: 'Declaração de veracidade aceita',
  CLAIM_CREATED: 'Protocolo criado',
  ESTIMATE_GENERATED: 'Estimativa preliminar gerada',
  STATUS_VIEWED: 'Visualização de status',
  STATUS_CHANGED: 'Transição de estado',
}

// Grava um evento de auditoria. `type` deve vir de AUDIT_EVENTS.
export function record(type, payload = {}, protocol = null) {
  const event = {
    id: uid('evt'),
    ts: nowISO(),
    sessionId: getSessionId(),
    protocol,
    type,
    payload,
  }
  append(COLLECTIONS.AUDIT, event)
  return event
}

// Leituras (read-only).
export function getAllEvents() {
  return list(COLLECTIONS.AUDIT).slice().sort((a, b) => a.ts.localeCompare(b.ts))
}

export function getEventsForProtocol(protocol) {
  return getAllEvents().filter((e) => e.protocol === protocol)
}
