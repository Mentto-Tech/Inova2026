import { useEffect, useState } from 'react'
import Header from '../../components/Header/Header'
import CopyEmail from '../../components/CopyEmail'
import Footer from '../../components/Footer/Footer'
import SolicitarMateriais from '../../components/SolicitarMateriais/SolicitarMateriais'
import { cityData } from '../../constants/cityData'
import '../inovaskill2026/Inovaskill2026.css'
import './SpaiTemplate.css'
import '../inovaskill2026/animations.css'
import '../inovaskill2026/Aluno.css'
import useScrollAnimation from '../../hooks/useScrollAnimation'
import { subscribeAluno } from '../../api/action_aluno'
import bolsa from '../../assets/imagens/bolsa.png'
import trilhas2 from '../../assets/pages/trilhas2.png'
import Logo from '../../assets/inovaskill/LogoInova.svg'
import icon1 from '../../assets/icones/image 391.svg'
import icon2 from '../../assets/icones/image 392.svg'
import icon3 from '../../assets/icones/image 393.svg'
import icon4 from '../../assets/icones/image 394.svg'
import icon5 from '../../assets/icones/image 395.svg'
import editalPdf from '../../assets/pdf/Edital_InnovaSkill2026.pdf'
import editalCitaPdf from '../../editais/Edital_InnovaSkill_CITA_2026.pdf'
import cronogramaAracatuba from '../../assets/Cronogramas/cronogramaAracatuba.png'

const digitsOnly = (value = '') => value.replace(/\D+/g, '')
const isValidEmail = (email = '') => /.+@.+\..+/.test(email.trim().toLowerCase())
const isValidPhone = (phone = '') => {
  const digits = digitsOnly(phone)
  return digits.length >= 10 && digits.length <= 12
}
const isOnlyDigits = (value = '') => /^\d+$/.test(value.trim())
const isValidCPF = (value = '') => {
  const cpf = digitsOnly(value)
  if (cpf.length !== 11) return false
  if (/^(\d)\1+$/.test(cpf)) return false
  const calcDigit = (base, factor) => {
    let sum = 0
    for (let i = 0; i < base.length; i += 1) {
      sum += Number(base.charAt(i)) * (factor - i)
    }
    const result = (sum * 10) % 11
    return result === 10 ? 0 : result
  }
  const digit1 = calcDigit(cpf.slice(0, 9), 10)
  const digit2 = calcDigit(cpf.slice(0, 10), 11)
  return cpf === cpf.slice(0, 9) + String(digit1) + String(digit2)
}

const sanitizeAluno = (data) => ({
  nome: data.nome.trim(),
  email: data.email.trim(),
  telefone: data.telefone.trim(),
  instituicao: data.instituicao.trim(),
  curso: data.curso.trim(),
  termo: data.termo.trim(),
  cidade: data.cidade.trim(),
  cpf: data.cpf.trim(),
})

