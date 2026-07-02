// Aviso contextual (info/success/warning/danger).
const ICONS = { info: 'ℹ️', success: '✅', warning: '⚠️', danger: '⛔' }

export default function Banner({ tone = 'info', title, children, icon }) {
  return (
    <div className={`banner banner--${tone}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <span className="banner__icon" aria-hidden="true">
        {icon || ICONS[tone]}
      </span>
      <div>
        {title && <strong>{title}</strong>}
        {children}
      </div>
    </div>
  )
}
