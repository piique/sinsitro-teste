import { list, COLLECTIONS } from '../mocks/db.js'
import { randomDelay } from './util.js'

// Serviço de apólice (US-A1) — lookup por CPF + número de apólice.
// Mockado: consulta a coleção local. Assinatura assíncrona de propósito, para
// espelhar uma futura chamada HTTP.

export function onlyDigits(str) {
  return (str || '').replace(/\D/g, '')
}

// Validação de formato de CPF (11 dígitos). Não valida dígitos verificadores —
// suficiente para a demo e evita "beco sem saída" com CPFs fictícios do seed.
export function isValidCpfFormat(cpf) {
  return onlyDigits(cpf).length === 11
}

export function maskCpf(cpf) {
  const d = onlyDigits(cpf)
  if (d.length !== 11) return cpf
  // Mascaramento de dados pessoais (RNF de segurança / privacidade).
  return `***.***.${d.slice(6, 9)}-**`
}

// Resultado possível:
//   { status: 'FOUND', policy }
//   { status: 'INACTIVE', policy }   -> fallback humano
//   { status: 'NOT_FOUND' }          -> fallback humano
export async function lookupPolicy({ cpf, policyNumber }) {
  await randomDelay(500, 1100)
  const cpfDigits = onlyDigits(cpf)
  const policy = list(COLLECTIONS.POLICIES).find(
    (p) =>
      p.cpf === cpfDigits &&
      p.policyNumber.toLowerCase() === (policyNumber || '').trim().toLowerCase(),
  )
  if (!policy) return { status: 'NOT_FOUND' }
  if (!policy.active) return { status: 'INACTIVE', policy }
  return { status: 'FOUND', policy }
}
