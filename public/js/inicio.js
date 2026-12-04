const acesso = document.querySelector('#acesso-usuario')

async function carregarSessao() {
  try {
    const resposta = await fetch('/api/sessao')
    if (!resposta.ok) {
      throw new Error()
    }
    const { usuario } = await resposta.json()

    if (!usuario) {
      return
    }

    acesso.replaceChildren()
    const nome = document.createElement('span')
    nome.textContent = usuario.nome + ' — ' + (usuario.perfil === 'agente' ? 'Agente' : 'Cliente')
    const sair = document.createElement('button')
    sair.className = 'botao'
    sair.textContent = 'Sair'
    acesso.append(nome, sair)
    sair.addEventListener('click', async () => {
      sair.disabled = true
      try {
        const resposta = await fetch('/api/sair', { method: 'POST' })
        if (!resposta.ok) {
          throw new Error()
        }
        window.location.assign('/entrar')
      } catch {
        sair.disabled = false
        document.querySelector('#erro-sessao').textContent =
          'Não foi possível sair. Tente novamente.'
      }
    })

    document.querySelector('#area-agente').hidden = usuario.perfil !== 'agente'
    document.querySelector('#area-pedidos').hidden = usuario.perfil !== 'cliente'

    if (usuario.perfil === 'agente') {
      const respostaAgente = await fetch('/api/agentes/meu')
      if (respostaAgente.ok) {
        const agente = await respostaAgente.json()
        document.querySelector('#acesso-creditos').hidden = agente?.tipo !== 'banco'
      }
    }

    if (usuario.perfil === 'cliente') {
      document.querySelector('#aviso-titulo').textContent = 'Meus dados'
      document.querySelector('#descricao-clientes').textContent =
        'Cadastre ou atualize os dados usados nos seus pedidos de aluguel.'
      document.querySelector('#consultar-clientes').textContent = 'Consultar meus dados'
    }
  } catch {
    document.querySelector('#erro-sessao').textContent =
      'Não foi possível consultar sua sessão. Atualize a página.'
  }
}

carregarSessao()
