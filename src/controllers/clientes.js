import { fileURLToPath } from 'node:url'
import Cliente from '../models/cliente.js'

const formulario = fileURLToPath(new URL('../views/clientes/novo.html', import.meta.url))

function prepararVinculos(vinculos = []) {
  if (!Array.isArray(vinculos)) return null

  const preenchidos = []

  for (const vinculo of vinculos) {
    if (!vinculo || typeof vinculo !== 'object' || Array.isArray(vinculo)) {
      return null
    }

    const { empregador, rendimento } = vinculo
    const temEmpregador = String(empregador ?? '').trim() !== ''
    const temRendimento = String(rendimento ?? '').trim() !== ''

    if (temEmpregador || temRendimento) {
      preenchidos.push({ empregador, rendimento })
    }
  }

  return preenchidos
}

export function mostrarFormulario(_req, res) {
  res.sendFile(formulario)
}

export async function cadastrarCliente(req, res) {
  const corpo = req.body || {}
  const dados = {
    nome: corpo.nome,
    cpf: corpo.cpf,
    rg: corpo.rg,
    endereco: corpo.endereco,
    profissao: corpo.profissao
  }

  const vinculos = prepararVinculos(corpo.vinculosEmpregaticios)

  if (vinculos === null) {
    return res.status(400).json({
      erros: ['Confira os vínculos empregatícios informados.']
    })
  }

  dados.vinculosEmpregaticios = vinculos

  try {
    await Cliente.create(dados)
    res.status(201).json({ mensagem: 'Cliente cadastrado com sucesso.' })
  } catch (erro) {
    if (erro.name === 'ValidationError') {
      const mensagens = []

      for (const erroCampo of Object.values(erro.errors)) {
        const mensagem = erroCampo.name === 'CastError'
          ? 'Confira o formato dos dados informados.'
          : erroCampo.message

        if (!mensagens.includes(mensagem)) mensagens.push(mensagem)
      }

      return res.status(400).json({ erros: mensagens })
    }

    res.status(500).json({
      erros: ['Não foi possível salvar o cliente. Tente novamente.']
    })
  }
}
