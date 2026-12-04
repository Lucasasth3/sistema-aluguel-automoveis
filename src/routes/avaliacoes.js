import { Router } from 'express'
import { exigirAcesso, exigirAgente } from '../middlewares/autenticacao.js'
import {
  mostrarLista,
  mostrarAvaliacao,
  listarPendentes,
  consultarPedido,
  avaliarPedido,
  listarMeusPedidos,
  executarContrato
} from '../controllers/avaliacoes.js'

const router = Router()
const agente = [exigirAcesso, exigirAgente]

router.get('/avaliacoes', agente, mostrarLista)
router.get('/avaliacoes/:id', agente, mostrarAvaliacao)
router.get('/api/avaliacoes/pedidos', agente, listarPendentes)
router.get('/api/avaliacoes/meus-pedidos', agente, listarMeusPedidos)
router.get('/api/avaliacoes/pedidos/:id', agente, consultarPedido)
router.post('/api/avaliacoes/pedidos/:id', agente, avaliarPedido)
router.patch('/api/avaliacoes/pedidos/:id/executar', agente, executarContrato)

export default router
