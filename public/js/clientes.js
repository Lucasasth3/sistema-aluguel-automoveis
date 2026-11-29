const formulario = document.querySelector('#cadastro-cliente')
const mensagem = document.querySelector('#mensagem')
const botao = formulario.querySelector('button[type="submit"]')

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

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  if (botao.disabled) return

  botao.disabled = true
  mensagem.hidden = true

  try {
    const resposta = await fetch('/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(obterDados())
    })
    const retorno = await resposta.json()

    if (!resposta.ok) {
      mostrarMensagem(retorno.erros.join(' '), 'erro')
      return
    }

    formulario.reset()
    mostrarMensagem(retorno.mensagem, 'sucesso')
  } catch {
    mostrarMensagem('Não foi possível enviar o cadastro. Tente novamente.', 'erro')
  } finally {
    botao.disabled = false
  }
})
