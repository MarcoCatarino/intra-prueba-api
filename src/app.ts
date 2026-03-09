import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import passport from 'passport'

import { env } from '@config/env'
import { ipMiddleware } from '@middlewares/ip.middleware'
import { errorMiddleware } from '@middlewares/error.middleware'
import routes from '@routes/index'

// ─── Passport strategy (se configura aquí para que app.ts sea el punto de entrada) ───
import './config/passport'

const app = express()

// ── Seguridad ─────────────────────────────────────────
app.use(helmet())
app.use(ipMiddleware)

// ── Rate limiting global ──────────────────────────────
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, message: 'Demasiadas solicitudes, intenta más tarde.' },
}))

// ── CORS ──────────────────────────────────────────────
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// ── Parsers ───────────────────────────────────────────
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// ── Logging HTTP ──────────────────────────────────────
if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'))
}

// ── Passport (OAuth) ──────────────────────────────────
app.use(passport.initialize())

// ── Rutas ─────────────────────────────────────────────
app.use(env.API_PREFIX, routes)

// ── 404 ───────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ ok: false, message: 'Ruta no encontrada.' })
})

// ── Manejador global de errores ───────────────────────
app.use(errorMiddleware)

export default app
