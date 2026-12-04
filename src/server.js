import 'dotenv/config'
import { conectarBanco, desconectarBanco } from './config/banco.js'

const port = Number(process.env.PORT || 3000)

if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error('A porta deve ser um número entre 1024 e 65535.')
}

async function iniciar() {
  await conectarBanco()
  const { default: app } = await import('./app.js')

  const server = app.listen(port, '127.0.0.1', () => {
    console.log('Servidor disponível em http://localhost:' + port)
  })

  server.on('error', async error => {
    if (error.code === 'EADDRINUSE') {
      console.error('A porta ' + port + ' já está em uso. Encerre o outro servidor.')
    } else {
      console.error('Não foi possível iniciar o servidor.')
    }

    await desconectarBanco()
    process.exitCode = 1
  })
}

iniciar().catch(async () => {
  console.error(
    'Não foi possível iniciar o sistema. Confira MONGODB_URI, SESSION_SECRET e o acesso ao banco.'
  )
  await desconectarBanco()
  process.exitCode = 1
})
