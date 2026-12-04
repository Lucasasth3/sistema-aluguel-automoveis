const formulario = document.querySelector('#formulario-pedido')
const mensagem = document.querySelector('#mensagem')
const botao = document.querySelector('#salvar-pedido')
const partes = window.location.pathname.split('/')
const editando = partes[partes.length - 1] === 'editar'
const id = editando ? partes[partes.length - 2] : null
const destino = editando ? '/api/pedidos/' + encodeURIComponent(id) : '/api/pedidos'

function mostrarErro(texto) {
  mensagem.textContent = texto
  mensagem.className = 'mensagem erro'
  mensagem.setAttribute('role', 'alert')
  mensagem.hidden = false
}

async function carregarFormulario() {
  try {
    const respostaCliente = await fetch('/api/clientes')
    const clientes = await respostaCliente.json()
    if (!respostaCliente.ok) {
      mostrarErro(clientes.erros.join(' '))
      return
    }
    if (clientes.length === 0) {
      mostrarErro('Complete seus dados pessoais antes de solicitar o aluguel.')
      document.querySelector('#completar-cadastro').hidden = false
      return
    }
    const resposta = await fetch('/api/automoveis')
    const automoveis = await resposta.json()
    if (!resposta.ok) {
      mostrarErro(automoveis.erros.join(' '))
      return
    }
    if (automoveis.length === 0) {
      mostrarErro('Não há automóveis cadastrados para solicitar o aluguel.')
      return
    }
    for (const automovel of automoveis) {
      const opcao = document.createElement('option')
      opcao.value = automovel._id
      opcao.textContent = automovel.marca + ' ' + automovel.modelo + ' — ' + automovel.placa
      formulario.elements.automovel.append(opcao)
    }
    if (editando) {
      document.title = 'Editar pedido | Aluguel de automóveis'
      document.querySelector('h1').textContent = 'Editar pedido'
      botao.textContent = 'Salvar alterações'
      document.querySelector('#cancelar').href = '/pedidos/' + encodeURIComponent(id)
      const resposta = await fetch(destino)
      const pedido = await resposta.json()
      if (!resposta.ok) {
        mostrarErro(pedido.erros.join(' '))
        return
      }
      if (pedido.status !== 'Pendente') {
        mostrarErro('Somente pedidos pendentes podem ser editados.')
        return
      }
      formulario.elements.automovel.value = pedido.automovel?._id || ''
      formulario.elements.inicio.value = pedido.inicio.slice(0, 10)
      formulario.elements.fim.value = pedido.fim.slice(0, 10)
      formulario.elements.fim.min = formulario.elements.inicio.value
    }
    formulario.hidden = false
    botao.disabled = false
    mensagem.hidden = true
  } catch {
    mostrarErro('Não foi possível carregar o formulário. Atualize a página para tentar novamente.')
  }
}

formulario.elements.inicio.addEventListener('change', () => {
  formulario.elements.fim.min = formulario.elements.inicio.value
})

formulario.addEventListener('submit', async evento => {
  evento.preventDefault()
  if (botao.disabled) {
    return
  }
  botao.disabled = true
  mensagem.hidden = true
  const campos = formulario.elements
  const dados = {
    automovel: campos.automovel.value,
    inicio: campos.inicio.value,
    fim: campos.fim.value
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
    window.location.assign('/pedidos/' + encodeURIComponent(retorno.pedido._id))
  } catch {
    mostrarErro('Não foi possível salvar o pedido. Tente novamente.')
  } finally {
    botao.disabled = false
  }
})

carregarFormulario()
