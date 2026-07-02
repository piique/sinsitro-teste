import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Banner from '../components/ui/Banner.jsx'
import { getClaimSync } from '../services/claimService.js'
import { isValidCpfFormat, onlyDigits } from '../services/policyService.js'

// Acesso ao acompanhamento por protocolo + identificação (US-C1).
export default function TrackByProtocolPage() {
  const navigate = useNavigate()
  const [protocol, setProtocol] = useState('')
  const [cpf, setCpf] = useState('')
  const [error, setError] = useState('')

  function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (!protocol.trim()) {
      setError('Informe o número do protocolo.')
      return
    }
    if (!isValidCpfFormat(cpf)) {
      setError('Informe o CPF (11 dígitos) usado na abertura.')
      return
    }
    const claim = getClaimSync(protocol.trim())
    if (!claim) {
      setError('Protocolo não encontrado. Confira o número informado.')
      return
    }
    if (claim.cpf !== onlyDigits(cpf)) {
      setError('Os dados não conferem com este protocolo.')
      return
    }
    navigate(`/acompanhar/${claim.protocol}`)
  }

  return (
    <main className="app-main">
      <div className="card">
        <h1 className="card__title">Acompanhar sinistro</h1>
        <p className="card__subtitle">Informe seu protocolo e CPF para ver o andamento.</p>
        <form onSubmit={onSubmit} className="stack" noValidate>
          <div className="field">
            <label className="field__label" htmlFor="prot">
              Número do protocolo
            </label>
            <input
              id="prot"
              className="input mono"
              placeholder="SIN-2026-000000"
              value={protocol}
              onChange={(e) => setProtocol(e.target.value.toUpperCase())}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="cpf2">
              CPF
            </label>
            <input
              id="cpf2"
              className="input"
              inputMode="numeric"
              placeholder="Somente números"
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
            />
          </div>
          {error && <div className="field__error">{error}</div>}
          <button className="btn btn--primary btn--block">Ver andamento</button>
        </form>
      </div>
      <Banner tone="info">
        Ainda não abriu um sinistro? <a href="#/abrir">Abrir agora →</a>
      </Banner>
    </main>
  )
}
