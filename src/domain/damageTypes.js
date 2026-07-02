// Tipos de dano oferecidos no relato (US-A2).
// `requiresPoliceReport` liga a regra RN4 (furto/roubo exige B.O.).

export const DAMAGE_TYPES = [
  {
    id: 'tela_quebrada',
    label: 'Tela quebrada / trincada',
    icon: '📱',
    requiresPoliceReport: false,
  },
  {
    id: 'dano_liquido',
    label: 'Dano por líquido (molhou)',
    icon: '💧',
    requiresPoliceReport: false,
  },
  {
    id: 'nao_liga',
    label: 'Não liga / falha de funcionamento',
    icon: '🔌',
    requiresPoliceReport: false,
  },
  {
    id: 'furto_roubo',
    label: 'Furto ou roubo',
    icon: '🚨',
    requiresPoliceReport: true,
  },
  {
    id: 'outro',
    label: 'Outro',
    icon: '❓',
    requiresPoliceReport: false,
  },
]

export function getDamageType(id) {
  return DAMAGE_TYPES.find((d) => d.id === id) || null
}

export function requiresPoliceReport(id) {
  return !!getDamageType(id)?.requiresPoliceReport
}
