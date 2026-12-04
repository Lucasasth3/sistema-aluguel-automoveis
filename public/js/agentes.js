const formulario = document.querySelector('#formulario-agente')
const painel = document.querySelector('#dados-agente')
const mensagem = document.querySelector('#mensagem')
const salvar = document.querySelector('#salvar-agente')
const excluir = document.querySelector('#excluir-agente')
const cancelar = document.querySelector('#cancelar-edicao')
let agenteAtual = null
let ocupado = false

function mostrarMensagem(texto, erro = false) {
  mensagem.textContent = texto
  mensagem.className = erro ? 'mensagem erro' : 'mensagem sucesso'
  mensagem.setAttribute('role', erro ? 'alert' : 'status')
  mensagem.hidden = false
}

function apresentarAgente(agente) {
  agenteAtual = agente
  painel.hidden = !agente
  formulario.hidden = Boolean(agente)
  cancelar.hidden = !agente
  salvar.textContent = agente ? 'Salvar alterações' : 'Cadastrar agente'

  for (const campo of ['nome', 'cnpj', 'endereco', 'tipo']) {
    formulario.elements[campo].value = agente ? agente[campo] : campo === 'tipo' ? 'empresa' : ''
    if (agente) {
      document.querySelector('#dado-' + campo).textContent =
        campo === 'tipo' ? (agente.tipo === 'banco' ? 'Banco' : 'Empresa') : agente[campo]
    }
  }
}

async function carregarAgente() {
  try {
    const resposta = await fetch('/api/agentes/meu')
    const dados = await resposta.json()
    if (!resposta.ok) {
      mostrarMensagem(dados.erros.join(' '), true)
      return
    }
    apresentarAgente(dados)
    mensagem.hidden = true
  } catch {
    mostrarMensagem(
      'Não foi possível carregar o cadastro. Atualize a página para tentar novamente.',
      true
    )
  }
}

formulario.addEventListener('submit', async evento => {
  evento.preventDefault()
  if (ocupado) {
    return
  }
  ocupado = true
  salvar.disabled = true
  cancelar.disabled = true
  mensagem.hidden = true
  const campos = formulario.elements
  const dados = {
    nome: campos.nome.value,
    cnpj: campos.cnpj.value,
    endereco: campos.endereco.value,
    tipo: campos.tipo.value
  }

  try {
    const resposta = await fetch(agenteAtual ? '/api/agentes/meu' : '/api/agentes', {
      method: agenteAtual ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    })
    const retorno = await resposta.json()
    if (!resposta.ok) {
      mostrarMensagem(retorno.erros.join(' '), true)
      return
    }
    apresentarAgente(retorno.agente)
    mostrarMensagem(retorno.mensagem)
  } catch {
    mostrarMensagem('Não foi possível salvar o cadastro. Tente novamente.', true)
  } finally {
    ocupado = false
    salvar.disabled = false
    cancelar.disabled = false
  }
})

document.querySelector('#editar-agente').addEventListener('click', () => {
  if (ocupado) {
    return
  }
  painel.hidden = true
  formulario.hidden = false
  mensagem.hidden = true
  formulario.elements.nome.focus()
})

cancelar.addEventListener('click', () => {
  if (ocupado) {
    return
  }
  apresentarAgente(agenteAtual)
  mensagem.hidden = true
})

excluir.addEventListener('click', async () => {
  if (ocupado || !agenteAtual) {
    return
  }
  if (
    !window.confirm(
      'Excluir o cadastro de ' + agenteAtual.nome + '? Sua conta de acesso será mantida.'
    )
  ) {
    return
  }
  ocupado = true
  excluir.disabled = true

  try {
    const resposta = await fetch('/api/agentes/meu', { method: 'DELETE' })
    const retorno = await resposta.json()
    if (!resposta.ok) {
      mostrarMensagem(retorno.erros.join(' '), true)
      return
    }
    apresentarAgente(null)
    mostrarMensagem(retorno.mensagem)
  } catch {
    mostrarMensagem('Não foi possível excluir o cadastro. Tente novamente.', true)
  } finally {
    ocupado = false
    excluir.disabled = false
  }
})

carregarAgente()
