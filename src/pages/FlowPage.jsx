import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClaimFlow, clearFlowStorage } from '../context/ClaimFlowContext.jsx'
import Stepper from '../components/ui/Stepper.jsx'
import Banner from '../components/ui/Banner.jsx'
import PhotoUpload from '../components/PhotoUpload.jsx'
import { DAMAGE_TYPES, requiresPoliceReport, getDamageType } from '../domain/damageTypes.js'
import { PHOTO_STEPS } from '../domain/photoSteps.js'
import { lookupPolicy, isValidCpfFormat, maskCpf } from '../services/policyService.js'
import { createClaim } from '../services/claimService.js'
import { record, AUDIT_EVENTS } from '../services/auditService.js'
import { track, FUNNEL_EVENTS } from '../analytics/funnel.js'
import { formatBytes } from '../services/image.js'

// Controlador do wizard. Renderiza a etapa atual a partir do contexto.
export default function FlowPage() {
  const { state, dispatch } = useClaimFlow()

  // Marca o início do fluxo uma vez por sessão (funil + auditoria).
  const started = useRef(false)
  useEffect(() => {
    if (!started.current && !sessionStorage.getItem('acme.flowStarted')) {
      started.current = true
      sessionStorage.setItem('acme.flowStarted', '1')
      track(FUNNEL_EVENTS.FLOW_STARTED)
      record(AUDIT_EVENTS.FLOW_STARTED)
    }
  }, [])

  return (
    <main className="app-main">
      {state.step !== 'done' && <Stepper current={state.step} />}
      {state.step === 'identify' && <IdentifyStep state={state} dispatch={dispatch} />}
      {state.step === 'report' && <ReportStep state={state} dispatch={dispatch} />}
      {state.step === 'photos' && <PhotosStep state={state} dispatch={dispatch} />}
      {state.step === 'review' && <ReviewStep state={state} dispatch={dispatch} />}
      {state.step === 'done' && <DoneStep state={state} dispatch={dispatch} />}
    </main>
  )
}

/* -------------------- Etapa 1: Identificação (US-A1) -------------------- */
function IdentifyStep({ state, dispatch }) {
  const [cpf, setCpf] = useState(state.policy?.cpf || '')
  const [policyNumber, setPolicyNumber] = useState(state.policy?.policyNumber || '')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(state.policy ? { status: 'FOUND', policy: state.policy } : null)
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (!isValidCpfFormat(cpf)) {
      setError('Informe um CPF com 11 dígitos.')
      return
    }
    if (!policyNumber.trim()) {
      setError('Informe o número da apólice.')
      return
    }
    setLoading(true)
    const res = await lookupPolicy({ cpf, policyNumber })
    setLoading(false)
    setResult(res)
    if (res.status === 'FOUND') {
      dispatch({ type: 'SET_POLICY', policy: res.policy })
      record(AUDIT_EVENTS.POLICY_IDENTIFIED, { policyNumber: res.policy.policyNumber }, null)
    }
  }

  function advance() {
    track(FUNNEL_EVENTS.STEP_COMPLETED, { step: 'identify' })
    record(AUDIT_EVENTS.STEP_COMPLETED, { step: 'identify' })
    dispatch({ type: 'GO_TO_STEP', step: 'report' })
  }

  return (
    <div className="stack">
      <div className="card">
        <h1 className="card__title">Abrir sinistro de celular</h1>
        <p className="card__subtitle">
          Identifique-se para localizarmos sua cobertura. Leva alguns minutos.
        </p>

        <Banner tone="info" title="Privacidade (LGPD)">
          Coletamos apenas o necessário para abrir e analisar seu sinistro. Suas fotos e dados são
          tratados como dados pessoais seus. Ao continuar, você concorda com esse uso.
        </Banner>

        <form onSubmit={onSubmit} className="stack" style={{ marginTop: 'var(--sp-4)' }} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="cpf">
              CPF
            </label>
            <input
              id="cpf"
              className="input"
              inputMode="numeric"
              placeholder="Somente números"
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              autoComplete="off"
            />
            <div className="field__hint">Demo: use 111.444.777-35 (Marina) ou 222.333.444-05.</div>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="policy">
              Número da apólice
            </label>
            <input
              id="policy"
              className="input"
              placeholder="AP-2026-0001"
              value={policyNumber}
              onChange={(e) => setPolicyNumber(e.target.value)}
              autoComplete="off"
            />
            <div className="field__hint">Demo: AP-2026-0001, AP-2026-0002 ou AP-2025-9999 (inativa).</div>
          </div>

          {error && <div className="field__error">{error}</div>}

          <button className="btn btn--primary btn--block" disabled={loading}>
            {loading ? 'Localizando…' : 'Localizar minha cobertura'}
          </button>
        </form>
      </div>

      {result?.status === 'NOT_FOUND' && (
        <Banner tone="warning" title="Não localizamos sua apólice">
          Confira o CPF e o número da apólice. Se estiverem corretos, fale com a nossa central pelo
          <strong> 0800 000 0000</strong> — um atendente vai te ajudar. Você não ficou sem saída.
        </Banner>
      )}
      {result?.status === 'INACTIVE' && (
        <Banner tone="warning" title="Apólice inativa">
          Encontramos sua apólice, mas ela consta como inativa. Para regularizar e abrir o sinistro,
          fale com a central pelo <strong>0800 000 0000</strong>.
        </Banner>
      )}
      {result?.status === 'FOUND' && (
        <div className="card">
          <span className="badge badge--success">Cobertura localizada ✓</span>
          <h3 style={{ marginTop: 'var(--sp-3)' }}>
            {result.policy.device.brand} {result.policy.device.model}
          </h3>
          <dl style={{ margin: 0 }}>
            <div className="summary-row">
              <dt>Titular</dt>
              <dd>{result.policy.holderName}</dd>
            </div>
            <div className="summary-row">
              <dt>CPF</dt>
              <dd>{maskCpf(result.policy.cpf)}</dd>
            </div>
            <div className="summary-row">
              <dt>Cor</dt>
              <dd>{result.policy.device.color}</dd>
            </div>
            <div className="summary-row">
              <dt>Cobertura</dt>
              <dd>{result.policy.device.coverage}</dd>
            </div>
          </dl>
          <button className="btn btn--primary btn--block" style={{ marginTop: 'var(--sp-4)' }} onClick={advance}>
            Continuar → Relatar o que aconteceu
          </button>
        </div>
      )}
    </div>
  )
}

