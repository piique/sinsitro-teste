// Ilustrações de exemplo do enquadramento esperado (US-A3).
// SVG inline — sem dependência de arquivos de imagem. `alt` vem de photoSteps.

const P = '#0b4f6c'
const L = '#c4cfd3'

const ART = {
  frente: (
    <>
      <rect x="20" y="6" width="48" height="88" rx="9" fill="#fff" stroke={P} strokeWidth="3" />
      <rect x="26" y="16" width="36" height="62" rx="3" fill="#e2f2f8" />
      <circle cx="44" cy="86" r="3" fill={L} />
      <rect x="39" y="10" width="10" height="2.5" rx="1.2" fill={L} />
    </>
  ),
  verso: (
    <>
      <rect x="20" y="6" width="48" height="88" rx="9" fill="#eef3f5" stroke={P} strokeWidth="3" />
      <rect x="28" y="14" width="20" height="20" rx="5" fill="#fff" stroke={L} strokeWidth="2" />
      <circle cx="34" cy="20" r="3" fill={L} />
      <circle cx="42" cy="26" r="3" fill={L} />
      <circle cx="60" cy="50" r="4" fill="none" stroke={L} strokeWidth="2" />
    </>
  ),
  dano: (
    <>
      <rect x="20" y="6" width="48" height="88" rx="9" fill="#fff" stroke={P} strokeWidth="3" />
      <path
        d="M30 30 L44 46 L38 52 L52 66 M44 46 L54 40"
        stroke="#b02a2a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="44" cy="50" r="26" fill="none" stroke={P} strokeWidth="2" strokeDasharray="4 4" />
    </>
  ),
  imei: (
    <>
      <rect x="14" y="30" width="60" height="40" rx="6" fill="#fff" stroke={P} strokeWidth="3" />
      <text x="44" y="46" textAnchor="middle" fontSize="8" fill={P} fontWeight="700">
        IMEI
      </text>
      {[52, 56, 60, 64].map((y, i) => (
        <line key={i} x1="22" y1={y} x2="66" y2={y} stroke={L} strokeWidth="2" />
      ))}
    </>
  ),
}

export default function PhotoExample({ stepId, alt }) {
  return (
    <svg
      width="72"
      height="100"
      viewBox="0 0 88 100"
      role="img"
      aria-label={alt}
    >
      {ART[stepId] || ART.frente}
    </svg>
  )
}
