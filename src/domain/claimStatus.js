// Modelo de estados do sinistro (PRD, seção 11).
//
//   Aberto ──▶ Em triagem ──▶ Em análise ──▶ Concluído
//                 │                │
//                 │                └──▶ Em análise adicional ──▶ Em análise
//                 └──▶ Pendência com o cliente ──▶ Em triagem
//
// IMPORTANTE (RN1): o SITE nunca decide o sinistro. As transições a partir de
// "Em análise" representam o backoffice/analista humano — aqui são simuladas
// pelo Console de Demonstração, nunca por uma tela do cliente.

export const STATUS = {
  ABERTO: 'ABERTO',
  EM_TRIAGEM: 'EM_TRIAGEM',
  PENDENCIA_CLIENTE: 'PENDENCIA_CLIENTE',
  EM_ANALISE: 'EM_ANALISE',
  EM_ANALISE_ADICIONAL: 'EM_ANALISE_ADICIONAL',
  CONCLUIDO: 'CONCLUIDO',
}

// Metadados de exibição — linguagem simples e não acusatória (RN6).
export const STATUS_META = {
  [STATUS.ABERTO]: {
    label: 'Aberto',
    short: 'Recebemos seu sinistro',
    description:
      'Seu sinistro foi aberto e as evidências foram recebidas. Guarde seu número de protocolo.',
    tone: 'info',
    ownedBy: 'sistema',
  },
  [STATUS.EM_TRIAGEM]: {
    label: 'Em triagem',
    short: 'Conferindo suas evidências',
    description:
      'Estamos verificando se as fotos e informações estão completas antes de encaminhar para análise.',
    tone: 'info',
    ownedBy: 'sistema',
  },
  [STATUS.PENDENCIA_CLIENTE]: {
    label: 'Pendência com você',
    short: 'Precisamos de uma ação sua',
    description:
      'Falta um item para seguirmos. Confira abaixo o que é necessário e reenvie para continuarmos.',
    tone: 'warning',
    ownedBy: 'cliente',
  },
  [STATUS.EM_ANALISE]: {
    label: 'Em análise',
    short: 'Com nossa equipe de análise',
    description:
      'Seu caso foi encaminhado para a análise humana da seguradora. A decisão final é sempre de um analista.',
    tone: 'info',
    ownedBy: 'analista',
  },
  [STATUS.EM_ANALISE_ADICIONAL]: {
    label: 'Em análise adicional',
    short: 'Avaliação um pouco mais detalhada',
    description:
      'Seu caso precisa de uma avaliação humana um pouco mais detalhada. Não é necessária nenhuma ação sua no momento.',
    tone: 'info',
    ownedBy: 'analista',
  },
  [STATUS.CONCLUIDO]: {
    label: 'Concluído',
    short: 'Análise finalizada',
    description:
      'A análise do seu sinistro foi concluída. O resultado e os próximos passos foram comunicados pela seguradora.',
    tone: 'success',
    ownedBy: 'analista',
  },
}

// Transições válidas da máquina de estados.
const TRANSITIONS = {
  [STATUS.ABERTO]: [STATUS.EM_TRIAGEM],
  [STATUS.EM_TRIAGEM]: [STATUS.PENDENCIA_CLIENTE, STATUS.EM_ANALISE],
  [STATUS.PENDENCIA_CLIENTE]: [STATUS.EM_TRIAGEM],
  [STATUS.EM_ANALISE]: [STATUS.EM_ANALISE_ADICIONAL, STATUS.CONCLUIDO],
  [STATUS.EM_ANALISE_ADICIONAL]: [STATUS.EM_ANALISE],
  [STATUS.CONCLUIDO]: [],
}

export function canTransition(from, to) {
  return (TRANSITIONS[from] || []).includes(to)
}

export function nextStatuses(from) {
  return TRANSITIONS[from] || []
}

// Ordem "canônica" do caminho feliz — usada para desenhar a linha do tempo.
export const HAPPY_PATH = [
  STATUS.ABERTO,
  STATUS.EM_TRIAGEM,
  STATUS.EM_ANALISE,
  STATUS.CONCLUIDO,
]

// Etapa da apólice não localizada — não é um estado de sinistro, mas um beco
// tratado com fallback humano (US-A1 / seção 7).
export function isTerminal(status) {
  return status === STATUS.CONCLUIDO
}
