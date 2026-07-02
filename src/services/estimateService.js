import { randomDelay, nowISO } from './util.js'

// Estimativa preliminar (Épico B / US-B1).
//
// REGRA DE NEGÓCIO (RN1, RN3): isto NÃO é aprovação. É uma faixa indicativa,
// sempre rotulada como preliminar e não vinculante. O cálculo aqui é uma
// heurística de demonstração baseada no tipo de dano — não representa a
// política real de indenização da seguradora.

// Faixas indicativas (R$) por tipo de dano, apenas para a demo.
const RANGES = {
  tela_quebrada: { min: 250, max: 900, kind: 'reparo', typicalDays: '3 a 5 dias úteis' },
  dano_liquido: { min: 400, max: 1600, kind: 'reparo ou troca', typicalDays: '5 a 10 dias úteis' },
  nao_liga: { min: 300, max: 1400, kind: 'reparo ou troca', typicalDays: '5 a 10 dias úteis' },
  furto_roubo: { min: 1200, max: 3500, kind: 'indenização', typicalDays: '10 a 20 dias úteis' },
  outro: { min: 200, max: 2000, kind: 'a definir na análise', typicalDays: 'a definir' },
}

export const DISCLAIMER =
  'Estimativa preliminar — não é aprovação. Sujeita à análise da seguradora.'

// Prazo (ms) até a estimativa ficar "pronta". Em produção seria "em minutos";
// na demo usamos poucos segundos para que o estado "Calculando estimativa"
// seja visível sem cansar a apresentação.
export const ESTIMATE_READY_MS = 6000

// Gera o objeto de estimativa (chamado no momento da criação do sinistro).
// A estimativa fica com `readyAt` no futuro; a tela de acompanhamento mostra
// "Calculando..." até lá (US-B1: nunca uma tela vazia).
export async function generateEstimate({ damageTypeId }) {
  await randomDelay(300, 700)
  const range = RANGES[damageTypeId] || RANGES.outro
  const createdAt = nowISO()
  return {
    createdAt,
    readyAt: new Date(Date.now() + ESTIMATE_READY_MS).toISOString(),
    currency: 'BRL',
    min: range.min,
    max: range.max,
    kind: range.kind, // reparo | troca | indenização...
    typicalDays: range.typicalDays,
    disclaimer: DISCLAIMER,
    binding: false,
  }
}

export function isEstimateReady(estimate) {
  if (!estimate) return false
  return Date.now() >= new Date(estimate.readyAt).getTime()
}

export function formatBRL(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
