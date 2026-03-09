import jwt from 'jsonwebtoken'
import { pool } from '@config/db'
import { env } from '@config/env'
import { AppError, JwtPayload, RoleName } from '@types/index'
import { logger } from '@utils/logger'

interface GoogleUser {
  email: string
  name: string
}

// ── Login con Google OAuth ────────────────────────────
export async function loginWithGoogle(googleUser: GoogleUser) {
  // 1. Validar dominio institucional
  if (!googleUser.email.endsWith(`@${env.ALLOWED_EMAIL_DOMAIN}`)) {
    throw new AppError(401, `Solo se permiten correos @${env.ALLOWED_EMAIL_DOMAIN}`)
  }

  // 2. Buscar usuario en la base de datos
  const [rows] = await pool.execute<any[]>(
    `SELECT u.id, u.email, u.name, u.active,
            r.name AS role_name,
            d.id   AS dept_id
     FROM users u
     JOIN roles r ON r.id = u.role_id
     JOIN departments d ON d.id = u.dept_id
     WHERE u.email = ?`,
    [googleUser.email]
  )

  const dbUser = rows[0]

  if (!dbUser) {
    throw new AppError(403, 'Usuario no registrado en el sistema UPQROO.')
  }

  if (!dbUser.active) {
    throw new AppError(403, 'Tu cuenta está desactivada. Contacta a Sistemas Informáticos.')
  }

  // 3. Generar tokens
  const payload: JwtPayload = {
    sub: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role_name as RoleName,
    deptId: dbUser.dept_id,
  }

  const accessToken = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES as any,
  })

  const refreshToken = jwt.sign({ sub: dbUser.id }, env.JWT_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES as any,
  })

  // 4. Guardar refresh token en DB
  await pool.execute(
    `INSERT INTO refresh_tokens (user_id, token, expires_at)
     VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))
     ON DUPLICATE KEY UPDATE token = VALUES(token), expires_at = VALUES(expires_at)`,
    [dbUser.id, refreshToken]
  )

  logger.info(`🔑 Login: ${dbUser.email} (${dbUser.role_name})`)

  return { accessToken, refreshToken, user: payload }
}

// ── Renovar access token con refresh token ────────────
export async function refreshAccessToken(token: string) {
  const decoded = jwt.verify(token, env.JWT_SECRET) as { sub: number }

  // Verificar que el refresh token esté en DB y no expirado
  const [rows] = await pool.execute<any[]>(
    `SELECT rt.user_id, u.email, u.name, r.name AS role_name, d.id AS dept_id
     FROM refresh_tokens rt
     JOIN users u ON u.id = rt.user_id
     JOIN roles r ON r.id = u.role_id
     JOIN departments d ON d.id = u.dept_id
     WHERE rt.token = ? AND rt.expires_at > NOW() AND u.active = 1`,
    [token]
  )

  if (!rows[0]) throw new AppError(401, 'Refresh token inválido.')

  const user = rows[0]
  const payload: JwtPayload = {
    sub: user.user_id,
    email: user.email,
    name: user.name,
    role: user.role_name as RoleName,
    deptId: user.dept_id,
  }

  const accessToken = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES as any,
  })

  return { accessToken }
}

// ── Revocar refresh token (logout) ───────────────────
export async function revokeRefreshToken(token: string): Promise<void> {
  await pool.execute(`DELETE FROM refresh_tokens WHERE token = ?`, [token])
}
