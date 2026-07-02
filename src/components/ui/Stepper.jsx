import { STEPS, STEP_LABELS } from '../../context/ClaimFlowContext.jsx'

// Indicador de progresso do wizard. `current` é o id da etapa atual.
export default function Stepper({ current }) {
  const currentIdx = STEPS.indexOf(current)
  return (
    <nav className="stepper" aria-label="Progresso da abertura">
      {STEPS.map((step, i) => {
        const state = i < currentIdx ? 'done' : i === currentIdx ? 'active' : 'todo'
        return (
          <div key={step} className={`stepper__item stepper__item--${state}`}>
            <span
              className="stepper__dot"
              aria-current={state === 'active' ? 'step' : undefined}
            >
              {state === 'done' ? '✓' : i + 1}
            </span>
            <span className="stepper__label">{STEP_LABELS[step]}</span>
            {i < STEPS.length - 1 && <span className="stepper__bar" aria-hidden="true" />}
          </div>
        )
      })}
    </nav>
  )
}
