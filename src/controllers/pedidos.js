import { fileURLToPath } from 'node:url'
import { isObjectIdOrHexString } from 'mongoose'
import Pedido from '../models/pedido.js'
import Cliente from '../models/cliente.js'
import Automovel from '../models/automovel.js'
import ContratoCredito from '../models/contrato-credito.js'

function lerData(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return null
  }
  const data = new Date(valor + 'T00:00:00.000Z')
  if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== valor) {
    return null
  }
  return data
}

async function obterDados(corpo = {}) {
  const inicio = lerData(corpo.inicio)
  const fim = lerData(corpo.fim)
  if (!inicio || !fim || fim < inicio || !isObjectIdOrHexString(corpo.automovel)) {
    return null
  }
  if (!(await Automovel.exists({ _id: corpo.automovel }))) {
    return null
  }
  return { automovel: corpo.automovel, inicio, fim }
}

async function clienteDaConta(req) {
  return Cliente.findOne({ usuario: req.session.usuario.id }).select('_id').lean()
}

function periodoInvalido(res) {
  return res.status(400).json({
    erros: [
      'Selecione um automóvel cadastrado e informe um período válido, com fim igual ou posterior ao início.'
    ]
  })
}

export function mostrarLista(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/pedidos/lista.html', import.meta.url)))
}

export function mostrarFormulario(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/pedidos/formulario.html', import.meta.url)))
}

export function mostrarDetalhes(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/pedidos/detalhes.html', import.meta.url)))
}

export async function listarPedidos(req, res) {
  try {
    const cliente = await clienteDaConta(req)
    if (!cliente) {
      return res.json([])
    }
    const pedidos = await Pedido.find({ cliente: cliente._id })
      .select('-__v')
      .populate('automovel', 'marca modelo placa')
      .sort({ criadoEm: -1, _id: -1 })
      .lean()
    res.json(pedidos)
  } catch {
    res.status(500).json({ erros: ['Não foi possível consultar os pedidos. Tente novamente.'] })
  }
}

export async function consultarPedido(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de pedido inválido.'] })
  }
  try {
    const cliente = await clienteDaConta(req)
    if (!cliente) {
      return res.status(404).json({ erros: ['Pedido não encontrado.'] })
    }
    const pedido = await Pedido.findOne({ _id: req.params.id, cliente: cliente._id })
      .select('-__v')
      .populate('cliente', 'nome')
      .populate('automovel', 'marca modelo ano placa matricula')
      .populate('agente', 'nome tipo')
      .lean()
    if (!pedido) {
      return res.status(404).json({ erros: ['Pedido não encontrado.'] })
    }
    pedido.credito = await ContratoCredito.findOne({ pedido: pedido._id })
      .select('-__v')
      .populate('banco', 'nome tipo')
      .lean()
    res.json(pedido)
  } catch {
    res.status(500).json({ erros: ['Não foi possível consultar o pedido. Tente novamente.'] })
  }
}

export async function criarPedido(req, res) {
  try {
    const cliente = await clienteDaConta(req)
    if (!cliente) {
      return res
        .status(409)
        .json({ erros: ['Complete seu cadastro em Meus dados antes de solicitar um aluguel.'] })
    }
    const dados = await obterDados(req.body || {})
    if (!dados) {
      return periodoInvalido(res)
    }
    const pedido = await Pedido.create({ ...dados, cliente: cliente._id })
    res.status(201).json({ mensagem: 'Pedido de aluguel criado.', pedido })
  } catch {
    res.status(500).json({ erros: ['Não foi possível criar o pedido. Tente novamente.'] })
  }
}

export async function editarPedido(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de pedido inválido.'] })
  }
  try {
    const cliente = await clienteDaConta(req)
    if (!cliente) {
      return res.status(404).json({ erros: ['Pedido não encontrado.'] })
    }
    const filtro = { _id: req.params.id, cliente: cliente._id }
    const existente = await Pedido.findOne(filtro).select('status').lean()
    if (!existente) {
      return res.status(404).json({ erros: ['Pedido não encontrado.'] })
    }
    if (existente.status !== 'Pendente') {
      return res.status(409).json({ erros: ['Somente pedidos pendentes podem ser editados.'] })
    }
    const dados = await obterDados(req.body || {})
    if (!dados) {
      return periodoInvalido(res)
    }
    const pedido = await Pedido.findOneAndUpdate(
      { ...filtro, status: 'Pendente' },
      { $set: dados },
      { returnDocument: 'after', runValidators: true }
    )
    if (!pedido) {
      return res.status(409).json({ erros: ['O status do pedido mudou. Atualize a página.'] })
    }
    res.json({ mensagem: 'Pedido atualizado.', pedido })
  } catch {
    res.status(500).json({ erros: ['Não foi possível atualizar o pedido. Tente novamente.'] })
  }
}

export async function cancelarPedido(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de pedido inválido.'] })
  }
  try {
    const cliente = await clienteDaConta(req)
    if (!cliente) {
      return res.status(404).json({ erros: ['Pedido não encontrado.'] })
    }
    const filtro = { _id: req.params.id, cliente: cliente._id }
    const existente = await Pedido.findOne(filtro).select('status').lean()
    if (!existente) {
      return res.status(404).json({ erros: ['Pedido não encontrado.'] })
    }
    if (existente.status === 'Cancelado') {
      return res.status(409).json({ erros: ['Este pedido já está cancelado.'] })
    }
    const resultado = await Pedido.updateOne(
      { ...filtro, status: { $ne: 'Cancelado' } },
      { $set: { status: 'Cancelado' } }
    )
    if (!resultado.modifiedCount) {
      return res.status(409).json({ erros: ['Este pedido já está cancelado.'] })
    }
    res.json({ mensagem: 'Pedido cancelado.' })
  } catch {
    res.status(500).json({ erros: ['Não foi possível cancelar o pedido. Tente novamente.'] })
  }
}
