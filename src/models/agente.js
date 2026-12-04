import mongoose from 'mongoose'

const agenteSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true, unique: true },
  nome: {
    type: String,
    required: [true, 'Informe o nome da instituição.'],
    trim: true,
    maxlength: 120
  },
  cnpj: {
    type: String,
    required: [true, 'Informe o CNPJ.'],
    set: valor => (typeof valor === 'string' ? valor.replace(/[.\/\-\s]/g, '') : valor),
    match: [/^\d{14}$/, 'Informe o CNPJ com 14 dígitos.']
  },
  endereco: { type: String, required: [true, 'Informe o endereço.'], trim: true, maxlength: 250 },
  tipo: {
    type: String,
    required: [true, 'Informe o tipo do agente.'],
    enum: { values: ['empresa', 'banco'], message: 'Selecione empresa ou banco.' }
  }
})

export default mongoose.model('Agente', agenteSchema)
