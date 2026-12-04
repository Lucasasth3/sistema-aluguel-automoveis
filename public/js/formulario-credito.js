const formulario = document.querySelector('#formulario-credito')
const mensagem = document.querySelector('#mensagem')
const botao = document.querySelector('#salvar-credito')
const partes = window.location.pathname.split('/')
const editando = partes[partes.length - 1] === 'editar'
const id = editando ? partes[partes.length - 2] : null
const destino = editando ? '/api/creditos/' + encodeURIComponent(id) : '/api/creditos'

function mostrarErro(texto) {
  mensagem.textContent = texto
  mensagem.className = 'mensagem erro'
  mensagem.setAttribute('role', 'alert')
  mensagem.hidden = false
}

function adicionarPedido(pedido) {
  const opcao = document.createElement('option')
  opcao.value = pedido._id
  const veiculo = pedido.automovel
    ? pedido.automovel.marca + ' ' + pedido.automovel.modelo + ' — ' + pedido.automovel.placa
    : 'Automóvel não encontrado'
  opcao.textContent =
    (pedido.cliente?.nome || 'Cliente não encontrado') +
    ' — ' +
    veiculo +
    ' — ' +
    pedido.inicio.slice(0, 10).split('-').reverse().join('/')
  formulario.elements.pedido.append(opcao)
}

async function carregarFormulario() {
  try {
    const resposta = await fetch(editando ? destino : '/api/creditos/pedidos')
    const dados = await resposta.json()
    if (!resposta.ok) {
      mostrarErro(dados.erros.join(' '))
      return
    }
    if (editando) {
      document.title = 'Editar contrato de crédito | Aluguel de automóveis'
      document.querySelector('h1').textContent = 'Editar contrato de crédito'
      botao.textContent = 'Salvar alterações'
      document.querySelector('#cancelar').href = '/creditos/' + encodeURIComponent(id)
      adicionarPedido(dados.pedido)
      formulario.elements.pedido.value = dados.pedido._id
      formulario.elements.pedido.disabled = true
      for (const campo of ['valorFinanciado', 'prazoMeses', 'situacao']) {
        formulario.elements[campo].value = dados[campo]
      }
    } else {
      if (dados.length === 0) {
        mostrarErro('Não há pedidos aprovados ou em execução sem contrato de crédito.')
        return
      }
      for (const pedido of dados) {
        adicionarPedido(pedido)
      }
    }
    formulario.hidden = false
    botao.disabled = false
    mensagem.hidden = true
  } catch {
    mostrarErro('Não foi possível carregar o formulário. Atualize a página para tentar novamente.')
  }
}

formulario.addEventListener('submit', async evento => {
  evento.preventDefault()
  if (botao.disabled) {
    return
  }
  botao.disabled = true
  mensagem.hidden = true
  const campos = formulario.elements
  const dados = {
    valorFinanciado: Number(campos.valorFinanciado.value),
    prazoMeses: Number(campos.prazoMeses.value),
    situacao: campos.situacao.value
  }
  if (!editando) {
    dados.pedido = campos.pedido.value
  }
  try {
    const resposta = await fetch(destino, {
      method: editando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    })
    const retorno = await resposta.json()
    if (!resposta.ok) {
      mostrarErro(retorno.erros.join(' '))
      return
    }
    window.location.assign('/creditos/' + encodeURIComponent(retorno.credito._id))
  } catch {
    mostrarErro('Não foi possível salvar o contrato. Tente novamente.')
  } finally {
    botao.disabled = false
  }
})

carregarFormulario()
