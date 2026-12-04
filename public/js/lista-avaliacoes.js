const mensagem = document.querySelector('#mensagem')
const tabela = document.querySelector('#tabela-container')
const corpoTabela = document.querySelector('#pedidos')
const filtro = document.querySelector('#lista-pedidos')
let consultaAtual = 0

function formatarData(valor) {
  return valor.slice(0, 10).split('-').reverse().join('/')
}

async function carregarPedidos() {
  const consulta = ++consultaAtual
  const minhas = filtro.value === 'minhas'
  tabela.hidden = true
  corpoTabela.replaceChildren()
  mensagem.textContent = 'Carregando pedidos...'
  mensagem.className = ''
  mensagem.setAttribute('role', 'status')
  mensagem.hidden = false
  try {
    const resposta = await fetch(
      minhas ? '/api/avaliacoes/meus-pedidos' : '/api/avaliacoes/pedidos'
    )
    const pedidos = await resposta.json()
    if (consulta !== consultaAtual) {
      return
    }
    if (!resposta.ok) {
      mensagem.textContent = pedidos.erros.join(' ')
      mensagem.className = 'mensagem erro'
      mensagem.setAttribute('role', 'alert')
      return
    }
    if (pedidos.length === 0) {
      mensagem.textContent = minhas
        ? 'Você ainda não registrou avaliações.'
        : 'Nenhum pedido aguardando análise.'
      return
    }
    for (const pedido of pedidos) {
      const linha = document.createElement('tr')
      const automovel = pedido.automovel
        ? pedido.automovel.marca + ' ' + pedido.automovel.modelo + ' — ' + pedido.automovel.placa
        : 'Automóvel não encontrado'
      const periodo = formatarData(pedido.inicio) + ' a ' + formatarData(pedido.fim)
      for (const valor of [
        pedido.cliente?.nome || 'Cliente não encontrado',
        automovel,
        periodo,
        new Date(pedido.criadoEm).toLocaleString('pt-BR'),
        pedido.status
      ]) {
        const celula = document.createElement('td')
        celula.textContent = valor
        linha.append(celula)
      }
      const acao = document.createElement('td')
      const link = document.createElement('a')
      link.textContent = minhas ? 'Ver pedido' : 'Analisar pedido'
      link.href = '/avaliacoes/' + encodeURIComponent(pedido._id)
      acao.append(link)
      linha.append(acao)
      corpoTabela.append(linha)
    }
    tabela.hidden = false
    mensagem.hidden = true
  } catch {
    if (consulta !== consultaAtual) {
      return
    }
    mensagem.textContent =
      'Não foi possível consultar os pedidos. Atualize a página para tentar novamente.'
    mensagem.className = 'mensagem erro'
    mensagem.setAttribute('role', 'alert')
  }
}

filtro.addEventListener('change', carregarPedidos)
carregarPedidos()
