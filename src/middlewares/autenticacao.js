export function exigirAcesso(req, res, next) {
  res.set('Cache-Control', 'no-store')
  if (req.session.usuario) return next()

  if (req.path.startsWith('/api/') || req.method !== 'GET') {
    return res.status(401).json({ erros: ['Entre na sua conta para continuar.'] })
  }

  res.redirect('/entrar')
}
