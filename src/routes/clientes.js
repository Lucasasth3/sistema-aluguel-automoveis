import { Router } from 'express'
import { mostrarFormulario, cadastrarCliente } from '../controllers/clientes.js'

const router = Router()

router.get('/clientes/novo', mostrarFormulario)
router.post('/clientes', cadastrarCliente)

export default router
