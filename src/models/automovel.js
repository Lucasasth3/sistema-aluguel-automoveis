import mongoose from 'mongoose'

const automovelSchema = new mongoose.Schema({
  marca: { type: String, required: [true, 'Informe a marca.'], trim: true, maxlength: 80 },
  modelo: { type: String, required: [true, 'Informe o modelo.'], trim: true, maxlength: 120 },
  ano: {
    type: Number,
    required: [true, 'Informe o ano.'],
    min: [1, 'Informe um ano positivo.'],
    validate: { validator: Number.isInteger, message: 'Informe o ano como número inteiro.' }
  },
  placa: {
    type: String,
    required: [true, 'Informe a placa.'],
    maxlength: 10,
    unique: true,
    set: valor => (typeof valor === 'string' ? valor.replace(/[-\s]/g, '').toUpperCase() : valor)
  },
  matricula: {
    type: String,
    required: [true, 'Informe a matrícula ou identificador.'],
    trim: true,
    maxlength: 80,
    unique: true
  },
  proprietarioModelo: { type: String, required: true, enum: ['Cliente', 'Agente'] },
  proprietario: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'proprietarioModelo'
  }
})

export default mongoose.model('Automovel', automovelSchema)
