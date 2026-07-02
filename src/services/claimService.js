import { insert, update, getById, list, COLLECTIONS } from '../mocks/db.js'
import { STATUS, canTransition, STATUS_META } from '../domain/claimStatus.js'
import { getDamageType } from '../domain/damageTypes.js'
import { generateEstimate } from './estimateService.js'
import { record, AUDIT_EVENTS } from './auditService.js'
import { randomDelay, generateProtocol, nowISO } from './util.js'

// Serviço de sinistro — o coração da feature (Épicos A e C).
// Tudo mockado/local; assinaturas assíncronas espelham uma futura API.

// A triagem automática do site acontece pouco depois da abertura
// (ABERTO -> EM_TRIAGEM). É a única transição que o SITE faz sozinho (RN1).
// Daí em diante, quem move o caso é o analista humano (Console de Demonstração).
const TRIAGE_DELAY_MS = 4000

// Cria o sinistro a partir do snapshot do fluxo (US-A4).
// `snapshot`: { policy, report, policeReport, photos }
export async function createClaim(snapshot) {
  await randomDelay(700, 1300)
  const protocol = generateProtocol()
  const createdAt = nowISO()
  const damageType = getDamageType(snapshot.report.damageTypeId)

  const estimate = await generateEstimate({
    damageTypeId: snapshot.report.damageTypeId,
  })

  const claim = {
    id: protocol,
    protocol,
    createdAt,
    policyId: snapshot.policy.id,
    policyNumber: snapshot.policy.policyNumber,
    holderName: snapshot.policy.holderName,
    cpf: snapshot.policy.cpf,
    device: snapshot.policy.device,
    report: {
      damageTypeId: snapshot.report.damageTypeId,
      damageLabel: damageType?.label || 'Outro',
      incidentDate: snapshot.report.incidentDate,
      description: snapshot.report.description,
    },
    policeReport: snapshot.policeReport || null,
    photos: snapshot.photos || {},
    estimate,
    status: STATUS.ABERTO,
    pendingAction: null,
    history: [
      { status: STATUS.ABERTO, at: createdAt, actor: 'sistema', note: 'Sinistro aberto.' },
    ],
  }

  insert(COLLECTIONS.CLAIMS, claim)

  record(AUDIT_EVENTS.CLAIM_CREATED, { protocol, damageType: claim.report.damageLabel }, protocol)
  record(
    AUDIT_EVENTS.ESTIMATE_GENERATED,
    { min: estimate.min, max: estimate.max, kind: estimate.kind, binding: false },
    protocol,
  )

  return claim
}

// Aplica transições automáticas dependentes do tempo (triagem do site).
// Idempotente e "reload-safe": o estado é derivado do histórico + relógio,
// então funciona mesmo se a aba foi fechada e reaberta.
function applyAutoTransitions(claim) {
  if (!claim) return claim
  if (claim.status === STATUS.ABERTO) {
    const openedAt = new Date(claim.createdAt).getTime()
    if (Date.now() >= openedAt + TRIAGE_DELAY_MS) {
      return commitTransition(claim, STATUS.EM_TRIAGEM, {
        actor: 'sistema',
        note: 'Triagem automática iniciada: conferência de completude das evidências.',
      })
    }
  }
  return claim
}

// Grava uma transição no histórico (append) e persiste. Uso interno.
function commitTransition(claim, toStatus, { actor, note, pendingAction } = {}) {
  const entry = { status: toStatus, at: nowISO(), actor: actor || 'sistema', note: note || '' }
  const history = [...claim.history, entry]
  const patch = {
    status: toStatus,
    history,
    pendingAction: toStatus === STATUS.PENDENCIA_CLIENTE ? pendingAction || 'Reenvie o item solicitado.' : null,
  }
  const updated = update(COLLECTIONS.CLAIMS, claim.id, patch)
  record(
    AUDIT_EVENTS.STATUS_CHANGED,
    { from: claim.status, to: toStatus, actor: entry.actor, note: entry.note },
    claim.id,
  )
  return updated
}

// Leitura de um sinistro por protocolo. Aplica transições automáticas de tempo.
export async function getClaim(protocol) {
  await randomDelay(250, 500)
  let claim = getById(COLLECTIONS.CLAIMS, (protocol || '').trim())
  if (!claim) return null
  claim = applyAutoTransitions(claim)
  return claim
}

// Versão síncrona (para polling na tela de acompanhamento sem re-render pesado).
export function getClaimSync(protocol) {
  let claim = getById(COLLECTIONS.CLAIMS, (protocol || '').trim())
  if (!claim) return null
  return applyAutoTransitions(claim)
}

// Transição solicitada pelo ANALISTA (Console de Demonstração).
// Valida contra a máquina de estados; representa a decisão humana (RN1).
export async function analystTransition(protocol, toStatus, note, pendingAction) {
  await randomDelay(200, 400)
  let claim = getClaimSync(protocol)
  if (!claim) return { ok: false, reason: 'Sinistro não encontrado.' }
  if (!canTransition(claim.status, toStatus)) {
    return {
      ok: false,
      reason: `Transição inválida: ${STATUS_META[claim.status].label} → ${STATUS_META[toStatus].label}.`,
    }
  }
  const updated = commitTransition(claim, toStatus, {
    actor: 'analista',
    note: note || `Transição para ${STATUS_META[toStatus].label}.`,
    pendingAction,
  })
  return { ok: true, claim: updated }
}

export function listClaims() {
  return list(COLLECTIONS.CLAIMS)
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(applyAutoTransitions)
}
