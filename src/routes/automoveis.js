import { Router } from 'express'
import { exigirAcesso, exigirAgente } from '../middlewares/autenticacao.js'
import {
  mostrarLista,
  mostrarFormulario,
  mostrarDetalhes,
  listarAutomoveis,
  consultarAutomovel,
  listarProprietarios,
  cadastrarAutomovel,
  atualizarAutomovel,
  excluirAutomovel
} from '../controllers/automoveis.js'

const router = Router()
const agente = [exigirAcesso, exigirAgente]

router.get('/automoveis', exigirAcesso, mostrarLista)
router.get('/automoveis/novo', agente, mostrarFormulario)
router.get('/automoveis/:id/editar', agente, mostrarFormulario)
router.get('/automoveis/:id', exigirAcesso, mostrarDetalhes)
router.get('/api/automoveis', exigirAcesso, listarAutomoveis)
router.get('/api/automoveis/proprietarios', agente, listarProprietarios)
router.get('/api/automoveis/:id', exigirAcesso, consultarAutomovel)
router.post('/api/automoveis', agente, cadastrarAutomovel)
router.put('/api/automoveis/:id', agente, atualizarAutomovel)
router.delete('/api/automoveis/:id', agente, excluirAutomovel)

export default router
