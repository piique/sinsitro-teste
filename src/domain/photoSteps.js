// Definição das fotos guiadas (US-A3).
// Cada etapa tem uma ilustração de exemplo (SVG inline, sem asset externo),
// dica de enquadramento e texto alternativo (acessibilidade / WCAG AA).

export const MAX_PHOTO_BYTES = 8 * 1024 * 1024 // 8 MB — comunicado ao usuário
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif']
export const ACCEPTED_LABEL = 'JPG, PNG ou HEIC — até 8 MB'

export const PHOTO_STEPS = [
  {
    id: 'frente',
    label: 'Frente do aparelho',
    hint: 'Aparelho ligado, se possível. Enquadre a tela inteira, de frente, com boa luz.',
    alt: 'Exemplo: celular fotografado de frente, mostrando a tela inteira centralizada.',
  },
  {
    id: 'verso',
    label: 'Verso do aparelho',
    hint: 'Vire o aparelho e fotografe a parte de trás inteira, sem cortar as bordas.',
    alt: 'Exemplo: celular fotografado por trás, mostrando a carcaça inteira.',
  },
  {
    id: 'dano',
    label: 'Close do dano',
    hint: 'Aproxime a câmera do dano (trinca, mancha, região afetada) para que fique nítido.',
    alt: 'Exemplo: aproximação da tela trincada, com o dano bem visível e em foco.',
  },
  {
    id: 'imei',
    label: 'IMEI / etiqueta',
    hint: 'Fotografe a etiqueta do IMEI (na caixa, na bandeja do chip ou digite *#06#). Números legíveis.',
    alt: 'Exemplo: etiqueta com o número de IMEI do aparelho, com os dígitos legíveis.',
  },
]

export function getPhotoStep(id) {
  return PHOTO_STEPS.find((p) => p.id === id) || null
}

// Validação básica de um arquivo de foto (US-A3): presente, formato e tamanho.
// Retorna { ok: true } ou { ok: false, reason: '...' } — o motivo é exibido ao
// usuário e a etapa pode ser refeita sem perder as demais.
export function validatePhotoFile(file) {
  if (!file) {
    return { ok: false, reason: 'Nenhum arquivo selecionado.' }
  }
  const typeOk =
    ACCEPTED_TYPES.includes(file.type) ||
    /\.(jpe?g|png|heic|heif)$/i.test(file.name || '')
  if (!typeOk) {
    return {
      ok: false,
      reason: 'Formato não aceito. Envie uma imagem JPG, PNG ou HEIC.',
    }
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return {
      ok: false,
      reason: 'Arquivo muito grande. O limite é 8 MB — tente reduzir a resolução.',
    }
  }
  if (file.size < 1024) {
    return { ok: false, reason: 'Arquivo parece vazio ou corrompido. Tente novamente.' }
  }
  return { ok: true }
}
