import { useRef, useState } from 'react'
import PhotoExample from './ui/PhotoExample.jsx'
import Banner from './ui/Banner.jsx'
import { validatePhotoFile, ACCEPTED_LABEL } from '../domain/photoSteps.js'
import { fileToPhoto, formatBytes } from '../services/image.js'

// Captura/validação de UMA foto guiada (US-A3).
// - aceita câmera (capture) ou upload de arquivo
// - valida formato/tamanho e mostra o motivo em caso de reprovação
// - permite refazer/substituir sem perder as demais fotos
export default function PhotoUpload({ step, value, onChange, onReject }) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleFile(file) {
    setError('')
    const check = validatePhotoFile(file)
    if (!check.ok) {
      setError(check.reason)
      onReject?.(check.reason)
      return
    }
    setBusy(true)
    try {
      const photo = await fileToPhoto(file)
      onChange(photo)
    } catch (e) {
      const reason = e.message || 'Falha ao processar a imagem.'
      setError(reason)
      onReject?.(reason)
    } finally {
      setBusy(false)
    }
  }

  function onInputChange(e) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = '' // permite reenviar o mesmo arquivo
  }

  return (
    <div className="card">
      <h3 className="card__title">{step.label}</h3>
      <p className="card__subtitle">{step.hint}</p>

      {!value && (
        <div className="photo-example" style={{ marginBottom: 'var(--sp-4)' }}>
          <PhotoExample stepId={step.id} alt={step.alt} />
          <div className="small muted">
            <strong style={{ color: 'var(--ink-700)' }}>Exemplo de enquadramento</strong>
            <br />
            {step.alt}
          </div>
        </div>
      )}

      {value && (
        <div className="photo-preview" style={{ marginBottom: 'var(--sp-3)' }}>
          <img src={value.thumbnail} alt={`Pré-visualização: ${step.label}`} />
        </div>
      )}

      {error && (
        <div style={{ marginBottom: 'var(--sp-3)' }}>
          <Banner tone="danger" title="Foto reprovada">
            {error} A etapa pode ser refeita — suas outras fotos foram preservadas.
          </Banner>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onInputChange}
        className="visually-hidden"
        id={`photo-${step.id}`}
        aria-label={`Enviar foto: ${step.label}`}
      />

      {value ? (
        <div className="btn-row btn-row--between">
          <span className="small muted">
            📎 {value.name} · {formatBytes(value.size)}
          </span>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              Substituir
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setError('')
                onChange(null)
              }}
            >
              Remover
            </button>
          </div>
        </div>
      ) : (
        <div className="photo-drop">
          <p className="muted small" style={{ marginBottom: 'var(--sp-3)' }}>
            Tire a foto agora ou envie um arquivo existente.
            <br />
            {ACCEPTED_LABEL}
          </p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            {busy ? 'Processando…' : '📷 Tirar foto / enviar arquivo'}
          </button>
        </div>
      )}
    </div>
  )
}
