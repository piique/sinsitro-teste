// Utilidades compartilhadas pelos serviços mockados.

// Simula latência de rede. Toda função de serviço usa isto para que a UI
// exerça de verdade os estados de "carregando", indicadores de progresso etc.
export function delay(ms = 500) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Latência aleatória dentro de uma faixa — deixa a demo menos "robótica".
export function randomDelay(min = 400, max = 900) {
  const ms = Math.floor(min + Math.random() * (max - min))
  return delay(ms)
}

// IDs curtos e legíveis, suficientes para uma demo local.
export function uid(prefix = 'id') {
  const rand = Math.random().toString(36).slice(2, 8)
  return `${prefix}_${Date.now().toString(36)}_${rand}`
}

// Gera um número de protocolo no formato ACME (US-A4).
export function generateProtocol() {
  const year = new Date().getFullYear()
  const n = Math.floor(100000 + Math.random() * 900000)
  return `SIN-${year}-${n}`
}

export function nowISO() {
  return new Date().toISOString()
}
