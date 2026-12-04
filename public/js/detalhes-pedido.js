const mensagem = document.querySelector('#mensagem')
const detalhes = document.querySelector('#detalhes')
const editar = document.querySelector('#editar-pedido')
const cancelar = document.querySelector('#cancelar-pedido')
const id = window.location.pathname.split('/').pop()

function mostrarMensagem(texto, erro = false) {
  mensagem.textContent = texto
  mensagem.className = erro ? 'mensagem erro' : 'mensagem sucesso'
  mensagem.setAttribute('role', erro ? 'alert' : 'status')
  mensagem.hidden = false
}

function formatarData(valor) {
  return valor.slice(0, 10).split('-').reverse().join('/')
}

async function carregarPedido() {
  try {
    const resposta = await fetch('/api/pedidos/' + encodeURIComponent(id))
    const pedido = await resposta.json()
    if (!resposta.ok) {
      mostrarMensagem(pedido.erros.join(' '), true)
      return
    }
    document.querySelector('#cliente').textContent =
      pedido.cliente?.nome || 'Cliente não encontrado'
    document.querySelector('#automovel').textContent = pedido.automovel
      ? pedido.automovel.marca + ' ' + pedido.automovel.modelo + ' — ' + pedido.automovel.placa
      : 'Automóvel não encontrado'
    document.querySelector('#periodo').textContent =
      formatarData(pedido.inicio) + ' a ' + formatarData(pedido.fim)
    document.querySelector('#criado-em').textContent = new Date(pedido.criadoEm).toLocaleString(
      'pt-BR'
    )
    document.querySelector('#status').textContent = pedido.status
    document.querySelector('#agente').textContent =
      pedido.agente?.nome || 'Nenhum agente registrado'
    if (pedido.avaliacao) {
      document.querySelector('#avaliacao-data').textContent = new Date(
        pedido.avaliacao.data
      ).toLocaleString('pt-BR')
      document.querySelector('#avaliacao-parecer').textContent = pedido.avaliacao.parecer
      document.querySelector('#avaliacao-justificativa').textContent =
        pedido.avaliacao.justificativa
      document.querySelector('#avaliacao').hidden = false
    }
    if (pedido.credito) {
      const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
      document.querySelector('#credito-banco').textContent =
        pedido.credito.banco?.nome || 'Banco não encontrado'
      document.querySelector('#credito-valor').textContent = moeda.format(
        pedido.credito.valorFinanciado
      )
      document.querySelector('#credito-prazo').textContent = pedido.credito.prazoMeses + ' meses'
      document.querySelector('#credito-situacao').textContent = pedido.credito.situacao
      document.querySelector('#credito').hidden = false
    }
    editar.href = '/pedidos/' + encodeURIComponent(id) + '/editar'
    editar.hidden = pedido.status !== 'Pendente'
    cancelar.hidden = pedido.status === 'Cancelado'
    detalhes.hidden = false
    mensagem.hidden = true
  } catch {
    mostrarMensagem(
      'Não foi possível carregar o pedido. Atualize a página para tentar novamente.',
      true
    )
  }
}

cancelar.addEventListener('click', async () => {
  if (cancelar.disabled) {
    return
  }
  if (!window.confirm('Cancelar este pedido de aluguel?')) {
    return
  }
  cancelar.disabled = true
  try {
    const resposta = await fetch('/api/pedidos/' + encodeURIComponent(id) + '/cancelar', {
      method: 'PATCH'
    })
    const retorno = await resposta.json()
    if (!resposta.ok) {
      mostrarMensagem(retorno.erros.join(' '), true)
      return
    }
    document.querySelector('#status').textContent = 'Cancelado'
    editar.hidden = true
    cancelar.hidden = true
    mostrarMensagem(retorno.mensagem)
  } catch {
    mostrarMensagem('Não foi possível cancelar o pedido. Tente novamente.', true)
  } finally {
    cancelar.disabled = false
  }
})

carregarPedido()
