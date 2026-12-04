const mensagem = document.querySelector('#mensagem')
const conteudo = document.querySelector('#conteudo')
const formulario = document.querySelector('#formulario-avaliacao')
const botao = document.querySelector('#salvar-avaliacao')
const executar = document.querySelector('#executar-contrato')
const id = window.location.pathname.split('/').pop()
const destino = '/api/avaliacoes/pedidos/' + encodeURIComponent(id)
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

function mostrarMensagem(texto, erro = false) {
  mensagem.textContent = texto
  mensagem.className = erro ? 'mensagem erro' : 'mensagem sucesso'
  mensagem.setAttribute('role', erro ? 'alert' : 'status')
  mensagem.hidden = false
}

function apresentarPedido(pedido) {
  const automovel = pedido.automovel
  document.querySelector('#automovel').textContent = automovel
    ? automovel.marca + ' ' + automovel.modelo + ' — ' + automovel.placa
    : 'Automóvel não encontrado'
  const inicio = pedido.inicio.slice(0, 10).split('-').reverse().join('/')
  const fim = pedido.fim.slice(0, 10).split('-').reverse().join('/')
  document.querySelector('#periodo').textContent = inicio + ' a ' + fim
  document.querySelector('#criado-em').textContent = new Date(pedido.criadoEm).toLocaleString(
    'pt-BR'
  )
  document.querySelector('#status').textContent = pedido.status

  for (const campo of ['nome', 'cpf', 'rg', 'endereco', 'profissao']) {
    document.querySelector('#cliente-' + campo).textContent =
      pedido.cliente?.[campo] || 'Não informado'
  }
  const vinculos = document.querySelector('#vinculos')
  vinculos.replaceChildren()
  const empregadores = pedido.cliente?.vinculosEmpregaticios || []
  if (empregadores.length === 0) {
    vinculos.textContent = 'Nenhum vínculo empregatício informado.'
  }
  for (const vinculo of empregadores) {
    const item = document.createElement('p')
    item.textContent = vinculo.empregador + ' — ' + moeda.format(vinculo.rendimento)
    vinculos.append(item)
  }

  formulario.hidden = pedido.status !== 'Pendente'
  botao.disabled = pedido.status !== 'Pendente'
  document.querySelector('#avaliacao-registrada').hidden = !pedido.avaliacao
  if (pedido.avaliacao) {
    document.querySelector('#avaliacao-agente').textContent =
      pedido.agente?.nome || 'Agente não encontrado'
    document.querySelector('#avaliacao-data').textContent = new Date(
      pedido.avaliacao.data
    ).toLocaleString('pt-BR')
    document.querySelector('#avaliacao-parecer').textContent = pedido.avaliacao.parecer
    document.querySelector('#avaliacao-justificativa').textContent = pedido.avaliacao.justificativa
  }
  executar.hidden = pedido.status !== 'Aprovado'
  executar.disabled = pedido.status !== 'Aprovado'
  conteudo.hidden = false
}

async function carregarPedido() {
  try {
    const resposta = await fetch(destino)
    const pedido = await resposta.json()
    if (!resposta.ok) {
      mostrarMensagem(pedido.erros.join(' '), true)
      return
    }
    apresentarPedido(pedido)
    mensagem.hidden = true
  } catch {
    mostrarMensagem(
      'Não foi possível carregar o pedido. Atualize a página para tentar novamente.',
      true
    )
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
  const dados = { parecer: campos.parecer.value, justificativa: campos.justificativa.value }

  try {
    const resposta = await fetch(destino, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    })
    const retorno = await resposta.json()
    if (!resposta.ok) {
      mostrarMensagem(retorno.erros.join(' '), true)
      botao.disabled = false
      return
    }
    apresentarPedido(retorno.pedido)
    mostrarMensagem(retorno.mensagem)
  } catch {
    mostrarMensagem('Não foi possível registrar a avaliação. Tente novamente.', true)
    botao.disabled = false
  }
})

carregarPedido()

executar.addEventListener('click', async () => {
  if (executar.disabled) {
    return
  }
  if (!window.confirm('Confirmar o início da execução deste contrato de aluguel?')) {
    return
  }
  executar.disabled = true
  try {
    const resposta = await fetch(destino + '/executar', { method: 'PATCH' })
    const retorno = await resposta.json()
    if (!resposta.ok) {
      mostrarMensagem(retorno.erros.join(' '), true)
      executar.disabled = false
      return
    }
    apresentarPedido(retorno.pedido)
    mostrarMensagem(retorno.mensagem)
  } catch {
    mostrarMensagem('Não foi possível confirmar a execução. Tente novamente.', true)
    executar.disabled = false
  }
})
