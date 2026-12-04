import { Router } from 'express'
import { exigirAcesso } from '../middlewares/autenticacao.js'
import {
  mostrarFormulario,
  cadastrarCliente,
  mostrarLista,
  mostrarDetalhes,
  listarClientes,
  consultarCliente,
  atualizarCliente,
  excluirCliente
} from '../controllers/clientes.js'

const router = Router()

router.use(exigirAcesso)

router.get('/clientes', mostrarLista)
router.get('/clientes/novo', mostrarFormulario)
router.get('/clientes/:id/editar', mostrarFormulario)
router.get('/clientes/:id', mostrarDetalhes)
router.post('/clientes', cadastrarCliente)
router.get('/api/clientes', listarClientes)
router.get('/api/clientes/:id', consultarCliente)
router.put('/api/clientes/:id', atualizarCliente)
router.delete('/api/clientes/:id', excluirCliente)

export default router
