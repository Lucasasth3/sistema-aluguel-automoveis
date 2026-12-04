import { fileURLToPath } from 'node:url'
import Agente from '../models/agente.js'
import Automovel from '../models/automovel.js'
import Pedido from '../models/pedido.js'
import ContratoCredito from '../models/contrato-credito.js'

function obterDados(corpo = {}) {
  return { nome: corpo.nome, cnpj: corpo.cnpj, endereco: corpo.endereco, tipo: corpo.tipo }
}

function responderErro(erro, res) {
  if (erro.code === 11000) {
    return res
      .status(409)
      .json({ erros: ['Sua conta já possui um cadastro de agente. Edite os dados existentes.'] })
  }

  if (erro.name === 'ValidationError') {
    const erros = Object.values(erro.errors).map(campo =>
      campo.name === 'CastError' ? 'Confira o formato dos dados informados.' : campo.message
    )
    return res.status(400).json({ erros })
  }

  res.status(500).json({ erros: ['Não foi possível salvar o agente. Tente novamente.'] })
}

export function mostrarAgente(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/agentes.html', import.meta.url)))
}

export async function consultarAgente(req, res) {
  try {
    const agente = await Agente.findOne({ usuario: req.session.usuario.id })
      .select('-__v -usuario')
      .lean()
    res.json(agente)
  } catch {
    res.status(500).json({ erros: ['Não foi possível consultar o agente. Tente novamente.'] })
  }
}

export async function cadastrarAgente(req, res) {
  try {
    await Agente.init()
    const agente = await Agente.create({
      ...obterDados(req.body || {}),
      usuario: req.session.usuario.id
    })
    res
      .status(201)
      .json({ mensagem: 'Agente cadastrado com sucesso.', agente: dadosPublicos(agente) })
  } catch (erro) {
    responderErro(erro, res)
  }
}

export async function atualizarAgente(req, res) {
  try {
    const agente = await Agente.findOne({ usuario: req.session.usuario.id })
    if (!agente) {
      return res
        .status(404)
        .json({ erros: ['Agente não encontrado. Cadastre a instituição primeiro.'] })
    }

    if (
      agente.tipo === 'banco' &&
      req.body?.tipo !== 'banco' &&
      (await ContratoCredito.exists({ banco: agente._id }))
    ) {
      return res
        .status(409)
        .json({ erros: ['Um banco com contratos de crédito não pode ser alterado para empresa.'] })
    }
    agente.set(obterDados(req.body || {}))
    await agente.save()
    res.json({ mensagem: 'Agente atualizado com sucesso.', agente: dadosPublicos(agente) })
  } catch (erro) {
    responderErro(erro, res)
  }
}

export async function excluirAgente(req, res) {
  try {
    const agente = await Agente.findOne({ usuario: req.session.usuario.id })
    if (!agente) {
      return res.status(404).json({ erros: ['Agente não encontrado.'] })
    }
    if (await Automovel.exists({ proprietarioModelo: 'Agente', proprietario: agente._id })) {
      return res.status(409).json({
        erros: [
          'Esta instituição possui automóveis. Altere o proprietário ou exclua os veículos antes de excluir o agente.'
        ]
      })
    }
    if (await Pedido.exists({ agente: agente._id })) {
      return res
        .status(409)
        .json({ erros: ['Este agente possui avaliações registradas e não pode ser excluído.'] })
    }
    if (await ContratoCredito.exists({ banco: agente._id })) {
      return res
        .status(409)
        .json({ erros: ['Este banco possui contratos de crédito e não pode ser excluído.'] })
    }
    await agente.deleteOne()
    res.json({ mensagem: 'Cadastro da instituição excluído. Sua conta de acesso foi mantida.' })
  } catch {
    res.status(500).json({ erros: ['Não foi possível excluir o agente. Tente novamente.'] })
  }
}

function dadosPublicos(agente) {
  return {
    _id: agente.id,
    nome: agente.nome,
    cnpj: agente.cnpj,
    endereco: agente.endereco,
    tipo: agente.tipo
  }
}
