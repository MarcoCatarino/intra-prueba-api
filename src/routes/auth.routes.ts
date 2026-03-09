import { Router } from 'express'
import passport from 'passport'
import * as authController from '@modules/auth/auth.controller'
import { authMiddleware } from '@middlewares/auth.middleware'

const router = Router()

// Inicia el flujo OAuth con Google
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
  session: false,
}))

// Google redirige aquí tras autenticar
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  authController.googleCallback
)

// Renovar access token con el refresh token (cookie)
router.post('/refresh', authController.refreshToken)

// Cerrar sesión
router.post('/logout', authController.logout)

// Perfil del usuario autenticado
router.get('/me', authMiddleware, authController.me)

export default router