/* -------------------- Etapa 2: Relato (US-A2) -------------------- */
function ReportStep({ state, dispatch }) {
  const [damageTypeId, setDamageTypeId] = useState(state.report.damageTypeId)
  const [incidentDate, setIncidentDate] = useState(state.report.incidentDate)
  const [description, setDescription] = useState(state.report.description)
  const [policeReport, setPoliceReport] = useState(state.policeReport)
  const [errors, setErrors] = useState({})

  const needsBO = requiresPoliceReport(damageTypeId)

  function onFileBO(e) {
    const file = e.target.files?.[0]
    if (file) setPoliceReport({ name: file.name, size: file.size, type: file.type })
    e.target.value = ''
  }

  function validate() {
    const err = {}
    if (!damageTypeId) err.damageTypeId = 'Selecione o tipo de dano.'
    if (!incidentDate) err.incidentDate = 'Informe a data do ocorrido.'
    else if (incidentDate > new Date().toISOString().slice(0, 10))
      err.incidentDate = 'A data não pode ser no futuro.'
    if (!description.trim() || description.trim().length < 10)
      err.description = 'Descreva em poucas palavras o que aconteceu (mín. 10 caracteres).'
    if (needsBO && !policeReport) err.bo = 'Furto/roubo exige o boletim de ocorrência (obrigatório).'
    setErrors(err)
    return Object.keys(err).length === 0
  }

  function onNext() {
    if (!validate()) return
    dispatch({ type: 'SET_REPORT', report: { damageTypeId, incidentDate, description } })
    dispatch({ type: 'SET_POLICE_REPORT', policeReport: needsBO ? policeReport : null })
    track(FUNNEL_EVENTS.STEP_COMPLETED, { step: 'report', damageTypeId })
    record(AUDIT_EVENTS.STEP_COMPLETED, { step: 'report', damageType: getDamageType(damageTypeId)?.label })
    dispatch({ type: 'GO_TO_STEP', step: 'photos' })
  }

  return (
    <div className="stack">
      <div className="card">
        <h2 className="card__title">O que aconteceu?</h2>
        <p className="card__subtitle">Escolha o tipo de dano.</p>
        <div className="choice-grid" role="radiogroup" aria-label="Tipo de dano">
          {DAMAGE_TYPES.map((d) => (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={damageTypeId === d.id}
              className={`choice ${damageTypeId === d.id ? 'choice--selected' : ''}`}
              onClick={() => setDamageTypeId(d.id)}
            >
              <span className="choice__icon" aria-hidden="true">
                {d.icon}
              </span>
              <span className="choice__label">{d.label}</span>
            </button>
          ))}
        </div>
        {errors.damageTypeId && <div className="field__error">{errors.damageTypeId}</div>}
      </div>

      {needsBO && (
        <div className="card">
          <Banner tone="warning" title="Boletim de ocorrência obrigatório">
            Para furto ou roubo, anexe o B.O. — ele é obrigatório para a análise.
          </Banner>
          <label className="btn btn--secondary" style={{ marginTop: 'var(--sp-3)' }}>
            📎 Anexar boletim (PDF ou imagem)
            <input type="file" accept="image/*,application/pdf" onChange={onFileBO} className="visually-hidden" />
          </label>
          {policeReport && (
            <p className="small muted" style={{ marginTop: 'var(--sp-2)' }}>
              Anexado: {policeReport.name} · {formatBytes(policeReport.size)}
            </p>
          )}
          {errors.bo && <div className="field__error">{errors.bo}</div>}
        </div>
      )}

      <div className="card">
        <div className="field">
          <label className="field__label" htmlFor="date">
            Quando aconteceu?
          </label>
          <input
            id="date"
            type="date"
            className={`input ${errors.incidentDate ? 'input--error' : ''}`}
            max={new Date().toISOString().slice(0, 10)}
            value={incidentDate}
            onChange={(e) => setIncidentDate(e.target.value)}
          />
          {errors.incidentDate && <div className="field__error">{errors.incidentDate}</div>}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="desc">
            Conte com suas palavras
          </label>
          <textarea
            id="desc"
            className={`textarea ${errors.description ? 'textarea--error' : ''}`}
            placeholder="Ex.: o celular caiu da minha mão na calçada e a tela trincou toda."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {errors.description && <div className="field__error">{errors.description}</div>}
        </div>
      </div>

      <div className="btn-row btn-row--between">
        <button className="btn btn--ghost" onClick={() => dispatch({ type: 'GO_TO_STEP', step: 'identify' })}>
          ← Voltar
        </button>
        <button className="btn btn--primary" onClick={onNext}>
          Continuar → Fotos
        </button>
      </div>
    </div>
  )
}

