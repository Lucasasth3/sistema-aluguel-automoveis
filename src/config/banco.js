import mongoose from 'mongoose'

export async function conectarBanco() {
  const uri = process.env.MONGODB_URI?.trim()

  if (!uri) {
    throw new Error('Configure MONGODB_URI no arquivo .env.')
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
}

export async function desconectarBanco() {
  await mongoose.disconnect()
}
