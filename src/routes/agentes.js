import { Router } from 'express'
import { exigirAcesso, exigirAgente } from '../middlewares/autenticacao.js'
import {
  mostrarAgente,
  consultarAgente,
  cadastrarAgente,
  atualizarAgente,
  excluirAgente
} from '../controllers/agentes.js'

const router = Router()
const acesso = [exigirAcesso, exigirAgente]

router.get('/agentes', acesso, mostrarAgente)
router.get('/api/agentes/meu', acesso, consultarAgente)
router.post('/api/agentes', acesso, cadastrarAgente)
router.put('/api/agentes/meu', acesso, atualizarAgente)
router.delete('/api/agentes/meu', acesso, excluirAgente)

export default router
