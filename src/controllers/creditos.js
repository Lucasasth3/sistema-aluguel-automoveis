import { fileURLToPath } from 'node:url'
import { isObjectIdOrHexString } from 'mongoose'
import ContratoCredito from '../models/contrato-credito.js'
import Pedido from '../models/pedido.js'

function obterDados(corpo = {}) {
  const { valorFinanciado, prazoMeses, situacao } = corpo
  if (
    !Number.isFinite(valorFinanciado) ||
    valorFinanciado <= 0 ||
    !Number.isInteger(prazoMeses) ||
    prazoMeses < 1 ||
    !['Ativo', 'Quitado', 'Cancelado'].includes(situacao)
  ) {
    return null
  }
  return { valorFinanciado, prazoMeses, situacao }
}

function comReferencias(consulta) {
  return consulta
    .select('-__v')
    .populate('banco', 'nome tipo')
    .populate({
      path: 'pedido',
      select: 'cliente automovel inicio fim status',
      populate: [
        { path: 'cliente', select: 'nome' },
        { path: 'automovel', select: 'marca modelo placa' }
      ]
    })
}

function responderErro(erro, res) {
  if (erro.code === 11000) {
    return res.status(409).json({ erros: ['Este pedido já possui contrato de crédito.'] })
  }
  if (erro.name === 'ValidationError') {
    return res
      .status(400)
      .json({ erros: ['Confira o valor financiado, o prazo em meses e a situação do crédito.'] })
  }
  res
    .status(500)
    .json({ erros: ['Não foi possível salvar o contrato de crédito. Tente novamente.'] })
}

export function mostrarLista(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/creditos/lista.html', import.meta.url)))
}

export function mostrarFormulario(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/creditos/formulario.html', import.meta.url)))
}

export function mostrarDetalhes(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/creditos/detalhes.html', import.meta.url)))
}

export async function listarCreditos(req, res) {
  try {
    const creditos = await comReferencias(
      ContratoCredito.find({ banco: req.banco._id }).sort({ _id: -1 })
    ).lean()
    res.json(creditos)
  } catch {
    res.status(500).json({ erros: ['Não foi possível consultar os contratos. Tente novamente.'] })
  }
}

export async function listarPedidos(_req, res) {
  try {
    const financiados = await ContratoCredito.distinct('pedido')
    const pedidos = await Pedido.find({
      _id: { $nin: financiados },
      status: { $in: ['Aprovado', 'Contrato em execução'] }
    })
      .select('cliente automovel inicio fim status')
      .populate('cliente', 'nome')
      .populate('automovel', 'marca modelo placa')
      .sort({ criadoEm: -1 })
      .lean()
    res.json(pedidos)
  } catch {
    res.status(500).json({
      erros: ['Não foi possível carregar os pedidos para financiamento. Tente novamente.']
    })
  }
}

export async function consultarCredito(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de contrato inválido.'] })
  }
  try {
    const credito = await comReferencias(
      ContratoCredito.findOne({ _id: req.params.id, banco: req.banco._id })
    ).lean()
    if (!credito) {
      return res.status(404).json({ erros: ['Contrato de crédito não encontrado.'] })
    }
    res.json(credito)
  } catch {
    res.status(500).json({ erros: ['Não foi possível consultar o contrato. Tente novamente.'] })
  }
}

export async function criarCredito(req, res) {
  const corpo = req.body || {}
  const dados = obterDados(corpo)
  if (!dados || !isObjectIdOrHexString(corpo.pedido)) {
    return res.status(400).json({
      erros: ['Informe um pedido válido, valor positivo, prazo em meses e situação do crédito.']
    })
  }
  try {
    const pedido = await Pedido.findById(corpo.pedido).select('status').lean()
    if (!pedido) {
      return res.status(404).json({ erros: ['Pedido não encontrado.'] })
    }
    if (!['Aprovado', 'Contrato em execução'].includes(pedido.status)) {
      return res
        .status(409)
        .json({ erros: ['Somente pedidos aprovados ou em execução podem receber crédito.'] })
    }
    await ContratoCredito.init()
    const novo = await ContratoCredito.create({
      ...dados,
      pedido: pedido._id,
      banco: req.banco._id
    })
    const credito = await comReferencias(ContratoCredito.findById(novo._id)).lean()
    res.status(201).json({ mensagem: 'Contrato de crédito cadastrado.', credito })
  } catch (erro) {
    responderErro(erro, res)
  }
}

export async function editarCredito(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de contrato inválido.'] })
  }
  try {
    const existente = await ContratoCredito.findOne({ _id: req.params.id, banco: req.banco._id })
    if (!existente) {
      return res.status(404).json({ erros: ['Contrato de crédito não encontrado.'] })
    }
    const dados = obterDados(req.body || {})
    if (!dados) {
      return res
        .status(400)
        .json({ erros: ['Informe valor positivo, prazo inteiro em meses e situação válida.'] })
    }
    existente.set(dados)
    await existente.save()
    const credito = await comReferencias(ContratoCredito.findById(existente._id)).lean()
    res.json({ mensagem: 'Contrato de crédito atualizado.', credito })
  } catch (erro) {
    responderErro(erro, res)
  }
}

export async function excluirCredito(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de contrato inválido.'] })
  }
  try {
    const credito = await ContratoCredito.findOneAndDelete({
      _id: req.params.id,
      banco: req.banco._id
    })
    if (!credito) {
      return res.status(404).json({ erros: ['Contrato de crédito não encontrado.'] })
    }
    res.json({ mensagem: 'Contrato de crédito excluído.' })
  } catch {
    res.status(500).json({ erros: ['Não foi possível excluir o contrato. Tente novamente.'] })
  }
}
