import { Request } from 'express'

// ─────────────────────────────────────────────
//  Roles del sistema
// ─────────────────────────────────────────────
export type RoleName =
  | 'secretaria_academica'
  | 'secretaria_administrativa'
  | 'planeacion'
  | 'vinculacion'
  | 'profesor'
  | 'alumno'

// ─────────────────────────────────────────────
//  Acciones CRUD
// ─────────────────────────────────────────────
export type Action = 'view' | 'upload' | 'edit' | 'delete'

// ─────────────────────────────────────────────
//  Usuario autenticado (payload del JWT)
// ─────────────────────────────────────────────
export interface JwtPayload {
  sub: number          // user id
  email: string
  name: string
  role: RoleName
  deptId: number
  iat?: number
  exp?: number
}

// ─────────────────────────────────────────────
//  Request extendido con usuario
// ─────────────────────────────────────────────
export interface AuthRequest extends Request {
  user?: JwtPayload
}

// ─────────────────────────────────────────────
//  Usuario en base de datos
// ─────────────────────────────────────────────
export interface User {
  id: number
  email: string
  name: string
  roleId: number
  roleName: RoleName
  deptId: number
  deptName: string
  active: boolean
  createdAt: Date
}

// ─────────────────────────────────────────────
//  Documento
// ─────────────────────────────────────────────
export interface Document {
  id: number
  name: string
  originalName: string
  path: string
  mimeType: string
  sizeBytes: number
  ownerId: number
  deptId: number
  createdAt: Date
  updatedAt: Date
}

// ─────────────────────────────────────────────
//  Respuesta estándar de la API
// ─────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  ok: boolean
  message: string
  data?: T
  errors?: unknown
}

// ─────────────────────────────────────────────
//  Error de aplicación tipado
// ─────────────────────────────────────────────
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly errors?: unknown
  ) {
    super(message)
    this.name = 'AppError'
  }
}
