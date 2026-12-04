import { fileURLToPath } from 'node:url'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import Usuario from '../models/usuario.js'

const derivarSenha = promisify(scrypt)

async function gerarHash(senha, salt = randomBytes(16).toString('hex')) {
  const hash = await derivarSenha(senha, salt, 64, { N: 32768, maxmem: 64 * 1024 * 1024 })
  return salt + ':' + hash.toString('hex')
}

export function mostrarEntrada(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/entrar.html', import.meta.url)))
}

export function mostrarCadastro(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/cadastro.html', import.meta.url)))
}

export async function cadastrarUsuario(req, res) {
  const { nome, email, senha, perfil } = req.body || {}

  if (
    typeof nome !== 'string' ||
    !nome.trim() ||
    nome.trim().length > 120 ||
    typeof email !== 'string' ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof senha !== 'string' ||
    senha.length < 8 ||
    senha.length > 128 ||
    !['cliente', 'agente'].includes(perfil)
  ) {
    return res
      .status(400)
      .json({ erros: ['Informe nome, e-mail válido, perfil e senha de 8 a 128 caracteres.'] })
  }

  try {
    await Usuario.init()
    await Usuario.create({ nome, email, perfil, senhaHash: await gerarHash(senha) })
    res.status(201).json({ mensagem: 'Conta criada. Entre com seu e-mail e senha.' })
  } catch (erro) {
    if (erro.code === 11000) {
      return res.status(409).json({ erros: ['Este e-mail já está cadastrado.'] })
    }
    res.status(500).json({ erros: ['Não foi possível criar a conta. Tente novamente.'] })
  }
}

export async function entrar(req, res, next) {
  const { email, senha } = req.body || {}
  if (typeof email !== 'string' || typeof senha !== 'string' || !senha || senha.length > 128) {
    return res.status(400).json({ erros: ['Informe seu e-mail e sua senha.'] })
  }

  try {
    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() }).select(
      '+senhaHash'
    )

    if (!usuario) {
      return res.status(401).json({ erros: ['E-mail ou senha incorretos.'] })
    }

    const [salt, hash] = usuario.senhaHash.split(':')
    const hashInformado = (await gerarHash(senha, salt)).split(':')[1]

    if (!timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(hashInformado, 'hex'))) {
      return res.status(401).json({ erros: ['E-mail ou senha incorretos.'] })
    }

    req.session.regenerate(erro => {
      if (erro) {
        return next(erro)
      }
      req.session.usuario = { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil }
      req.session.save(erro => {
        if (erro) {
          return next(erro)
        }
        res.json({ mensagem: 'Acesso autorizado.' })
      })
    })
  } catch (erro) {
    next(erro)
  }
}

export function consultarSessao(req, res) {
  res.set('Cache-Control', 'no-store')
  res.json({ usuario: req.session.usuario || null })
}

export function sair(req, res, next) {
  req.session.destroy(erro => {
    if (erro) {
      return next(erro)
    }
    res.clearCookie('aluguel.sid', { path: '/' })
    res.json({ mensagem: 'Você saiu da conta.' })
  })
}
