import { pool } from '@config/db'
import { env } from '@config/env'
import { JwtPayload, Document, AppError } from '@types/index'
import path from 'path'
import fs from 'fs'

// Construye la ruta de carpeta según el rol/departamento del usuario
export function buildStoragePath(user: JwtPayload): string {
  switch (user.role) {
    case 'alumno':
      return path.join(env.STORAGE_ROOT, 'alumnos', 'compartido')
    case 'profesor':
      return path.join(env.STORAGE_ROOT, 'profesores', String(user.sub))
    default:
      return path.join(env.STORAGE_ROOT, 'departamentos', String(user.deptId))
  }
}

export async function findAccessible(user: JwtPayload): Promise<Document[]> {
  // TODO (Fase 6): Filtrar por permisos de la tabla document_access
  const [rows] = await pool.execute<any[]>(
    `SELECT d.* FROM documents d
     JOIN document_access da ON da.doc_id = d.id
     WHERE da.role_id = (SELECT id FROM roles WHERE name = ?)
     ORDER BY d.created_at DESC`,
    [user.role]
  )
  return rows as Document[]
}

export async function findById(id: number, user: JwtPayload): Promise<Document> {
  const [rows] = await pool.execute<any[]>(
    `SELECT d.* FROM documents d
     JOIN document_access da ON da.doc_id = d.id
     WHERE d.id = ? AND da.role_id = (SELECT id FROM roles WHERE name = ?) AND da.action = 'view'`,
    [id, user.role]
  )
  if (!rows[0]) throw new AppError(403, 'No tienes acceso a este documento.')
  return rows[0] as Document
}

export async function saveDocument(
  user: JwtPayload,
  file: Express.Multer.File,
  meta: { name?: string }
): Promise<Document> {
  if (user.role === 'alumno') throw new AppError(403, 'Los alumnos no pueden subir documentos.')

  const destDir = buildStoragePath(user)
  fs.mkdirSync(destDir, { recursive: true })

  const finalPath = path.join(destDir, file.filename)
  fs.renameSync(file.path, finalPath)  // mueve del /tmp al directorio definitivo

  const [result] = await pool.execute<any>(
    `INSERT INTO documents (name, original_name, path, mime_type, size_bytes, owner_id, dept_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [meta.name ?? file.originalname, file.originalname, finalPath, file.mimetype, file.size, user.sub, user.deptId]
  )

  // Dar acceso al rol del dueño por defecto
  await pool.execute(
    `INSERT INTO document_access (doc_id, role_id, action)
     SELECT ?, id, 'view' FROM roles WHERE name = ?`,
    [result.insertId, user.role]
  )

  return (await findById(result.insertId, user))
}

export async function updateMeta(
  id: number,
  user: JwtPayload,
  data: { name?: string }
): Promise<Document> {
  const [rows] = await pool.execute<any[]>(
    'SELECT * FROM documents WHERE id = ? AND owner_id = ?',
    [id, user.sub]
  )
  if (!rows[0]) throw new AppError(403, 'No puedes editar este documento.')

  await pool.execute('UPDATE documents SET name = ? WHERE id = ?', [data.name, id])
  return findById(id, user)
}

export async function remove(id: number, user: JwtPayload): Promise<void> {
  const [rows] = await pool.execute<any[]>(
    'SELECT * FROM documents WHERE id = ? AND owner_id = ?',
    [id, user.sub]
  )
  if (!rows[0]) throw new AppError(403, 'No puedes eliminar este documento.')

  // Eliminar archivo físico
  if (fs.existsSync(rows[0].path)) fs.unlinkSync(rows[0].path)

  await pool.execute('DELETE FROM document_access WHERE doc_id = ?', [id])
  await pool.execute('DELETE FROM documents WHERE id = ?', [id])
}
