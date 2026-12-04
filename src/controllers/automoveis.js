import { fileURLToPath } from 'node:url'
import { isObjectIdOrHexString } from 'mongoose'
import Automovel from '../models/automovel.js'
import Cliente from '../models/cliente.js'
import Agente from '../models/agente.js'
import Pedido from '../models/pedido.js'

function obterDados(corpo = {}) {
  return {
    marca: corpo.marca,
    modelo: corpo.modelo,
    ano: corpo.ano,
    placa: corpo.placa,
    matricula: corpo.matricula,
    proprietarioModelo: corpo.proprietarioModelo,
    proprietario: corpo.proprietario
  }
}

async function proprietarioExiste(dados) {
  if (
    !['Cliente', 'Agente'].includes(dados.proprietarioModelo) ||
    !isObjectIdOrHexString(dados.proprietario)
  ) {
    return false
  }
  const Modelo = dados.proprietarioModelo === 'Cliente' ? Cliente : Agente
  return Boolean(await Modelo.exists({ _id: dados.proprietario }))
}

function responderErro(erro, res) {
  if (erro.code === 11000) {
    return res
      .status(409)
      .json({ erros: ['Já existe um automóvel com esta placa ou identificador.'] })
  }
  if (erro.name === 'ValidationError') {
    const erros = Object.values(erro.errors).map(campo =>
      campo.name === 'CastError' ? 'Confira o formato dos dados informados.' : campo.message
    )
    return res.status(400).json({ erros })
  }
  res.status(500).json({ erros: ['Não foi possível salvar o automóvel. Tente novamente.'] })
}

export function mostrarLista(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/automoveis/lista.html', import.meta.url)))
}

export function mostrarFormulario(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/automoveis/formulario.html', import.meta.url)))
}

export function mostrarDetalhes(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/automoveis/detalhes.html', import.meta.url)))
}

export async function listarAutomoveis(_req, res) {
  try {
    const automoveis = await Automovel.find()
      .select('-__v')
      .populate('proprietario', 'nome tipo')
      .sort({ marca: 1, modelo: 1, placa: 1 })
      .lean()
    res.json(automoveis)
  } catch {
    res.status(500).json({ erros: ['Não foi possível consultar os automóveis. Tente novamente.'] })
  }
}

export async function consultarAutomovel(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de automóvel inválido.'] })
  }
  try {
    const automovel = await Automovel.findById(req.params.id)
      .select('-__v')
      .populate('proprietario', 'nome tipo')
      .lean()
    if (!automovel) {
      return res.status(404).json({ erros: ['Automóvel não encontrado.'] })
    }
    res.json(automovel)
  } catch {
    res.status(500).json({ erros: ['Não foi possível consultar o automóvel. Tente novamente.'] })
  }
}

export async function listarProprietarios(_req, res) {
  try {
    const [clientes, agentes] = await Promise.all([
      Cliente.find().select('nome').sort({ nome: 1 }).lean(),
      Agente.find().select('nome tipo').sort({ nome: 1 }).lean()
    ])
    res.json([
      ...clientes.map(cliente => ({
        _id: cliente._id,
        nome: cliente.nome,
        tipo: 'cliente',
        modelo: 'Cliente'
      })),
      ...agentes.map(agente => ({
        _id: agente._id,
        nome: agente.nome,
        tipo: agente.tipo,
        modelo: 'Agente'
      }))
    ])
  } catch {
    res
      .status(500)
      .json({ erros: ['Não foi possível carregar os proprietários. Tente novamente.'] })
  }
}

export async function cadastrarAutomovel(req, res) {
  const dados = obterDados(req.body || {})
  try {
    if (!(await proprietarioExiste(dados))) {
      return res.status(400).json({ erros: ['Selecione um proprietário cadastrado.'] })
    }
    await Automovel.init()
    const automovel = await Automovel.create(dados)
    res.status(201).json({ mensagem: 'Automóvel cadastrado com sucesso.', automovel })
  } catch (erro) {
    responderErro(erro, res)
  }
}

export async function atualizarAutomovel(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de automóvel inválido.'] })
  }
  try {
    const automovel = await Automovel.findById(req.params.id)
    if (!automovel) {
      return res.status(404).json({ erros: ['Automóvel não encontrado.'] })
    }
    const dados = obterDados(req.body || {})
    if (!(await proprietarioExiste(dados))) {
      return res.status(400).json({ erros: ['Selecione um proprietário cadastrado.'] })
    }
    automovel.set(dados)
    await automovel.save()
    res.json({ mensagem: 'Automóvel atualizado com sucesso.', automovel })
  } catch (erro) {
    responderErro(erro, res)
  }
}

export async function excluirAutomovel(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de automóvel inválido.'] })
  }
  try {
    const automovel = await Automovel.findById(req.params.id)
    if (!automovel) {
      return res.status(404).json({ erros: ['Automóvel não encontrado.'] })
    }
    if (await Pedido.exists({ automovel: automovel._id })) {
      return res
        .status(409)
        .json({ erros: ['Este automóvel possui pedidos de aluguel e não pode ser excluído.'] })
    }
    await automovel.deleteOne()
    res.json({ mensagem: 'Automóvel excluído com sucesso.' })
  } catch {
    res.status(500).json({ erros: ['Não foi possível excluir o automóvel. Tente novamente.'] })
  }
}
