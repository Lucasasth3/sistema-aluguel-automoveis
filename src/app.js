import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import inicioRoutes from './routes/inicio.js'
import clientesRoutes from './routes/clientes.js'
import agentesRoutes from './routes/agentes.js'
import automoveisRoutes from './routes/automoveis.js'
import pedidosRoutes from './routes/pedidos.js'
import avaliacoesRoutes from './routes/avaliacoes.js'
import creditosRoutes from './routes/creditos.js'
import autenticacaoRoutes from './routes/autenticacao.js'
import { criarSessao } from './config/sessao.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const app = express()

app.disable('x-powered-by')
app.use(express.static(path.join(root, 'public')))
app.use(express.json())
app.use(criarSessao())
app.use(autenticacaoRoutes)
app.use(inicioRoutes)
app.use(agentesRoutes)
app.use(automoveisRoutes)
app.use(pedidosRoutes)
app.use(avaliacoesRoutes)
app.use(creditosRoutes)
app.use(clientesRoutes)

app.use((_req, res) => {
  res.status(404).send('Página não encontrada.')
})

app.use((erro, _req, res, _next) => {
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erros: ['Envie os dados em JSON válido.'] })
  }

  res.status(500).json({ erros: ['Não foi possível concluir a solicitação.'] })
})

export default app
