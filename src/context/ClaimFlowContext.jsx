import { createContext, useContext, useEffect, useReducer } from 'react'

// Estado do fluxo de abertura (wizard). Persistido em sessionStorage para que
// o progresso sobreviva a recarregamentos e o cliente retome de onde parou
// (RNF "Confiabilidade do fluxo" / seção 7 — abandono e retomada).

const STORAGE_KEY = 'acme.sinistros.flow'

// Etapas com indicador de progresso (stepper). 'done' é terminal (tela de
// protocolo) e não aparece como um passo do stepper.
export const STEPS = ['identify', 'report', 'photos', 'review']
export const STEP_LABELS = {
  identify: 'Identificação',
  report: 'Relato',
  photos: 'Fotos',
  review: 'Revisão',
}

const EMPTY_STATE = {
  step: 'identify',
  policy: null,
  report: { damageTypeId: '', incidentDate: '', description: '' },
  policeReport: null,
  photos: {}, // { frente: photo, verso: photo, dano: photo, imei: photo }
  declarationAccepted: false,
  protocol: null,
}

function loadInitial() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (raw) return { ...EMPTY_STATE, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return EMPTY_STATE
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_POLICY':
      return { ...state, policy: action.policy }
    case 'SET_REPORT':
      return { ...state, report: { ...state.report, ...action.report } }
    case 'SET_POLICE_REPORT':
      return { ...state, policeReport: action.policeReport }
    case 'SET_PHOTO':
      return { ...state, photos: { ...state.photos, [action.stepId]: action.photo } }
    case 'REMOVE_PHOTO': {
      const next = { ...state.photos }
      delete next[action.stepId]
      return { ...state, photos: next }
    }
    case 'ACCEPT_DECLARATION':
      return { ...state, declarationAccepted: action.value }
    case 'GO_TO_STEP':
      return { ...state, step: action.step }
    case 'SET_PROTOCOL':
      return { ...state, protocol: action.protocol, step: 'done' }
    case 'RESET':
      return { ...EMPTY_STATE }
    default:
      return state
  }
}

const FlowContext = createContext(null)

export function ClaimFlowProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial)

  // Persiste a cada mudança (progresso preservado).
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* cota excedida: ignora — thumbnails já são pequenos */
    }
  }, [state])

  return <FlowContext.Provider value={{ state, dispatch }}>{children}</FlowContext.Provider>
}

export function useClaimFlow() {
  const ctx = useContext(FlowContext)
  if (!ctx) throw new Error('useClaimFlow deve ser usado dentro de <ClaimFlowProvider>')
  return ctx
}

// Limpa o progresso persistido (após concluir ou ao reiniciar).
export function clearFlowStorage() {
  sessionStorage.removeItem(STORAGE_KEY)
}
