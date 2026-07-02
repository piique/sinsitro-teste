import { uid } from './util.js'

// Identificação da sessão do usuário — exigida pela trilha de auditoria
// (US-D1: "com data/hora e identificação da sessão"). Persistida em
// sessionStorage para sobreviver a recarregamentos, mas não a fechar a aba.

const SESSION_KEY = 'acme.sinistros.sessionId'

export function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY)
  if (!id) {
    id = uid('sess')
    sessionStorage.setItem(SESSION_KEY, id)
  }
  return id
}
