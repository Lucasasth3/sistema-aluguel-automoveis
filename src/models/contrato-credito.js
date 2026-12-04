import mongoose from 'mongoose'

const contratoCreditoSchema = new mongoose.Schema({
  pedido: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pedido',
    required: true,
    unique: true,
    immutable: true
  },
  banco: { type: mongoose.Schema.Types.ObjectId, ref: 'Agente', required: true, immutable: true },
  valorFinanciado: {
    type: Number,
    required: true,
    min: [0.01, 'Informe um valor financiado positivo.'],
    validate: { validator: Number.isFinite, message: 'Informe um valor financiado válido.' }
  },
  prazoMeses: {
    type: Number,
    required: true,
    min: [1, 'Informe um prazo de pelo menos um mês.'],
    validate: {
      validator: Number.isInteger,
      message: 'Informe o prazo como número inteiro de meses.'
    }
  },
  situacao: { type: String, required: true, enum: ['Ativo', 'Quitado', 'Cancelado'] }
})

export default mongoose.model('ContratoCredito', contratoCreditoSchema)
