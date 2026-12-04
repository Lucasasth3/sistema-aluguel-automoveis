import mongoose from 'mongoose'

const vinculoEmpregaticioSchema = new mongoose.Schema(
  {
    empregador: {
      type: String,
      required: [true, 'Informe o empregador.'],
      trim: true
    },
    rendimento: {
      type: Number,
      required: [true, 'Informe o rendimento.'],
      min: [0, 'O rendimento não pode ser negativo.'],
      validate: {
        validator: Number.isFinite,
        message: 'Informe um rendimento válido.'
      }
    }
  },
  { _id: false }
)

const clienteSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', unique: true, sparse: true },
  nome: {
    type: String,
    required: [true, 'Informe o nome.'],
    trim: true
  },
  cpf: {
    type: String,
    required: [true, 'Informe o CPF.'],
    trim: true
  },
  rg: {
    type: String,
    required: [true, 'Informe o RG.'],
    trim: true
  },
  endereco: {
    type: String,
    required: [true, 'Informe o endereço.'],
    trim: true
  },
  profissao: {
    type: String,
    required: [true, 'Informe a profissão.'],
    trim: true
  },
  vinculosEmpregaticios: {
    type: [vinculoEmpregaticioSchema],
    default: [],
    validate: {
      validator: vinculos => Array.isArray(vinculos) && vinculos.length <= 3,
      message: 'O cliente pode ter no máximo três vínculos empregatícios.'
    }
  }
})

export default mongoose.model('Cliente', clienteSchema)
