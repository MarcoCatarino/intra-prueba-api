import { Router } from 'express'
import * as usersController from '@modules/users/users.controller'
import { authMiddleware, requireRole } from '@middlewares/auth.middleware'

const router = Router()

// Todas las rutas requieren autenticación
router.use(authMiddleware)

// Mi perfil
router.get('/me', usersController.getMe)

// Solo secretarías y planeación pueden gestionar usuarios
router.get('/',
  requireRole('secretaria_academica', 'secretaria_administrativa', 'planeacion'),
  usersController.getUsers
)

router.get('/:id',
  requireRole('secretaria_academica', 'secretaria_administrativa', 'planeacion'),
  usersController.getUserById
)

router.put('/:id',
  requireRole('secretaria_academica', 'secretaria_administrativa', 'planeacion'),
  usersController.updateUser
)

router.delete('/:id',
  requireRole('secretaria_academica', 'secretaria_administrativa', 'planeacion'),
  usersController.deactivateUser
)

export default router
