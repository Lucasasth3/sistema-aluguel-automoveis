import mongoose from 'mongoose'

const pedidoSchema = new mongoose.Schema({
  cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
  automovel: { type: mongoose.Schema.Types.ObjectId, ref: 'Automovel', required: true },
  inicio: { type: Date, required: true },
  fim: { type: Date, required: true },
  criadoEm: { type: Date, default: Date.now, immutable: true },
  status: { type: String, enum: ['Pendente', 'Aprovado', 'Reprovado', 'Cancelado', 'Contrato em execução'], default: 'Pendente' },
  agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Agente' }
})

export default mongoose.model('Pedido', pedidoSchema)
