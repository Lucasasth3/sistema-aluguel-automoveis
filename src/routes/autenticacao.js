import { Router } from 'express'
import {
  mostrarEntrada,
  mostrarCadastro,
  cadastrarUsuario,
  entrar,
  consultarSessao,
  sair
} from '../controllers/autenticacao.js'

const router = Router()

router.get('/entrar', mostrarEntrada)
router.get('/cadastro', mostrarCadastro)
router.get('/api/sessao', consultarSessao)
router.post('/api/usuarios', cadastrarUsuario)
router.post('/api/entrar', entrar)
router.post('/api/sair', sair)

export default router
