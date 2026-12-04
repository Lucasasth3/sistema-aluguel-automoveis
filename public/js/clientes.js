const formulario = document.querySelector('#cadastro-cliente')
const mensagem = document.querySelector('#mensagem')
const botao = formulario.querySelector('button[type="submit"]')
const partes = window.location.pathname.split('/')
const editando = partes[partes.length - 1] === 'editar'
const id = editando ? partes[partes.length - 2] : null
const destino = editando ? '/api/clientes/' + encodeURIComponent(id) : '/clientes'

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto
  mensagem.className = 'mensagem ' + tipo
  mensagem.setAttribute('role', tipo === 'erro' ? 'alert' : 'status')
  mensagem.hidden = false
}

function obterDados() {
  const campos = formulario.elements
  const dados = {
    nome: campos.nome.value,
    cpf: campos.cpf.value,
    rg: campos.rg.value,
    endereco: campos.endereco.value,
    profissao: campos.profissao.value,
    vinculosEmpregaticios: []
  }

  for (let i = 1; i <= 3; i++) {
    const empregador = campos['empregador' + i].value.trim()
    const rendimento = campos['rendimento' + i].value.trim()

    if (empregador !== '' || rendimento !== '') {
      dados.vinculosEmpregaticios.push({
        empregador,
        rendimento: rendimento === '' ? null : Number(rendimento)
      })
    }
  }

  return dados
}

formulario.addEventListener('submit', async evento => {
  evento.preventDefault()
  if (botao.disabled) {
    return
  }

  botao.disabled = true
  mensagem.hidden = true

  try {
    const resposta = await fetch(destino, {
      method: editando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(obterDados())
    })
    const retorno = await resposta.json()

    if (!resposta.ok) {
      mostrarMensagem(retorno.erros.join(' '), 'erro')
      return
    }

    if (!editando) {
      formulario.reset()
    }
    mostrarMensagem(retorno.mensagem, 'sucesso')
  } catch {
    mostrarMensagem('Não foi possível salvar os dados. Tente novamente.', 'erro')
  } finally {
    botao.disabled = false
  }
})

async function carregarEdicao() {
  document.title = 'Editar cliente | Aluguel de automóveis'
  document.querySelector('h1').textContent = 'Editar cliente'
  document.querySelector('.descricao').textContent =
    'Atualize os dados pessoais e os vínculos empregatícios.'
  botao.textContent = 'Salvar alterações'
  document.querySelector('#cancelar').href = '/clientes/' + encodeURIComponent(id)
  formulario.hidden = true
  botao.disabled = true
  mostrarMensagem('Carregando dados do cliente...', '')

  try {
    const resposta = await fetch(destino)
    const cliente = await resposta.json()

    if (!resposta.ok) {
      mostrarMensagem(cliente.erros.join(' '), 'erro')
      return
    }

    const campos = formulario.elements

    for (const campo of ['nome', 'cpf', 'rg', 'endereco', 'profissao']) {
      campos[campo].value = cliente[campo]
    }

    cliente.vinculosEmpregaticios.forEach((vinculo, indice) => {
      campos['empregador' + (indice + 1)].value = vinculo.empregador
      campos['rendimento' + (indice + 1)].value = vinculo.rendimento
    })

    mensagem.hidden = true
    formulario.hidden = false
    botao.disabled = false
  } catch {
    mostrarMensagem(
      'Não foi possível carregar o cliente. Atualize a página para tentar novamente.',
      'erro'
    )
  }
}

if (editando) {
  carregarEdicao()
}
