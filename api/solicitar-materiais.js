const DESTINOS = (process.env.MATERIAIS_TO_EMAIL || 'mentto.tech@gmail.com')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean)

const DESTINO = DESTINOS[0]
const REMETENTE = process.env.MATERIAIS_FROM_EMAIL || 'Portal Inova <onboarding@resend.dev>'

// O cabeçalho X-Forwarded-For só é usado quando o proxy é confiável e configurado.
const CONFIA_NO_PROXY = /^(1|true|sim|yes)$/i.test(String(process.env.MATERIAIS_TRUST_PROXY || ''))

const isValidEmail = (email = '') => /.+@.+\..+/.test(email.trim().toLowerCase())

// Limite de pedidos por IP
const LIMITE = Number(process.env.MATERIAIS_RATE_LIMIT || 5)
const JANELA_MS = Number(process.env.MATERIAIS_RATE_WINDOW_MIN || 15) * 60 * 1000
const pedidos = new Map()

const semPrefixoIpv6 = (ip = '') => ip.replace(/^::ffff:/i, '')

const getIp = (req) => {
  if (CONFIA_NO_PROXY) {
    const encaminhado = req.headers['x-forwarded-for']
    if (typeof encaminhado === 'string' && encaminhado.trim()) {
      const primeiro = semPrefixoIpv6(encaminhado.split(',')[0].trim())
      if (primeiro) return primeiro
    }
  }

  const conexao = semPrefixoIpv6(
    req.socket?.remoteAddress || req.connection?.remoteAddress || ''
  )
  return conexao || 'desconhecido'
}

const limparExpirados = (agora) => {
  for (const [ip, registro] of pedidos) {
    if (agora > registro.expira) pedidos.delete(ip)
  }
}

const verificarLimite = (ip) => {
  const agora = Date.now()
  if (pedidos.size > 500) limparExpirados(agora)

  const registro = pedidos.get(ip)
  if (!registro || agora > registro.expira) {
    pedidos.set(ip, { total: 1, expira: agora + JANELA_MS })
    return { permitido: true }
  }

  if (registro.total >= LIMITE) {
    return { permitido: false, esperaSegundos: Math.ceil((registro.expira - agora) / 1000) }
  }

  registro.total += 1
  return { permitido: true }
}

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const API_KEY = process.env.RESEND_API_KEY
  if (!API_KEY) {
    // eslint-disable-next-line no-console
    console.error('Solicitação de materiais: RESEND_API_KEY não configurada.')
    return res.status(503).json({
      message: `O envio automático de e-mail ainda não está configurado. Escreva para ${DESTINO} e enviaremos os materiais.`,
    })
  }

  const { ambiente, nome, email, cargo } = req.body || {}

  const ambienteLimpo = String(ambiente || '').trim()
  const nomeLimpo = String(nome || '').trim()
  const emailLimpo = String(email || '').trim()
  const cargoLimpo = String(cargo || '').trim()

  if (!ambienteLimpo || !nomeLimpo || !emailLimpo || !cargoLimpo) {
    return res.status(400).json({
      message: 'Ambiente de inovação, nome, e-mail e cargo são obrigatórios.',
    })
  }

  if (!isValidEmail(emailLimpo)) {
    return res.status(400).json({ message: 'Informe um e-mail válido.' })
  }

  const limite = verificarLimite(getIp(req))
  if (!limite.permitido) {
    const minutos = Math.max(1, Math.ceil(limite.esperaSegundos / 60))
    res.setHeader('Retry-After', String(limite.esperaSegundos))
    return res.status(429).json({
      message: `Muitos pedidos em pouco tempo. Tente novamente em ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}.`,
    })
  }

  const assunto = `Solicitação de materiais de apoio - ${ambienteLimpo}`

  const texto = [
    'Nova solicitação de materiais de apoio do BizSkill.',
    '',
    `Ambiente de inovação: ${ambienteLimpo}`,
    `Nome completo: ${nomeLimpo}`,
    `E-mail: ${emailLimpo}`,
    `Cargo: ${cargoLimpo}`,
    '',
    `Recebido em: ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}`,
  ].join('\n')

  const html = `
    <h2>Nova solicitação de materiais de apoio do BizSkill</h2>
    <p><strong>Ambiente de inovação:</strong> ${escapeHtml(ambienteLimpo)}</p>
    <p><strong>Nome completo:</strong> ${escapeHtml(nomeLimpo)}</p>
    <p><strong>E-mail:</strong> ${escapeHtml(emailLimpo)}</p>
    <p><strong>Cargo:</strong> ${escapeHtml(cargoLimpo)}</p>
    <p style="color:#666;font-size:12px">Recebido em ${escapeHtml(
      new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })
    )}</p>
  `

  try {
    const mailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        from: REMETENTE,
        to: DESTINOS,
        reply_to: emailLimpo,
        subject: assunto,
        text: texto,
        html,
      }),
    })

    if (!mailRes.ok) {
      const err = await mailRes.json().catch(() => ({}))
      return res.status(mailRes.status).json({
        message: err.message || 'Erro ao enviar o e-mail de solicitação.',
      })
    }

    return res.status(200).json({ ok: true })
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Erro interno' })
  }
}
