const formulario = document.querySelector('#acesso')
const mensagem = document.querySelector('#mensagem')
const botao = formulario.querySelector('button')
const cadastrando = formulario.dataset.operacao === 'cadastro'

formulario.addEventListener('submit', async evento => {
  evento.preventDefault()
  if (botao.disabled) {
    return
  }
  botao.disabled = true
  mensagem.hidden = true

  const campos = formulario.elements
  const dados = { email: campos.email.value, senha: campos.senha.value }
  if (cadastrando) {
    dados.nome = campos.nome.value
    dados.perfil = campos.perfil.value
  }

  try {
    const resposta = await fetch(cadastrando ? '/api/usuarios' : '/api/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    })
    const retorno = await resposta.json()

    if (!resposta.ok) {
      mensagem.textContent = retorno.erros.join(' ')
      mensagem.className = 'mensagem erro'
      mensagem.setAttribute('role', 'alert')
      mensagem.hidden = false
      return
    }

    window.location.assign(cadastrando ? '/entrar?conta=criada' : '/')
  } catch {
    mensagem.textContent = 'Não foi possível conectar ao servidor. Tente novamente.'
    mensagem.className = 'mensagem erro'
    mensagem.setAttribute('role', 'alert')
    mensagem.hidden = false
  } finally {
    botao.disabled = false
  }
})

if (!cadastrando && new URLSearchParams(window.location.search).get('conta') === 'criada') {
  mensagem.textContent = 'Conta criada. Entre com seu e-mail e senha.'
  mensagem.className = 'mensagem sucesso'
  mensagem.hidden = false
}
