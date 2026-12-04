const mensagem = document.querySelector('#mensagem')
const detalhes = document.querySelector('#detalhes')
const excluir = document.querySelector('#excluir-automovel')
const id = window.location.pathname.split('/').pop()

function mostrarErro(texto) {
  mensagem.textContent = texto
  mensagem.className = 'mensagem erro'
  mensagem.setAttribute('role', 'alert')
  mensagem.hidden = false
}

async function carregarAutomovel() {
  try {
    const [resposta, sessao] = await Promise.all([
      fetch('/api/automoveis/' + encodeURIComponent(id)),
      fetch('/api/sessao')
    ])
    const automovel = await resposta.json()
    const acesso = await sessao.json()
    if (!resposta.ok || !sessao.ok) {
      mostrarErro(
        automovel.erros ? automovel.erros.join(' ') : 'Não foi possível consultar sua sessão.'
      )
      return
    }
    for (const campo of ['marca', 'modelo', 'ano', 'placa', 'matricula']) {
      document.getElementById(campo).textContent = automovel[campo]
    }
    const tipo =
      automovel.proprietarioModelo === 'Cliente'
        ? 'Cliente'
        : automovel.proprietario?.tipo === 'banco'
          ? 'Banco'
          : 'Empresa'
    document.querySelector('#proprietario').textContent = automovel.proprietario
      ? automovel.proprietario.nome + ' — ' + tipo
      : 'Proprietário não encontrado'
    document.querySelector('#editar-automovel').href =
      '/automoveis/' + encodeURIComponent(id) + '/editar'
    document.querySelector('#acoes-agente').hidden = acesso.usuario?.perfil !== 'agente'
    mensagem.hidden = true
    detalhes.hidden = false
  } catch {
    mostrarErro('Não foi possível carregar o automóvel. Atualize a página para tentar novamente.')
  }
}

excluir.addEventListener('click', async () => {
  if (excluir.disabled) {
    return
  }
  const placa = document.getElementById('placa').textContent
  if (!window.confirm('Excluir o automóvel ' + placa + '? Esta ação não pode ser desfeita.')) {
    return
  }
  excluir.disabled = true
  try {
    const resposta = await fetch('/api/automoveis/' + encodeURIComponent(id), { method: 'DELETE' })
    const retorno = await resposta.json()
    if (!resposta.ok) {
      mostrarErro(retorno.erros.join(' '))
      return
    }
    window.location.assign('/automoveis')
  } catch {
    mostrarErro('Não foi possível excluir o automóvel. Tente novamente.')
  } finally {
    excluir.disabled = false
  }
})

carregarAutomovel()
