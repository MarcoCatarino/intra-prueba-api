import 'dotenv/config'
import app from './app'
import { env } from '@config/env'
import { connectDB } from '@config/db'
import { logger } from '@utils/logger'
import fs from 'fs'
import path from 'path'

async function bootstrap() {
  // 1. Crear carpetas de almacenamiento si no existen
  const storageDirs = [
    path.join(env.STORAGE_ROOT, 'tmp'),
    path.join(env.STORAGE_ROOT, 'alumnos', 'compartido'),
    path.join(env.STORAGE_ROOT, 'profesores'),
    path.join(env.STORAGE_ROOT, 'departamentos'),
  ]
  storageDirs.forEach((dir) => fs.mkdirSync(dir, { recursive: true }))
  logger.info('📁  Directorios de almacenamiento verificados.')

  // 2. Conectar base de datos
  await connectDB()

  // 3. Arrancar servidor
  app.listen(env.PORT, () => {
    logger.info(`🚀  Servidor corriendo en http://localhost:${env.PORT}${env.API_PREFIX}`)
    logger.info(`🌍  Entorno: ${env.NODE_ENV}`)
  })
}

bootstrap().catch((err) => {
  console.error('Error al iniciar el servidor:', err)
  process.exit(1)
})
