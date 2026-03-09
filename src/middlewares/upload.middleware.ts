import multer from 'multer'
import path from 'path'
import { env } from '@config/env'

// Almacenamiento temporal — el controller mueve el archivo al path definitivo
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(env.STORAGE_ROOT, 'tmp'))
  },
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, `${unique}${ext}`)
  },
})

function fileFilter(
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void {
  const allowedMimes = ['application/pdf']
  const allowedExts = ['.pdf']
  const ext = path.extname(file.originalname).toLowerCase()

  if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
    cb(null, true)
  } else {
    cb(new Error('Solo se permiten archivos PDF.'))
  }
}

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024,
  },
})
