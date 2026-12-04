import mongoose from 'mongoose'

const usuarioSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true, maxlength: 120 },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    maxlength: 254
  },
  senhaHash: { type: String, required: true, select: false },
  perfil: { type: String, required: true, enum: ['cliente', 'agente'] }
})

export default mongoose.model('Usuario', usuarioSchema)
