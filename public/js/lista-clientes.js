const mensagem = document.querySelector('#mensagem')
const tabela = document.querySelector('#tabela-container')
const corpoTabela = document.querySelector('#clientes')

async function carregarClientes() {
  try {
    const resposta = await fetch('/api/clientes')
    const clientes = await resposta.json()

    if (!resposta.ok) {
      throw new Error(clientes.erros.join(' '))
    }

    if (clientes.length === 0) {
      mensagem.textContent = 'Nenhum cliente cadastrado.'
      return
    }

    for (const cliente of clientes) {
      const linha = document.createElement('tr')

      for (const valor of [cliente.nome, cliente.cpf, cliente.profissao]) {
        const celula = document.createElement('td')
        celula.textContent = valor
        linha.append(celula)
      }

      const acoes = document.createElement('td')
      const link = document.createElement('a')
      link.href = '/clientes/' + encodeURIComponent(cliente._id)
      link.textContent = 'Ver dados'
      link.setAttribute('aria-label', 'Ver dados de ' + cliente.nome)
      acoes.append(link)
      linha.append(acoes)
      corpoTabela.append(linha)
    }

    mensagem.hidden = true
    tabela.hidden = false
  } catch (erro) {
    mensagem.textContent =
      erro.message === 'Failed to fetch'
        ? 'Não foi possível conectar ao servidor. Atualize a página para tentar novamente.'
        : 'Não foi possível carregar os clientes. Atualize a página para tentar novamente.'
    mensagem.className = 'mensagem erro'
    mensagem.setAttribute('role', 'alert')
  }
}

carregarClientes()
