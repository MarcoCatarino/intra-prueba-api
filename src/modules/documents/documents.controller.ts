import { Response } from 'express'
import { AuthRequest, AppError } from '@types/index'
import { sendSuccess, sendError } from '@utils/response'
import * as documentsService from './documents.service'
import path from 'path'
import fs from 'fs'

export async function listDocuments(req: AuthRequest, res: Response): Promise<void> {
  const docs = await documentsService.findAccessible(req.user!)
  sendSuccess(res, docs, `${docs.length} documentos disponibles.`)
}

export async function uploadDocument(req: AuthRequest, res: Response): Promise<void> {
  if (!req.file) { sendError(res, 'Archivo PDF requerido.', 400); return }

  const doc = await documentsService.saveDocument(req.user!, req.file, req.body)
  sendSuccess(res, doc, 'Documento subido correctamente.', 201)
}

export async function getDocument(req: AuthRequest, res: Response): Promise<void> {
  const doc = await documentsService.findById(Number(req.params.id), req.user!)

  if (!fs.existsSync(doc.path)) {
    sendError(res, 'Archivo no encontrado en el servidor.', 404)
    return
  }

  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `inline; filename="${doc.originalName}"`)
  fs.createReadStream(doc.path).pipe(res)
}

export async function updateDocument(req: AuthRequest, res: Response): Promise<void> {
  const doc = await documentsService.updateMeta(Number(req.params.id), req.user!, req.body)
  sendSuccess(res, doc, 'Documento actualizado.')
}

export async function deleteDocument(req: AuthRequest, res: Response): Promise<void> {
  await documentsService.remove(Number(req.params.id), req.user!)
  sendSuccess(res, null, 'Documento eliminado.')
}
