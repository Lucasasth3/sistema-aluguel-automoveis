import { Router } from 'express'
import { exigirAcesso, exigirAgente } from '../middlewares/autenticacao.js'
import { mostrarLista, mostrarAvaliacao, listarPendentes, consultarPedido, avaliarPedido } from '../controllers/avaliacoes.js'

const router = Router()
const agente = [exigirAcesso, exigirAgente]

router.get('/avaliacoes', agente, mostrarLista)
router.get('/avaliacoes/:id', agente, mostrarAvaliacao)
router.get('/api/avaliacoes/pedidos', agente, listarPendentes)
router.get('/api/avaliacoes/pedidos/:id', agente, consultarPedido)
router.post('/api/avaliacoes/pedidos/:id', agente, avaliarPedido)

export default router