/* -------------------- Etapa 3: Fotos guiadas (US-A3) -------------------- */
function PhotosStep({ state, dispatch }) {
  const allDone = PHOTO_STEPS.every((s) => state.photos[s.id])

  function setPhoto(stepId, photo) {
    const existed = !!state.photos[stepId]
    if (photo === null) {
      dispatch({ type: 'REMOVE_PHOTO', stepId })
      return
    }
    dispatch({ type: 'SET_PHOTO', stepId, photo })
    record(existed ? AUDIT_EVENTS.PHOTO_REPLACED : AUDIT_EVENTS.PHOTO_UPLOADED, {
      step: stepId,
      name: photo.name,
    })
    track(FUNNEL_EVENTS.PHOTO_ADDED, { step: stepId })
  }

  function onReject(stepId, reason) {
    record(AUDIT_EVENTS.PHOTO_REJECTED, { step: stepId, reason })
  }

  function onNext() {
    track(FUNNEL_EVENTS.STEP_COMPLETED, { step: 'photos' })
    record(AUDIT_EVENTS.STEP_COMPLETED, { step: 'photos', count: PHOTO_STEPS.length })
    dispatch({ type: 'GO_TO_STEP', step: 'review' })
  }

  return (
    <div className="stack">
      <div className="card">
        <h2 className="card__title">Fotos guiadas</h2>
        <p className="card__subtitle">
          Vamos por partes. Fotos no padrão certo evitam idas e vindas depois.
        </p>
        <p className="small muted">
          {PHOTO_STEPS.filter((s) => state.photos[s.id]).length} de {PHOTO_STEPS.length} enviadas.
        </p>
      </div>

      {PHOTO_STEPS.map((step) => (
        <PhotoUpload
          key={step.id}
          step={step}
          value={state.photos[step.id]}
          onChange={(photo) => setPhoto(step.id, photo)}
          onReject={(reason) => onReject(step.id, reason)}
        />
      ))}

      {!allDone && (
        <Banner tone="info">Envie as 4 fotos para continuar. Você pode substituir qualquer uma.</Banner>
      )}

      <div className="btn-row btn-row--between">
        <button className="btn btn--ghost" onClick={() => dispatch({ type: 'GO_TO_STEP', step: 'report' })}>
          ← Voltar
        </button>
        <button className="btn btn--primary" onClick={onNext} disabled={!allDone}>
          Continuar → Revisão
        </button>
      </div>
    </div>
  )
}

