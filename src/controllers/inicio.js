import { fileURLToPath } from 'node:url'

const paginaInicial = fileURLToPath(new URL('../views/inicio.html', import.meta.url))

export function mostrarInicio(_req, res) {
  res.sendFile(paginaInicial)
}
