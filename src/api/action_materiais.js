export const requestMaterials = async ({ ambiente, nome, email, cargo }) => {
  try {
    const response = await fetch('/api/solicitar-materiais', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ ambiente, nome, email, cargo }),
    })

    const rawText = await response.text()
    let data = {}
    try {
      data = rawText ? JSON.parse(rawText) : {}
    } catch {
      data = {}
    }

    if (!response.ok) {
      throw new Error(
        data.message ||
          'Não foi possível enviar a solicitação agora. Tente novamente mais tarde ou escreva para mentto.tech@gmail.com.'
      )
    }

    return data
  } catch (error) {
    console.error('Erro na solicitação de materiais:', error)
    throw error
  }
}
