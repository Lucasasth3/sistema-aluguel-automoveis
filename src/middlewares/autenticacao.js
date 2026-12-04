export function exigirAcesso(req, res, next) {
  res.set('Cache-Control', 'no-store')
  if (req.session.usuario) return next()

  if (req.path.startsWith('/api/') || req.method !== 'GET') {
    return res.status(401).json({ erros: ['Entre na sua conta para continuar.'] })
  }

  res.redirect('/entrar')
}

export function exigirAgente(req, res, next) {
  if (req.session.usuario.perfil === 'agente') return next()

  if (req.path.startsWith('/api/')) {
    return res.status(403).json({ erros: ['Esta operação é permitida somente para agentes.'] })
  }

  res.status(403).send('Esta página é permitida somente para agentes.')
}

export function exigirCliente(req, res, next) {
  if (req.session.usuario.perfil === 'cliente') return next()
  if (req.path.startsWith('/api/')) {
    return res.status(403).json({ erros: ['Esta operação é permitida somente para clientes.'] })
  }
  res.status(403).send('Esta página é permitida somente para clientes.')
}
