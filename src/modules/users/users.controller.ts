import { Response } from 'express'
import { AuthRequest } from '@types/index'
import { sendSuccess, sendError } from '@utils/response'
import * as usersService from './users.service'

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  sendSuccess(res, req.user, 'Perfil del usuario.')
}

export async function getUsers(_req: AuthRequest, res: Response): Promise<void> {
  const users = await usersService.findAll()
  sendSuccess(res, users, `${users.length} usuarios encontrados.`)
}

export async function getUserById(req: AuthRequest, res: Response): Promise<void> {
  const user = await usersService.findById(Number(req.params.id))
  if (!user) { sendError(res, 'Usuario no encontrado.', 404); return }
  sendSuccess(res, user)
}

export async function updateUser(req: AuthRequest, res: Response): Promise<void> {
  const updated = await usersService.update(Number(req.params.id), req.body)
  sendSuccess(res, updated, 'Usuario actualizado.')
}

export async function deactivateUser(req: AuthRequest, res: Response): Promise<void> {
  await usersService.deactivate(Number(req.params.id))
  sendSuccess(res, null, 'Usuario desactivado.')
}
