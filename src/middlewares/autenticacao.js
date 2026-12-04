import Agente from '../models/agente.js'

export function exigirAcesso(req, res, next) {
  res.set('Cache-Control', 'no-store')
  if (req.session.usuario) {
    return next()
  }

  if (req.path.startsWith('/api/') || req.method !== 'GET') {
    return res.status(401).json({ erros: ['Entre na sua conta para continuar.'] })
  }

  res.redirect('/entrar')
}

export function exigirAgente(req, res, next) {
  if (req.session.usuario.perfil === 'agente') {
    return next()
  }

  if (req.path.startsWith('/api/')) {
    return res.status(403).json({ erros: ['Esta operação é permitida somente para agentes.'] })
  }

  res.status(403).send('Esta página é permitida somente para agentes.')
}

export function exigirCliente(req, res, next) {
  if (req.session.usuario.perfil === 'cliente') {
    return next()
  }
  if (req.path.startsWith('/api/')) {
    return res.status(403).json({ erros: ['Esta operação é permitida somente para clientes.'] })
  }
  res.status(403).send('Esta página é permitida somente para clientes.')
}

export async function exigirBanco(req, res, next) {
  try {
    const banco = await Agente.findOne({ usuario: req.session.usuario.id })
      .select('_id nome tipo')
      .lean()
    if (!banco || banco.tipo !== 'banco') {
      const status = banco ? 403 : 409
      const mensagem = banco
        ? 'Somente agentes do tipo banco podem gerenciar contratos de crédito.'
        : 'Complete os Dados do agente antes de acessar contratos de crédito.'
      if (req.path.startsWith('/api/')) {
        return res.status(status).json({ erros: [mensagem] })
      }
      return res.status(status).send(mensagem)
    }
    req.banco = banco
    next()
  } catch (erro) {
    next(erro)
  }
}
