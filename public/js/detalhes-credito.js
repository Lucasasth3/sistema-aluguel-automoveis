const mensagem = document.querySelector('#mensagem')
const detalhes = document.querySelector('#detalhes')
const excluir = document.querySelector('#excluir-credito')
const id = window.location.pathname.split('/').pop()
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

function mostrarErro(texto) {
  mensagem.textContent = texto
  mensagem.className = 'mensagem erro'
  mensagem.setAttribute('role', 'alert')
  mensagem.hidden = false
}

async function carregarCredito() {
  try {
    const resposta = await fetch('/api/creditos/' + encodeURIComponent(id))
    const credito = await resposta.json()
    if (!resposta.ok) {
      mostrarErro(credito.erros.join(' '))
      return
    }
    const pedido = credito.pedido
    const veiculo = pedido?.automovel
    document.querySelector('#banco').textContent = credito.banco?.nome || 'Banco não encontrado'
    document.querySelector('#cliente').textContent =
      pedido?.cliente?.nome || 'Cliente não encontrado'
    document.querySelector('#automovel').textContent = veiculo
      ? veiculo.marca + ' ' + veiculo.modelo + ' — ' + veiculo.placa
      : 'Automóvel não encontrado'
    document.querySelector('#periodo').textContent = pedido
      ? pedido.inicio.slice(0, 10).split('-').reverse().join('/') +
        ' a ' +
        pedido.fim.slice(0, 10).split('-').reverse().join('/')
      : 'Pedido não encontrado'
    document.querySelector('#status-pedido').textContent = pedido?.status || 'Pedido não encontrado'
    document.querySelector('#valor').textContent = moeda.format(credito.valorFinanciado)
    document.querySelector('#prazo').textContent = credito.prazoMeses + ' meses'
    document.querySelector('#situacao').textContent = credito.situacao
    document.querySelector('#editar-credito').href =
      '/creditos/' + encodeURIComponent(id) + '/editar'
    detalhes.hidden = false
    mensagem.hidden = true
  } catch {
    mostrarErro('Não foi possível carregar o contrato. Atualize a página para tentar novamente.')
  }
}

excluir.addEventListener('click', async () => {
  if (excluir.disabled) {
    return
  }
  if (!window.confirm('Excluir este contrato de crédito? O pedido de aluguel será mantido.')) {
    return
  }
  excluir.disabled = true
  try {
    const resposta = await fetch('/api/creditos/' + encodeURIComponent(id), { method: 'DELETE' })
    const retorno = await resposta.json()
    if (!resposta.ok) {
      mostrarErro(retorno.erros.join(' '))
      return
    }
    window.location.assign('/creditos')
  } catch {
    mostrarErro('Não foi possível excluir o contrato. Tente novamente.')
  } finally {
    excluir.disabled = false
  }
})

carregarCredito()
