import { Router } from 'express'
import { exigirAcesso, exigirAgente, exigirBanco } from '../middlewares/autenticacao.js'
import {
  mostrarLista,
  mostrarFormulario,
  mostrarDetalhes,
  listarCreditos,
  listarPedidos,
  consultarCredito,
  criarCredito,
  editarCredito,
  excluirCredito
} from '../controllers/creditos.js'

const router = Router()
const banco = [exigirAcesso, exigirAgente, exigirBanco]

router.get('/creditos', banco, mostrarLista)
router.get('/creditos/novo', banco, mostrarFormulario)
router.get('/creditos/:id/editar', banco, mostrarFormulario)
router.get('/creditos/:id', banco, mostrarDetalhes)
router.get('/api/creditos', banco, listarCreditos)
router.get('/api/creditos/pedidos', banco, listarPedidos)
router.get('/api/creditos/:id', banco, consultarCredito)
router.post('/api/creditos', banco, criarCredito)
router.put('/api/creditos/:id', banco, editarCredito)
router.delete('/api/creditos/:id', banco, excluirCredito)

export default router
