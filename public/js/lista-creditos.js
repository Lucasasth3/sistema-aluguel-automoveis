const mensagem = document.querySelector('#mensagem')
const tabela = document.querySelector('#tabela-container')
const corpoTabela = document.querySelector('#creditos')
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

async function carregarCreditos() {
  try {
    const resposta = await fetch('/api/creditos')
    const creditos = await resposta.json()
    if (!resposta.ok) {
      mensagem.textContent = creditos.erros.join(' ')
      mensagem.setAttribute('role', 'alert')
      return
    }
    if (creditos.length === 0) {
      mensagem.textContent = 'Seu banco ainda não tem contratos de crédito cadastrados.'
      return
    }
    for (const credito of creditos) {
      const linha = document.createElement('tr')
      const automovel = credito.pedido?.automovel
      const veiculo = automovel
        ? automovel.marca + ' ' + automovel.modelo + ' — ' + automovel.placa
        : 'Automóvel não encontrado'
      for (const valor of [
        credito.pedido?.cliente?.nome || 'Cliente não encontrado',
        veiculo,
        moeda.format(credito.valorFinanciado),
        credito.prazoMeses + ' meses',
        credito.situacao
      ]) {
        const celula = document.createElement('td')
        celula.textContent = valor
        linha.append(celula)
      }
      const acao = document.createElement('td')
      const link = document.createElement('a')
      link.textContent = 'Ver contrato'
      link.href = '/creditos/' + encodeURIComponent(credito._id)
      acao.append(link)
      linha.append(acao)
      corpoTabela.append(linha)
    }
    tabela.hidden = false
    mensagem.hidden = true
  } catch {
    mensagem.textContent =
      'Não foi possível consultar os contratos. Atualize a página para tentar novamente.'
    mensagem.className = 'mensagem erro'
    mensagem.setAttribute('role', 'alert')
  }
}

carregarCreditos()
