// "Banco de dados" local — wrapper fino sobre o localStorage.
//
// Simula a persistência que, na Fatia 2 do roadmap, virá de um backend real.
// Todo acesso a dados passa por aqui, então trocar para uma API HTTP depois
// é uma mudança contida em services/* — a UI não muda.

const PREFIX = 'acme.sinistros.v1.'

function key(collection) {
  return PREFIX + collection
}

export function read(collection, fallback) {
  try {
    const raw = localStorage.getItem(key(collection))
    if (raw == null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function write(collection, value) {
  localStorage.setItem(key(collection), JSON.stringify(value))
  return value
}

// Coleções tratadas como listas de objetos com `id`.
export function list(collection) {
  const value = read(collection, [])
  return Array.isArray(value) ? value : []
}

export function getById(collection, id) {
  return list(collection).find((item) => item.id === id) || null
}

export function insert(collection, item) {
  const items = list(collection)
  items.push(item)
  write(collection, items)
  return item
}

export function update(collection, id, patch) {
  const items = list(collection)
  const idx = items.findIndex((item) => item.id === id)
  if (idx === -1) return null
  items[idx] = { ...items[idx], ...patch }
  write(collection, items)
  return items[idx]
}

// Append puro — usado pela trilha de auditoria. Nunca sobrescreve nem remove
// (RN2 / US-D1: append-only).
export function append(collection, item) {
  const items = list(collection)
  items.push(item)
  write(collection, items)
  return item
}

// Utilitário só para a demonstração: limpa TODO o estado local e recomeça
// (reseta protocolos e auditoria). Não faz parte da jornada do cliente.
export function resetAll() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k))
}

export const COLLECTIONS = {
  POLICIES: 'policies',
  CLAIMS: 'claims',
  AUDIT: 'audit',
  FUNNEL: 'funnel',
}
