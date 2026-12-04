const mensagem = document.querySelector('#mensagem')
const tabela = document.querySelector('#tabela-container')
const corpoTabela = document.querySelector('#pedidos')

function formatarData(valor) {
  return valor.slice(0, 10).split('-').reverse().join('/')
}

async function carregarPendentes() {
  try {
    const resposta = await fetch('/api/avaliacoes/pedidos')
    const pedidos = await resposta.json()
    if (!resposta.ok) {
      mensagem.textContent = pedidos.erros.join(' ')
      mensagem.className = 'mensagem erro'
      mensagem.setAttribute('role', 'alert')
      return
    }
    if (pedidos.length === 0) {
      mensagem.textContent = 'Nenhum pedido aguardando análise.'
      return
    }
    for (const pedido of pedidos) {
      const linha = document.createElement('tr')
      const automovel = pedido.automovel ? pedido.automovel.marca + ' ' + pedido.automovel.modelo + ' — ' + pedido.automovel.placa : 'Automóvel não encontrado'
      const periodo = formatarData(pedido.inicio) + ' a ' + formatarData(pedido.fim)
      for (const valor of [pedido.cliente?.nome || 'Cliente não encontrado', automovel, periodo, new Date(pedido.criadoEm).toLocaleString('pt-BR')]) {
        const celula = document.createElement('td')
        celula.textContent = valor
        linha.append(celula)
      }
      const acao = document.createElement('td')
      const link = document.createElement('a')
      link.textContent = 'Analisar pedido'
      link.href = '/avaliacoes/' + encodeURIComponent(pedido._id)
      acao.append(link)
      linha.append(acao)
      corpoTabela.append(linha)
    }
    tabela.hidden = false
    mensagem.hidden = true
  } catch {
    mensagem.textContent = 'Não foi possível consultar os pedidos. Atualize a página para tentar novamente.'
    mensagem.className = 'mensagem erro'
    mensagem.setAttribute('role', 'alert')
  }
}

carregarPendentes()
