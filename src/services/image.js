// Processamento de imagem no cliente (sem backend).
//
// Fotos originais podem ter vários MB — inviável guardar em base64 no
// localStorage (cota ~5 MB). Geramos um THUMBNAIL redimensionado (máx. 700px,
// JPEG q=0.6) para exibição/persistência, e guardamos os metadados do arquivo
// original (nome, tamanho, tipo) para mostrar ao usuário. É o suficiente para a
// revisão (US-A4) e para a demonstração das evidências.

const MAX_DIMENSION = 700
const JPEG_QUALITY = 0.6

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Lê um File e devolve { thumbnail(dataURL), name, size, type, width, height }.
export function fileToPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () =>
        reject(new Error('Não foi possível abrir a imagem. Tente outro arquivo.'))
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, w, h)
        let thumbnail
        try {
          thumbnail = canvas.toDataURL('image/jpeg', JPEG_QUALITY)
        } catch {
          thumbnail = reader.result // fallback (ex.: HEIC que o canvas não exporta)
        }
        resolve({
          thumbnail,
          name: file.name,
          size: file.size,
          type: file.type || 'image/*',
          width: img.width,
          height: img.height,
        })
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
