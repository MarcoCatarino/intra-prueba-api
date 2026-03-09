import { Router } from 'express'
import * as documentsController from '@modules/documents/documents.controller'
import { authMiddleware, requireRole } from '@middlewares/auth.middleware'
import { uploadMiddleware } from '@middlewares/upload.middleware'

const router = Router()

router.use(authMiddleware)

// Todos los roles autenticados pueden ver documentos (filtrado por permisos en el service)
router.get('/', documentsController.listDocuments)
router.get('/:id', documentsController.getDocument)

// Subir: todos excepto alumnos (el service hace la validación final)
router.post('/',
  requireRole('secretaria_academica', 'secretaria_administrativa', 'planeacion', 'vinculacion', 'profesor'),
  uploadMiddleware.single('file'),
  documentsController.uploadDocument
)

// Editar y eliminar: solo secretarías, planeación, vinculación y profesores (dueños)
router.put('/:id',
  requireRole('secretaria_academica', 'secretaria_administrativa', 'planeacion', 'vinculacion', 'profesor'),
  documentsController.updateDocument
)

router.delete('/:id',
  requireRole('secretaria_academica', 'secretaria_administrativa', 'planeacion', 'vinculacion', 'profesor'),
  documentsController.deleteDocument
)

export default router
