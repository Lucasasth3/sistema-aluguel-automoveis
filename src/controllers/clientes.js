import { fileURLToPath } from 'node:url'
import { isObjectIdOrHexString } from 'mongoose'
import Cliente from '../models/cliente.js'
import Automovel from '../models/automovel.js'
import Pedido from '../models/pedido.js'

const formulario = fileURLToPath(new URL('../views/clientes/novo.html', import.meta.url))

function prepararVinculos(vinculos = []) {
  if (!Array.isArray(vinculos)) {
    return null
  }

  const preenchidos = []

  for (const vinculo of vinculos) {
    if (!vinculo || typeof vinculo !== 'object' || Array.isArray(vinculo)) {
      return null
    }

    const { empregador, rendimento } = vinculo
    const temEmpregador = String(empregador ?? '').trim() !== ''
    const temRendimento = String(rendimento ?? '').trim() !== ''

    if (temEmpregador || temRendimento) {
      preenchidos.push({ empregador, rendimento })
    }
  }

  return preenchidos
}

export function mostrarFormulario(_req, res) {
  res.sendFile(formulario)
}

function obterDados(corpo = {}) {
  const vinculos = prepararVinculos(corpo.vinculosEmpregaticios)
  if (vinculos === null) {
    return null
  }

  return {
    nome: corpo.nome,
    cpf: corpo.cpf,
    rg: corpo.rg,
    endereco: corpo.endereco,
    profissao: corpo.profissao,
    vinculosEmpregaticios: vinculos
  }
}

function responderErroAoSalvar(erro, res) {
  if (erro.code === 11000) {
    return res.status(409).json({
      erros: ['Sua conta já possui um cadastro de cliente. Consulte ou edite seus dados.']
    })
  }

  if (erro.name === 'ValidationError') {
    const mensagens = []

    for (const erroCampo of Object.values(erro.errors)) {
      const mensagem =
        erroCampo.name === 'CastError'
          ? 'Confira o formato dos dados informados.'
          : erroCampo.message

      if (!mensagens.includes(mensagem)) {
        mensagens.push(mensagem)
      }
    }

    return res.status(400).json({ erros: mensagens })
  }

  res.status(500).json({ erros: ['Não foi possível salvar o cliente. Tente novamente.'] })
}

export async function cadastrarCliente(req, res) {
  const dados = obterDados(req.body || {})

  if (!dados) {
    return res.status(400).json({ erros: ['Confira os vínculos empregatícios informados.'] })
  }

  try {
    if (req.session.usuario.perfil === 'cliente') {
      dados.usuario = req.session.usuario.id
    }
    await Cliente.init()
    await Cliente.create(dados)
    res.status(201).json({ mensagem: 'Cliente cadastrado com sucesso.' })
  } catch (erro) {
    responderErroAoSalvar(erro, res)
  }
}

export async function atualizarCliente(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de cliente inválido.'] })
  }

  const dados = obterDados(req.body || {})

  if (!dados) {
    return res.status(400).json({ erros: ['Confira os vínculos empregatícios informados.'] })
  }

  try {
    const cliente = await Cliente.findOne(filtroCliente(req))

    if (!cliente) {
      return res.status(404).json({ erros: ['Cliente não encontrado.'] })
    }

    cliente.set(dados)
    await cliente.save()
    res.json({ mensagem: 'Cliente atualizado com sucesso.' })
  } catch (erro) {
    responderErroAoSalvar(erro, res)
  }
}

export function mostrarLista(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/clientes/lista.html', import.meta.url)))
}

export function mostrarDetalhes(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/clientes/detalhes.html', import.meta.url)))
}

export async function listarClientes(req, res) {
  try {
    const clientes = await Cliente.find(filtroCliente(req))
      .select('nome cpf profissao')
      .sort({ nome: 1 })
      .lean()
    res.json(clientes)
  } catch {
    res.status(500).json({ erros: ['Não foi possível consultar os clientes. Tente novamente.'] })
  }
}

export async function consultarCliente(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de cliente inválido.'] })
  }

  try {
    const cliente = await Cliente.findOne(filtroCliente(req)).select('-__v').lean()

    if (!cliente) {
      return res.status(404).json({ erros: ['Cliente não encontrado.'] })
    }

    res.json(cliente)
  } catch {
    res.status(500).json({ erros: ['Não foi possível consultar o cliente. Tente novamente.'] })
  }
}

export async function excluirCliente(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de cliente inválido.'] })
  }

  try {
    const cliente = await Cliente.findOne(filtroCliente(req))

    if (!cliente) {
      return res.status(404).json({ erros: ['Cliente não encontrado.'] })
    }

    if (await Automovel.exists({ proprietarioModelo: 'Cliente', proprietario: cliente._id })) {
      return res.status(409).json({
        erros: [
          'Este cliente possui automóveis. Altere o proprietário ou exclua os veículos antes de excluir o cliente.'
        ]
      })
    }
    if (await Pedido.exists({ cliente: cliente._id })) {
      return res
        .status(409)
        .json({ erros: ['Este cliente possui pedidos de aluguel e não pode ser excluído.'] })
    }
    await cliente.deleteOne()
    res.json({ mensagem: 'Cliente excluído com sucesso.' })
  } catch {
    res.status(500).json({ erros: ['Não foi possível excluir o cliente. Tente novamente.'] })
  }
}

function filtroCliente(req) {
  const filtro = {}
  if (req.params.id) {
    filtro._id = req.params.id
  }
  if (req.session.usuario.perfil === 'cliente') {
    filtro.usuario = req.session.usuario.id
  }
  return filtro
}
