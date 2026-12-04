const mensagem = document.querySelector('#mensagem')
const tabela = document.querySelector('#tabela-container')
const corpoTabela = document.querySelector('#automoveis')

async function carregarAutomoveis() {
  try {
    const [resposta, sessao] = await Promise.all([fetch('/api/automoveis'), fetch('/api/sessao')])
    const automoveis = await resposta.json()
    const acesso = await sessao.json()
    if (!resposta.ok || !sessao.ok) {
      mensagem.textContent = automoveis.erros
        ? automoveis.erros.join(' ')
        : 'Não foi possível consultar sua sessão.'
      mensagem.setAttribute('role', 'alert')
      return
    }
    document.querySelector('#cadastrar-automovel').hidden = acesso.usuario?.perfil !== 'agente'

    if (automoveis.length === 0) {
      mensagem.textContent = 'Nenhum automóvel cadastrado.'
      return
    }

    for (const automovel of automoveis) {
      const linha = document.createElement('tr')
      for (const valor of [
        automovel.marca + ' ' + automovel.modelo,
        automovel.ano,
        automovel.placa,
        automovel.proprietario?.nome || 'Proprietário não encontrado'
      ]) {
        const celula = document.createElement('td')
        celula.textContent = valor
        linha.append(celula)
      }
      const acao = document.createElement('td')
      const link = document.createElement('a')
      link.textContent = 'Ver dados'
      link.href = '/automoveis/' + encodeURIComponent(automovel._id)
      link.setAttribute('aria-label', 'Ver dados do automóvel ' + automovel.placa)
      acao.append(link)
      linha.append(acao)
      corpoTabela.append(linha)
    }
    mensagem.hidden = true
    tabela.hidden = false
  } catch {
    mensagem.textContent =
      'Não foi possível carregar os automóveis. Atualize a página para tentar novamente.'
    mensagem.className = 'mensagem erro'
    mensagem.setAttribute('role', 'alert')
  }
}

carregarAutomoveis()
