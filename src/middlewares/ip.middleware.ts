import { Request, Response, NextFunction } from 'express'
import { env } from '@config/env'
import { sendError } from '@utils/response'
import { logger } from '@utils/logger'

const allowedIPs = env.ALLOWED_IPS.split(',').map((ip) => ip.trim())

export function ipMiddleware(req: Request, res: Response, next: NextFunction): void {
  // En desarrollo se permite todo para no bloquear el trabajo local
  if (env.NODE_ENV === 'development') return next()

  const clientIP =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() ||
    req.socket.remoteAddress ||
    ''

  const isAllowed = allowedIPs.some((allowed) => clientIP.startsWith(allowed))

  if (!isAllowed) {
    logger.warn(`🚫 Acceso denegado desde IP: ${clientIP}`)
    sendError(res, 'Acceso restringido a la red institucional UPQROO.', 403)
    return
  }

  next()
}
