const mensagem = document.querySelector('#mensagem')
const tabela = document.querySelector('#tabela-container')
const corpoTabela = document.querySelector('#pedidos')

function formatarData(valor) {
  return valor.slice(0, 10).split('-').reverse().join('/')
}

async function carregarPedidos() {
  try {
    const resposta = await fetch('/api/pedidos')
    const pedidos = await resposta.json()
    if (!resposta.ok) {
      mensagem.textContent = pedidos.erros.join(' ')
      mensagem.setAttribute('role', 'alert')
      return
    }
    if (pedidos.length === 0) {
      mensagem.textContent = 'Você ainda não tem pedidos de aluguel.'
      return
    }
    for (const pedido of pedidos) {
      const linha = document.createElement('tr')
      const automovel = pedido.automovel
        ? pedido.automovel.marca + ' ' + pedido.automovel.modelo + ' — ' + pedido.automovel.placa
        : 'Automóvel não encontrado'
      const periodo = formatarData(pedido.inicio) + ' a ' + formatarData(pedido.fim)
      for (const valor of [automovel, periodo, pedido.status]) {
        const celula = document.createElement('td')
        celula.textContent = valor
        linha.append(celula)
      }
      const acao = document.createElement('td')
      const link = document.createElement('a')
      link.textContent = 'Ver pedido'
      link.href = '/pedidos/' + encodeURIComponent(pedido._id)
      acao.append(link)
      linha.append(acao)
      corpoTabela.append(linha)
    }
    tabela.hidden = false
    mensagem.hidden = true
  } catch {
    mensagem.textContent =
      'Não foi possível carregar os pedidos. Atualize a página para tentar novamente.'
    mensagem.className = 'mensagem erro'
    mensagem.setAttribute('role', 'alert')
  }
}

carregarPedidos()
