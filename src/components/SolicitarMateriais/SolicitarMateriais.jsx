import { useEffect, useState } from 'react'
import './SolicitarMateriais.css'
import { requestMaterials } from '../../api/action_materiais'
import CopyEmail from '../CopyEmail'

const isValidEmail = (email = '') => /.+@.+\..+/.test(email.trim().toLowerCase())
const isOnlyDigits = (value = '') => /^\d+$/.test(value.trim())

export default function SolicitarMateriais() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    ambiente: '',
    nome: '',
    email: '',
    cargo: '',
    consent: false,
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const close = () => {
    setOpen(false)
    setError('')
  }

  const openModal = () => {
    setOpen(true)
    setSuccess(false)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    const ambiente = formData.ambiente.trim()
    const nome = formData.nome.trim()
    const email = formData.email.trim()
    const cargo = formData.cargo.trim()

    if (!ambiente) {
      setError('Informe o ambiente de inovação.')
      return
    }

    if (!nome || isOnlyDigits(nome)) {
      setError('Informe seu nome completo.')
      return
    }

    if (!isValidEmail(email)) {
      setError('Informe um e-mail válido.')
      return
    }

    if (!cargo) {
      setError('Informe seu cargo.')
      return
    }

    if (!formData.consent) {
      setError('É preciso concordar com o uso dos seus dados.')
      return
    }

    setLoading(true)
    try {
      await requestMaterials({ ambiente, nome, email, cargo })
      setSuccess(true)
      setFormData({ ambiente: '', nome: '', email: '', cargo: '', consent: false })
    } catch (err) {
      setError(err.message || 'Ocorreu um erro ao enviar a solicitação. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!open) return undefined

    const handleKey = (event) => {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('keydown', handleKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  return (
    <section className="sm-band">
      <div className="sm-band-content">
        <div>
          <h2 className="sm-band-title">Materiais de apoio</h2>
          <p className="sm-band-text">
            Deseja aplicar o programa em algum ambiente da rede SPAI? Solicite aqui os materiais.
          </p>
        </div>
        <button type="button" className="sm-open-btn" onClick={openModal}>
          SOLICITAR MATERIAIS
        </button>
      </div>

      {open && (
        <div className="sm-overlay" onClick={close}>
          <div
            className="sm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sm-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="sm-close" onClick={close} aria-label="Fechar">
              ×
            </button>

            <h2 id="sm-modal-title" className="sm-modal-title">
              Solicitação de materiais de apoio
            </h2>
            <p className="sm-modal-subtitle">Todos os campos são obrigatórios</p>

            {success ? (
              <div className="sm-success">
                <p>
                  Solicitação enviada! Os materiais serão enviados para o e-mail informado.
                </p>
                <button type="button" className="sm-submit" onClick={close}>
                  FECHAR
                </button>
              </div>
            ) : (
              <form className="sm-form" onSubmit={handleSubmit}>
                <div className="sm-group">
                  <label htmlFor="sm-ambiente">Ambiente de inovação:</label>
                  <input
                    type="text"
                    id="sm-ambiente"
                    name="ambiente"
                    value={formData.ambiente}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="sm-group">
                  <label htmlFor="sm-nome">Nome completo:</label>
                  <input
                    type="text"
                    id="sm-nome"
                    name="nome"
                    value={formData.nome}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="sm-group">
                  <label htmlFor="sm-email">E-mail:</label>
                  <input
                    type="email"
                    id="sm-email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="sm-group">
                  <label htmlFor="sm-cargo">Cargo:</label>
                  <input
                    type="text"
                    id="sm-cargo"
                    name="cargo"
                    value={formData.cargo}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="sm-lgpd-notice">
                  <p>
                    <strong>Informações sobre seus dados:</strong> seus dados são usados apenas
                    para enviar os materiais de apoio do programa e ficam com a equipe do Portal
                    Inova, em conformidade com a LGPD. Para exercer seus direitos (acesso, correção
                    ou exclusão), escreva para <CopyEmail email="lgpd@mentto.com.br" />.
                  </p>
                </div>

                <div className="sm-checkbox">
                  <input
                    type="checkbox"
                    id="sm-consent"
                    name="consent"
                    checked={formData.consent}
                    onChange={handleChange}
                    required
                  />
                  <label htmlFor="sm-consent">
                    Li e concordo com os{' '}
                    <a
                      href="https://mentto.com.br/termos-de-uso-e-politicas-de-privacidade"
                      className="sm-link-termos"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Termos de Uso e Políticas de Privacidade
                    </a>{' '}
                    e com o uso dos meus dados conforme descrito acima.
                  </label>
                </div>

                {error && <p className="sm-error">{error}</p>}

                <button type="submit" className="sm-submit" disabled={loading}>
                  {loading ? 'ENVIANDO...' : 'ENVIAR SOLICITAÇÃO'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
