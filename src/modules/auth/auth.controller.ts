import { Request, Response } from 'express'
import { AuthRequest } from '@types/index'
import { sendSuccess, sendError } from '@utils/response'
import * as authService from './auth.service'

// GET /auth/google → redirige a Google (manejado por Passport)
// GET /auth/google/callback → Passport llama a esto después del OAuth

export async function googleCallback(req: Request, res: Response): Promise<void> {
  try {
    // req.user lo inyecta Passport tras validar el perfil de Google
    const googleUser = req.user as { email: string; name: string }
    const { accessToken, refreshToken, user } = await authService.loginWithGoogle(googleUser)

    // Guarda el refresh token en cookie HttpOnly
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
    })

    // Redirige al frontend con el access token (o como prefiera el equipo de frontend)
    const frontendURL = process.env.FRONTEND_URL ?? 'http://localhost:5173'
    res.redirect(`${frontendURL}/auth/callback?token=${accessToken}`)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error de autenticación'
    sendError(res, msg, 401)
  }
}

export async function refreshToken(req: Request, res: Response): Promise<void> {
  const token = req.cookies?.refreshToken as string | undefined
  if (!token) {
    sendError(res, 'Refresh token requerido.', 401)
    return
  }

  try {
    const { accessToken } = await authService.refreshAccessToken(token)
    sendSuccess(res, { accessToken }, 'Token renovado.')
  } catch {
    sendError(res, 'Refresh token inválido o expirado.', 401)
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  const token = req.cookies?.refreshToken as string | undefined
  if (token) await authService.revokeRefreshToken(token)

  res.clearCookie('refreshToken')
  sendSuccess(res, null, 'Sesión cerrada.')
}

export async function me(req: AuthRequest, res: Response): Promise<void> {
  sendSuccess(res, req.user, 'Perfil del usuario autenticado.')
}
