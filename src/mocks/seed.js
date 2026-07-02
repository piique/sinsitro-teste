import { read, write, COLLECTIONS } from './db.js'

// Apólices de demonstração. CPFs fictícios (dígitos que passam numa validação
// simples de formato — não são CPFs reais de ninguém).
//
// Persona primária do PRD: "Marina, 29" — primeira apólice abaixo.
const DEMO_POLICIES = [
  {
    id: 'AP-2026-0001',
    policyNumber: 'AP-2026-0001',
    cpf: '11144477735',
    holderName: 'Marina Souza',
    active: true,
    device: {
      brand: 'Samsung',
      model: 'Galaxy S23',
      color: 'Preto',
      imei: '35••••••••••129',
      coverage: 'Seguro de Celular — Danos e Roubo/Furto',
    },
  },
  {
    id: 'AP-2026-0002',
    policyNumber: 'AP-2026-0002',
    cpf: '22233344405',
    holderName: 'João Pereira',
    active: true,
    device: {
      brand: 'Apple',
      model: 'iPhone 14',
      color: 'Meia-noite',
      imei: '35••••••••••884',
      coverage: 'Seguro de Celular — Danos acidentais',
    },
  },
  {
    id: 'AP-2025-9999',
    policyNumber: 'AP-2025-9999',
    cpf: '99988877700',
    holderName: 'Apólice Inativa (demo)',
    active: false, // usado para demonstrar o fallback humano (US-A1)
    device: {
      brand: 'Motorola',
      model: 'Edge 40',
      color: 'Azul',
      imei: '35••••••••••001',
      coverage: 'Seguro de Celular',
    },
  },
]

// Idempotente: só popula se ainda não houver apólices gravadas.
export function seedIfEmpty() {
  const existing = read(COLLECTIONS.POLICIES, null)
  if (existing == null) {
    write(COLLECTIONS.POLICIES, DEMO_POLICIES)
  }
}

export { DEMO_POLICIES }
