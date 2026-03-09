import { Response } from 'express'
import { ApiResponse } from '@types/index'

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'OK',
  statusCode = 200
): void {
  const body: ApiResponse<T> = { ok: true, message, data }
  res.status(statusCode).json(body)
}

export function sendError(
  res: Response,
  message: string,
  statusCode = 500,
  errors?: unknown
): void {
  const body: ApiResponse = { ok: false, message, errors }
  res.status(statusCode).json(body)
}
