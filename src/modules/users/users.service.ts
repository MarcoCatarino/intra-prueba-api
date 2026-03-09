import { pool } from '@config/db'
import { User, AppError } from '@types/index'

const BASE_QUERY = `
  SELECT u.id, u.email, u.name, u.active, u.created_at,
         r.id AS role_id, r.name AS role_name,
         d.id AS dept_id, d.name AS dept_name
  FROM users u
  JOIN roles r ON r.id = u.role_id
  JOIN departments d ON d.id = u.dept_id
`

function mapRow(row: any): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    roleId: row.role_id,
    roleName: row.role_name,
    deptId: row.dept_id,
    deptName: row.dept_name,
    active: !!row.active,
    createdAt: row.created_at,
  }
}

export async function findAll(): Promise<User[]> {
  const [rows] = await pool.execute<any[]>(BASE_QUERY + ' ORDER BY u.name')
  return rows.map(mapRow)
}

export async function findById(id: number): Promise<User | null> {
  const [rows] = await pool.execute<any[]>(BASE_QUERY + ' WHERE u.id = ?', [id])
  return rows[0] ? mapRow(rows[0]) : null
}

export async function update(id: number, data: Partial<{ roleId: number; deptId: number; active: boolean }>): Promise<User> {
  const fields: string[] = []
  const values: unknown[] = []

  if (data.roleId !== undefined) { fields.push('role_id = ?'); values.push(data.roleId) }
  if (data.deptId !== undefined) { fields.push('dept_id = ?'); values.push(data.deptId) }
  if (data.active !== undefined) { fields.push('active = ?'); values.push(data.active ? 1 : 0) }

  if (!fields.length) throw new AppError(400, 'Nada que actualizar.')

  values.push(id)
  await pool.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values)

  const user = await findById(id)
  if (!user) throw new AppError(404, 'Usuario no encontrado.')
  return user
}

export async function deactivate(id: number): Promise<void> {
  await pool.execute('UPDATE users SET active = 0 WHERE id = ?', [id])
}