/* -------------------- Etapa 4: Revisão + confirmação (US-A4) -------------------- */
function ReviewStep({ state, dispatch }) {
  const [accepted, setAccepted] = useState(state.declarationAccepted)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const damage = getDamageType(state.report.damageTypeId)

  async function onConfirm() {
    if (!accepted) {
      setError('É necessário aceitar a declaração de veracidade para enviar.')
      return
    }
    setError('')
    setSubmitting(true)
    dispatch({ type: 'ACCEPT_DECLARATION', value: true })
    record(AUDIT_EVENTS.DECLARATION_ACCEPTED, {})
    try {
      const claim = await createClaim({
        policy: state.policy,
        report: state.report,
        policeReport: state.policeReport,
        photos: state.photos,
      })
      track(FUNNEL_EVENTS.FLOW_COMPLETED, { protocol: claim.protocol })
      sessionStorage.removeItem('acme.flowStarted')
      // Mostra a tela de protocolo (US-A4). O acompanhamento é o próximo passo,
      // acionado pelo botão em DoneStep.
      dispatch({ type: 'SET_PROTOCOL', protocol: claim.protocol })
    } catch {
      setSubmitting(false)
      setError('Não foi possível abrir o sinistro agora. Tente novamente.')
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <h2 className="card__title">Confira antes de enviar</h2>
        <p className="card__subtitle">Você pode editar qualquer parte.</p>

        <div className="btn-row btn-row--between" style={{ alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Relato</h3>
          <button className="btn btn--ghost btn--sm" onClick={() => dispatch({ type: 'GO_TO_STEP', step: 'report' })}>
            Editar
          </button>
        </div>
        <dl style={{ margin: '0 0 var(--sp-4)' }}>
          <div className="summary-row">
            <dt>Aparelho</dt>
            <dd>
              {state.policy.device.brand} {state.policy.device.model}
            </dd>
          </div>
          <div className="summary-row">
            <dt>Tipo de dano</dt>
            <dd>
              {damage?.icon} {damage?.label}
            </dd>
          </div>
          <div className="summary-row">
            <dt>Data</dt>
            <dd>{state.report.incidentDate?.split('-').reverse().join('/')}</dd>
          </div>
          <div className="summary-row">
            <dt>Descrição</dt>
            <dd style={{ maxWidth: '60%' }}>{state.report.description}</dd>
          </div>
          {state.policeReport && (
            <div className="summary-row">
              <dt>Boletim (B.O.)</dt>
              <dd>{state.policeReport.name}</dd>
            </div>
          )}
        </dl>

        <div className="btn-row btn-row--between" style={{ alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Fotos</h3>
          <button className="btn btn--ghost btn--sm" onClick={() => dispatch({ type: 'GO_TO_STEP', step: 'photos' })}>
            Editar
          </button>
        </div>
        <div className="photo-grid">
          {PHOTO_STEPS.map((s) => (
            <div key={s.id} className="thumb">
              {state.photos[s.id] ? (
                <img src={state.photos[s.id].thumbnail} alt={s.label} />
              ) : (
                <div style={{ height: 110, display: 'grid', placeItems: 'center' }} className="muted small">
                  faltando
                </div>
              )}
              <div className="thumb__cap">
                <span>{s.label}</span>
                <span aria-hidden="true">{state.photos[s.id] ? '✓' : '—'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <label className="btn-row" style={{ alignItems: 'flex-start', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            style={{ marginTop: 4, width: 20, height: 20, flexShrink: 0 }}
          />
          <span className="small">
            Declaro que as informações e fotos enviadas são verdadeiras e referem-se ao aparelho
            segurado. Estou ciente de que a decisão final é da análise da seguradora.
          </span>
        </label>
        {error && <div className="field__error" style={{ marginTop: 'var(--sp-2)' }}>{error}</div>}
      </div>

      <div className="btn-row btn-row--between">
        <button className="btn btn--ghost" onClick={() => dispatch({ type: 'GO_TO_STEP', step: 'photos' })} disabled={submitting}>
          ← Voltar
        </button>
        <button className="btn btn--primary" onClick={onConfirm} disabled={submitting}>
          {submitting ? 'Abrindo sinistro…' : 'Confirmar e abrir sinistro'}
        </button>
      </div>
    </div>
  )
}

/* -------------------- Etapa terminal: Protocolo criado (US-A4) -------------------- */
function DoneStep({ state, dispatch }) {
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard?.writeText(state.protocol).then(
      () => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      },
      () => {},
    )
  }

  function newClaim() {
    clearFlowStorage()
    dispatch({ type: 'RESET' })
  }

  return (
    <div className="stack">
      <Banner tone="success" title="Sinistro aberto com sucesso!">
        Guarde seu número de protocolo. Com ele você acompanha tudo, quando quiser.
      </Banner>
      <div className="protocol-box">
        <p className="muted small" style={{ margin: 0 }}>
          Seu protocolo
        </p>
        <div className="protocol mono">{state.protocol}</div>
        <button className="btn btn--secondary btn--sm" style={{ marginTop: 'var(--sp-3)' }} onClick={copy}>
          {copied ? 'Copiado ✓' : 'Copiar protocolo'}
        </button>
      </div>
      <button className="btn btn--primary btn--block" onClick={() => navigate(`/acompanhar/${state.protocol}`)}>
        Acompanhar meu sinistro →
      </button>
      <button className="btn btn--ghost btn--block" onClick={newClaim}>
        Abrir outro sinistro
      </button>
    </div>
  )
}
