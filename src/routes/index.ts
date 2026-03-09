import { Router, Request, Response } from 'express'
import authRoutes from './auth.routes'
import usersRoutes from './users.routes'
import documentsRoutes from './documents.routes'

const router = Router()

// Health check
router.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true, message: 'UPQROO API funcionando ✅', timestamp: new Date().toISOString() })
})

// Módulos
router.use('/auth', authRoutes)
router.use('/users', usersRoutes)
router.use('/documents', documentsRoutes)

export default router
