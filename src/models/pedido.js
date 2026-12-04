import mongoose from 'mongoose'

const avaliacaoSchema = new mongoose.Schema(
  {
    data: { type: Date, required: true },
    parecer: { type: String, required: true, enum: ['Aprovado', 'Reprovado'] },
    justificativa: { type: String, required: true, trim: true, maxlength: 2000 }
  },
  { _id: false }
)

const pedidoSchema = new mongoose.Schema({
  cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
  automovel: { type: mongoose.Schema.Types.ObjectId, ref: 'Automovel', required: true },
  inicio: { type: Date, required: true },
  fim: { type: Date, required: true },
  criadoEm: { type: Date, default: Date.now, immutable: true },
  status: {
    type: String,
    enum: ['Pendente', 'Aprovado', 'Reprovado', 'Cancelado', 'Contrato em execução'],
    default: 'Pendente'
  },
  agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Agente' },
  avaliacao: { type: avaliacaoSchema, default: undefined }
})

export default mongoose.model('Pedido', pedidoSchema)
