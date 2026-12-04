const mensagem = document.querySelector('#mensagem')
const detalhes = document.querySelector('#detalhes')
const vinculos = document.querySelector('#vinculos')
const id = window.location.pathname.split('/').pop()
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

async function carregarCliente() {
  try {
    const resposta = await fetch('/api/clientes/' + encodeURIComponent(id))
    const cliente = await resposta.json()

    if (!resposta.ok) {
      mensagem.textContent = cliente.erros.join(' ')
      mensagem.className = 'mensagem erro'
      mensagem.setAttribute('role', 'alert')
      return
    }

    for (const campo of ['nome', 'cpf', 'rg', 'endereco', 'profissao']) {
      document.getElementById(campo).textContent = cliente[campo]
    }

    if (cliente.vinculosEmpregaticios.length === 0) {
      vinculos.textContent = 'Nenhum vínculo empregatício informado.'
    }

    for (const vinculo of cliente.vinculosEmpregaticios) {
      const item = document.createElement('p')
      item.textContent = vinculo.empregador + ' — ' + moeda.format(vinculo.rendimento)
      vinculos.append(item)
    }

    document.querySelector('#editar-cliente').href =
      '/clientes/' + encodeURIComponent(id) + '/editar'
    mensagem.hidden = true
    detalhes.hidden = false
  } catch {
    mensagem.textContent =
      'Não foi possível carregar os dados. Atualize a página para tentar novamente.'
    mensagem.className = 'mensagem erro'
    mensagem.setAttribute('role', 'alert')
  }
}

carregarCliente()

const botaoExcluir = document.querySelector('#excluir-cliente')

botaoExcluir.addEventListener('click', async () => {
  if (botaoExcluir.disabled) {
    return
  }

  const nome = document.getElementById('nome').textContent
  const confirmou = window.confirm(
    'Excluir o cliente ' + nome + '? Esta ação não pode ser desfeita.'
  )
  if (!confirmou) {
    return
  }

  botaoExcluir.disabled = true
  mensagem.hidden = true

  try {
    const resposta = await fetch('/api/clientes/' + encodeURIComponent(id), { method: 'DELETE' })
    const retorno = await resposta.json()

    if (!resposta.ok) {
      mensagem.textContent = retorno.erros.join(' ')
      mensagem.className = 'mensagem erro'
      mensagem.setAttribute('role', 'alert')
      mensagem.hidden = false
      return
    }

    window.location.assign('/clientes')
  } catch {
    mensagem.textContent = 'Não foi possível excluir o cliente. Tente novamente.'
    mensagem.className = 'mensagem erro'
    mensagem.setAttribute('role', 'alert')
    mensagem.hidden = false
  } finally {
    botaoExcluir.disabled = false
  }
})
