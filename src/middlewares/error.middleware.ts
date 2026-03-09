import { Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'
import { AppError } from '@types/index'
import { logger } from '@utils/logger'

export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Error de validación Zod
  if (err instanceof ZodError) {
    res.status(400).json({
      ok: false,
      message: 'Datos inválidos.',
      errors: err.flatten().fieldErrors,
    })
    return
  }

  // Error de Multer (upload)
  if (err.name === 'MulterError' || err.message === 'Solo se permiten archivos PDF.') {
    res.status(400).json({ ok: false, message: err.message })
    return
  }

  // Error de aplicación tipado
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      ok: false,
      message: err.message,
      errors: err.errors,
    })
    return
  }

  // Error inesperado
  logger.error('Error no controlado:', err)
  res.status(500).json({ ok: false, message: 'Error interno del servidor.' })
}
