import { Router } from 'express'
import {
  mostrarFormulario, cadastrarCliente, mostrarLista,
  mostrarDetalhes, listarClientes, consultarCliente
} from '../controllers/clientes.js'

const router = Router()

router.get('/clientes', mostrarLista)
router.get('/clientes/novo', mostrarFormulario)
router.get('/clientes/:id', mostrarDetalhes)
router.post('/clientes', cadastrarCliente)
router.get('/api/clientes', listarClientes)
router.get('/api/clientes/:id', consultarCliente)

export default router
