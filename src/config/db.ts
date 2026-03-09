import mysql from 'mysql2/promise'
import { env } from '@config/env'
import { logger } from '@utils/logger'

export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+00:00',
})

export async function connectDB(): Promise<void> {
  try {
    const conn = await pool.getConnection()
    logger.info(`✅  MySQL conectado → ${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}`)
    conn.release()
  } catch (error) {
    logger.error('❌  No se pudo conectar a MySQL:', error)
    process.exit(1)
  }
}
