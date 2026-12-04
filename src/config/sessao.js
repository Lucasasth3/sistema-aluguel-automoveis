import session from 'express-session'
import MongoStore from 'connect-mongo'
import mongoose from 'mongoose'

export function criarSessao() {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('Configure SESSION_SECRET com pelo menos 32 caracteres no arquivo .env.')
  }

  return session({
    name: 'aluguel.sid',
    secret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ client: mongoose.connection.getClient() }),
    cookie: {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 8 * 60 * 60 * 1000
    }
  })
}
