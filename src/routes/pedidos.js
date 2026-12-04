import { Router } from 'express'
import { exigirAcesso, exigirCliente } from '../middlewares/autenticacao.js'
import {
  mostrarLista,
  mostrarFormulario,
  mostrarDetalhes,
  listarPedidos,
  consultarPedido,
  criarPedido,
  editarPedido,
  cancelarPedido
} from '../controllers/pedidos.js'

const router = Router()
const cliente = [exigirAcesso, exigirCliente]

router.get('/pedidos', cliente, mostrarLista)
router.get('/pedidos/novo', cliente, mostrarFormulario)
router.get('/pedidos/:id/editar', cliente, mostrarFormulario)
router.get('/pedidos/:id', cliente, mostrarDetalhes)
router.get('/api/pedidos', cliente, listarPedidos)
router.get('/api/pedidos/:id', cliente, consultarPedido)
router.post('/api/pedidos', cliente, criarPedido)
router.put('/api/pedidos/:id', cliente, editarPedido)
router.patch('/api/pedidos/:id/cancelar', cliente, cancelarPedido)

export default router
