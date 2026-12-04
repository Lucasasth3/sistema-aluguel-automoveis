import { fileURLToPath } from 'node:url'
import { isObjectIdOrHexString } from 'mongoose'
import Pedido from '../models/pedido.js'
import Agente from '../models/agente.js'

async function agenteDaConta(req, res) {
  const agente = await Agente.findOne({ usuario: req.session.usuario.id }).select('_id').lean()
  if (!agente) {
    res.status(409).json({ erros: ['Complete os Dados do agente antes de analisar pedidos.'] })
  }
  return agente
}

export function mostrarLista(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/avaliacoes/lista.html', import.meta.url)))
}

export function mostrarAvaliacao(_req, res) {
  res.sendFile(fileURLToPath(new URL('../views/avaliacoes/detalhes.html', import.meta.url)))
}

export async function listarPendentes(req, res) {
  try {
    if (!(await agenteDaConta(req, res))) {
      return
    }
    const pedidos = await Pedido.find({ status: 'Pendente' })
      .select('-__v')
      .populate('cliente', 'nome')
      .populate('automovel', 'marca modelo placa')
      .sort({ criadoEm: 1, _id: 1 })
      .lean()
    res.json(pedidos)
  } catch {
    res
      .status(500)
      .json({ erros: ['Não foi possível consultar os pedidos pendentes. Tente novamente.'] })
  }
}

export async function consultarPedido(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de pedido inválido.'] })
  }
  try {
    const agente = await agenteDaConta(req, res)
    if (!agente) {
      return
    }
    const pedido = await Pedido.findOne({
      _id: req.params.id,
      $or: [{ status: 'Pendente' }, { agente: agente._id }]
    })
      .select('-__v')
      .populate('cliente', 'nome cpf rg endereco profissao vinculosEmpregaticios')
      .populate('automovel', 'marca modelo ano placa matricula')
      .populate('agente', 'nome tipo')
      .lean()
    if (!pedido) {
      return res
        .status(404)
        .json({ erros: ['Pedido não encontrado ou indisponível para este agente.'] })
    }
    res.json(pedido)
  } catch {
    res.status(500).json({ erros: ['Não foi possível carregar o pedido. Tente novamente.'] })
  }
}

export async function avaliarPedido(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de pedido inválido.'] })
  }
  const { parecer, justificativa } = req.body || {}
  if (
    !['Aprovado', 'Reprovado'].includes(parecer) ||
    typeof justificativa !== 'string' ||
    !justificativa.trim() ||
    justificativa.trim().length > 2000
  ) {
    return res.status(400).json({
      erros: ['Selecione aprovado ou reprovado e informe uma justificativa de até 2000 caracteres.']
    })
  }

  try {
    const agente = await agenteDaConta(req, res)
    if (!agente) {
      return
    }
    const pedido = await Pedido.findOneAndUpdate(
      { _id: req.params.id, status: 'Pendente' },
      {
        $set: {
          status: parecer,
          agente: agente._id,
          avaliacao: { data: new Date(), parecer, justificativa: justificativa.trim() }
        }
      },
      { returnDocument: 'after', runValidators: true }
    )
      .select('-__v')
      .populate('cliente', 'nome cpf rg endereco profissao vinculosEmpregaticios')
      .populate('automovel', 'marca modelo ano placa matricula')
      .populate('agente', 'nome tipo')
      .lean()

    if (!pedido) {
      if (!(await Pedido.exists({ _id: req.params.id }))) {
        return res.status(404).json({ erros: ['Pedido não encontrado.'] })
      }
      return res.status(409).json({
        erros: [
          'Somente pedidos pendentes podem ser avaliados. O pedido foi cancelado ou seu status já mudou.'
        ]
      })
    }

    res.json({ mensagem: 'Avaliação financeira registrada.', pedido })
  } catch {
    res.status(500).json({ erros: ['Não foi possível registrar a avaliação. Tente novamente.'] })
  }
}

export async function listarMeusPedidos(req, res) {
  try {
    const agente = await agenteDaConta(req, res)
    if (!agente) {
      return
    }
    const pedidos = await Pedido.find({ agente: agente._id })
      .select('-__v')
      .populate('cliente', 'nome')
      .populate('automovel', 'marca modelo placa')
      .sort({ criadoEm: -1, _id: -1 })
      .lean()
    res.json(pedidos)
  } catch {
    res
      .status(500)
      .json({ erros: ['Não foi possível consultar suas avaliações. Tente novamente.'] })
  }
}

export async function executarContrato(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ erros: ['Identificador de pedido inválido.'] })
  }
  try {
    const agente = await agenteDaConta(req, res)
    if (!agente) {
      return
    }
    const pedido = await Pedido.findOneAndUpdate(
      {
        _id: req.params.id,
        agente: agente._id,
        status: 'Aprovado',
        'avaliacao.parecer': 'Aprovado'
      },
      { $set: { status: 'Contrato em execução' } },
      { returnDocument: 'after', runValidators: true }
    )
      .select('-__v')
      .populate('cliente', 'nome cpf rg endereco profissao vinculosEmpregaticios')
      .populate('automovel', 'marca modelo ano placa matricula')
      .populate('agente', 'nome tipo')
      .lean()

    if (!pedido) {
      const acessivel = await Pedido.exists({
        _id: req.params.id,
        $or: [{ status: 'Pendente' }, { agente: agente._id }]
      })
      if (!acessivel) {
        return res
          .status(404)
          .json({ erros: ['Pedido não encontrado ou indisponível para este agente.'] })
      }
      return res.status(409).json({
        erros: [
          'Somente um pedido aprovado pode entrar em execução, pelo agente responsável pela avaliação.'
        ]
      })
    }

    res.json({ mensagem: 'Contrato confirmado e colocado em execução.', pedido })
  } catch {
    res.status(500).json({ erros: ['Não foi possível confirmar a execução. Tente novamente.'] })
  }
}
