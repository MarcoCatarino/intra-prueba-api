import { Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '@config/env'
import { AuthRequest, JwtPayload, RoleName, AppError } from '@types/index'
import { sendError } from '@utils/response'

// ── Verifica que el JWT sea válido e inyecta req.user ──
export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    sendError(res, 'Token requerido.', 401)
    return
  }

  const token = authHeader.split(' ')[1]

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload
    req.user = payload
    next()
  } catch {
    sendError(res, 'Token inválido o expirado.', 401)
  }
}

// ── Verifica que el usuario tenga alguno de los roles permitidos ──
export function requireRole(...roles: RoleName[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'No autenticado.', 401)
      return
    }

    if (!roles.includes(req.user.role)) {
      sendError(res, 'No tienes permisos para este recurso.', 403)
      return
    }

    next()
  }
}
