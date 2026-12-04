const formulario = document.querySelector('#formulario-automovel')
const mensagem = document.querySelector('#mensagem')
const botao = document.querySelector('#salvar-automovel')
const partes = window.location.pathname.split('/')
const editando = partes[partes.length - 1] === 'editar'
const id = editando ? partes[partes.length - 2] : null
const destino = editando ? '/api/automoveis/' + encodeURIComponent(id) : '/api/automoveis'

function mostrarErro(texto) {
  mensagem.textContent = texto
  mensagem.className = 'mensagem erro'
  mensagem.setAttribute('role', 'alert')
  mensagem.hidden = false
}

async function carregarFormulario() {
  try {
    const resposta = await fetch('/api/automoveis/proprietarios')
    const proprietarios = await resposta.json()
    if (!resposta.ok) {
      mostrarErro(proprietarios.erros.join(' '))
      return
    }
    if (proprietarios.length === 0) {
      mostrarErro('Cadastre um cliente, uma empresa ou um banco antes de cadastrar o automóvel.')
      return
    }
    const tipos = { cliente: 'Cliente', empresa: 'Empresa', banco: 'Banco' }
    for (const proprietario of proprietarios) {
      const opcao = document.createElement('option')
      opcao.value = proprietario.modelo + ':' + proprietario._id
      opcao.textContent = proprietario.nome + ' — ' + tipos[proprietario.tipo]
      formulario.elements.proprietario.append(opcao)
    }

    if (editando) {
      document.title = 'Editar automóvel | Aluguel de automóveis'
      document.querySelector('h1').textContent = 'Editar automóvel'
      botao.textContent = 'Salvar alterações'
      document.querySelector('#cancelar').href = '/automoveis/' + encodeURIComponent(id)
      const resposta = await fetch(destino)
      const automovel = await resposta.json()
      if (!resposta.ok) {
        mostrarErro(automovel.erros.join(' '))
        return
      }
      for (const campo of ['marca', 'modelo', 'ano', 'placa', 'matricula']) {
        formulario.elements[campo].value = automovel[campo]
      }
      formulario.elements.proprietario.value = automovel.proprietario
        ? automovel.proprietarioModelo + ':' + automovel.proprietario._id
        : ''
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
  const [proprietarioModelo, proprietario] = campos.proprietario.value.split(':')
  const dados = {
    marca: campos.marca.value,
    modelo: campos.modelo.value,
    ano: Number(campos.ano.value),
    placa: campos.placa.value,
    matricula: campos.matricula.value,
    proprietarioModelo,
    proprietario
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
    window.location.assign('/automoveis/' + encodeURIComponent(retorno.automovel._id))
  } catch {
    mostrarErro('Não foi possível salvar o automóvel. Tente novamente.')
  } finally {
    botao.disabled = false
  }
})

carregarFormulario()