export default function SpaiAlunoTemplate({ city, groupId }) {
  const heroRef = useScrollAnimation()
  const datesRef = useScrollAnimation()
  const bolsaRef = useScrollAnimation()
  const trilhasRef = useScrollAnimation()
  const inscriptionRef = useScrollAnimation()
  const showEnrollmentForm = !['Assis'].includes(city)

  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    instituicao: '',
    curso: '',
    termo: '',
    cidade: city || '',
    cpf: '',
  })

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    const sanitized = sanitizeAluno(formData)

    if (isOnlyDigits(sanitized.nome)) {
      setError('Nome não pode conter apenas números.')
      setLoading(false)
      return
    }

    if (!isValidEmail(sanitized.email)) {
      setError('Informe um e-mail válido.')
      setLoading(false)
      return
    }

    if (!isValidPhone(sanitized.telefone)) {
      setError('Informe um telefone/WhatsApp com DDD.')
      setLoading(false)
      return
    }

    if (!isValidCPF(sanitized.cpf)) {
      setError('Informe um CPF válido (11 dígitos).')
      setLoading(false)
      return
    }

    try {
      await subscribeAluno(sanitized, groupId)
      setSuccess(true)
      setFormData({
        nome: '',
        email: '',
        telefone: '',
        instituicao: '',
        curso: '',
        termo: '',
        cidade: city || '',
        cpf: '',
      })
    } catch (err) {
      setError(err.message || 'Ocorreu um erro ao enviar seus dados. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      <div style={{ height: '80px' }}></div>
      <Header />
      <div className="site">
        <section className="aluno-hero animate-fade-in" ref={heroRef}>
          <div className="aluno-hero-left">
            <div className="logo-city-container">
              <img src={Logo} alt="logo" className="logo-top" />
              <span className={`hyphen-separator ${['Bauru', 'Assis'].includes(city) ? 'hyphen-separator-city-adjusted' : ''}`}>-</span>
              <span className="city-name">
                {cityData[city] && (
                  <img
                    src={cityData[city].logo}
                    alt={cityData[city].organizer}
                    className={`organizer-logo-hero ${city === 'Bauru' ? 'bauru-logo' : ''}`}
                    style={{ height: cityData[city].logoHeight || '35px' }}
                  />
                )}
              </span>
            </div>
            <h1 className='h1-title'>
              Torne-se um <span className="accent">Agente
                <br /> Protagonista</span> de
              <br /> Transformação!
            </h1>



            <p className="lead">
              Desenvolva competências em <strong>empreendedorismo
                e amplie seu potencial de inovação, na prática!</strong>
            </p>

            <p className="lead" style={{ marginBottom: '30px' }}>
              Com aplicação prática em transformação digital, usando Data Analytics e IA Generativa para apoiar
              decisões e gerar resultado real.
            </p>
          </div>

          <div className="aluno-hero-right">
            <div className="aluno-video-frame">
              <iframe
                src="https://www.youtube.com/embed/KS-ayjXlnbM?si=CEg5IVnVwm3496aT"
                title="InovaSkill SPAI"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
              />
            </div>
          </div>
        </section>

        <section className="important-dates animate-fade-in-up" ref={datesRef}>
          <div className="important-dates-container">
            {city === 'Araçatuba' ? (
              <>
                <h2>Datas Importantes</h2>
                <div className="cronograma-container">
                  <img src={cronogramaAracatuba} alt="Cronograma Araçatuba" className="cronograma-image" />
                </div>
                <a className="cta cta-dates" href={editalCitaPdf} target="_blank" rel="noopener noreferrer">Clique aqui para acessar o edital</a>
              </>
            ) : (
              <>
                <h2>Datas Importantes! (em breve)</h2>
                <a className="cta cta-dates" href={editalPdf} target="_blank" rel="noopener noreferrer">Clique aqui para acessar o edital!</a>
              </>
            )}
          </div>
        </section >

        {/* <section className="aluno-bolsa animate-fade-in-up" ref={bolsaRef}>
          <div className="aluno-bolsa-container">
            <h2>Bolsa Pesquisa para Alunos</h2>
            <p className="aluno-bolsa-intro">
              Os participantes do <strong>InovaSkill SPAI {city}</strong> terão a oportunidade de concorrer a uma <strong>bolsa pesquisa de R$600,00</strong> por mês nos <strong>quatro meses finais do programa.</strong>
            </p>

            <div className="aluno-bolsa-content">
              <div className="aluno-bolsa-left">
                <img src={bolsa} alt="Bolsa Pesquisa" />
              </div>

              <div className="aluno-bolsa-right">
                <h3>Processo de seleção da bolsa de pesquisa:</h3>
                <p>A bolsa será concedida aos alunos que demonstrarem <strong>bom engajamento</strong> ao longo do programa. Isso significa:</p>

                <ul className="aluno-bolsa-list">
                  <br />
                  <li><strong>Participação ativa</strong> nos encontros presenciais e online;</li>
                  <li><strong>Contribuição efetiva com seu squad</strong> e no desenvolvimento do projeto;</li>
                  <li><strong>Comprometimento com as atividades e entregas</strong> do programa.</li>
                </ul>
              </div>
            </div>
          </div>
        </section> */}

        <section className='datasbolsatrilha animate-fade-in-up' ref={trilhasRef}>
          <img src={trilhas2} alt="Trilhas" />
        </section>

        <section className="aluno-inscription animate-fade-in-up" ref={inscriptionRef} id="inscription">
          <div className="aluno-inscription-container">
            <h2>Faça sua Pré-Inscrição no InovaSkill em {city}:</h2>
            {showEnrollmentForm ? (
              <>
                <p className="inscription-subtitle">Todos os campos são obrigatórios</p>

                <form className="aluno-form" onSubmit={handleSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="nome">Seu nome completo:</label>
                      <input type="text" id="nome" name="nome" value={formData.nome} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                      <label htmlFor="email">E-mail para contato:</label>
                      <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="telefone">Telefone/WhatsApp:</label>
                      <input type="tel" id="telefone" name="telefone" value={formData.telefone} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                      <label htmlFor="instituicao">Instituição de ensino:</label>
                      <input type="text" id="instituicao" name="instituicao" value={formData.instituicao} onChange={handleChange} required />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="curso">Curso:</label>
                      <input type="text" id="curso" name="curso" value={formData.curso} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                      <label htmlFor="termo">Termo:</label>
                      <input type="text" id="termo" name="termo" value={formData.termo} onChange={handleChange} required />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="cidade">Cidade:</label>
                      <input type="text" id="cidade" name="cidade" value={formData.cidade} readOnly required />
                    </div>

                    <div className="form-group">
                      <label htmlFor="cpf">CPF:</label>
                      <input type="text" id="cpf" name="cpf" placeholder="000.000.000-00" value={formData.cpf} onChange={handleChange} required />
                    </div>
                  </div>

                  <div className="cpf-info">
                    <h4>Por que pedimos seu CPF?</h4>
                    <p>O CPF é solicitado exclusivamente para fins de identificação do participante, formalização da participação no programa e cumprimento de exigências institucionais relacionadas à bolsa e/ou certificação. Os dados serão tratados conforme a Lei Geral de Proteção de Dados (LGPD) e não serão utilizados para fins comerciais.</p>
                  </div>

                  <div className="lgpd-notice">
                    <p>
                      <strong>Informações sobre seus dados:</strong> Seus dados serão gerenciados pela plataforma <strong>MailerLite</strong>, nosso operador de comunicações, em conformidade com a LGPD. Os dados serão retidos pelo período de vigência do programa e por até <strong>5 anos</strong> após seu encerramento para fins de certificação e obrigações legais. Para exercer seus direitos (acesso, correção ou exclusão), entre em contato pelo e-mail: <CopyEmail email="lgpd@mentto.com.br" />
                    </p>
                  </div>

                  <div className="form-checkbox">
                    <input type="checkbox" id="uso-dados" name="uso-dados" required />
                    <label htmlFor="uso-dados">
                      Li e concordo com o uso dos meus dados conforme descrito acima.
                    </label>
                  </div>

                  <div className="form-checkbox">
                    <input type="checkbox" id="termos" name="termos" required />
                    <label htmlFor="termos">
                      Li e concordo com os <a href="https://mentto.com.br/termos-de-uso-e-politicas-de-privacidade" className="link-termos" target="_blank">termos e Políticas de Privacidade</a>
                    </label>
                  </div>

                  {success && <p className="success-message">Inscrição realizada com sucesso!</p>}
                  {error && <p className="error-message">{error}</p>}

                  <button type="submit" className="form-submit" disabled={loading}>
                    {loading ? 'ENVIANDO...' : 'ENVIAR'}
                  </button>
                </form>
              </>
            ) : (
              <p className="inscription-subtitle">(Em breve)</p>
            )}
          </div>
        </section>

        <SolicitarMateriais />

        <Footer
          organizerLogo={cityData[city]?.logo}
          showFundunesp
        />
      </div >
    </>
  )
}
