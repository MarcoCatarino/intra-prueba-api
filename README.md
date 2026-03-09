# UPQROO Backend — Gestión de Documentos

## Setup rápido

```bash
# 1. Instalar dependencias
pnpm install

# 2. Copiar variables de entorno
cp .env.example .env
# → Editar .env con tus credenciales

# 3. Levantar MySQL con Docker
docker compose up -d db

# 4. Arrancar en desarrollo
pnpm dev
```

## Estructura
```
src/
  config/         env, db, passport, migrations
  middlewares/    ip, auth, upload, error
  modules/
    auth/         controller + service
    users/        controller + service
    documents/    controller + service
  routes/         auth, users, documents, index
  types/          interfaces y AppError
  utils/          logger, response helpers
  app.ts          Express app
  server.ts       Entry point
```

## Endpoints disponibles
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/v1/health | Health check |
| GET | /api/v1/auth/google | Iniciar OAuth Google |
| GET | /api/v1/auth/google/callback | Callback OAuth |
| POST | /api/v1/auth/refresh | Renovar token |
| POST | /api/v1/auth/logout | Cerrar sesión |
| GET | /api/v1/auth/me | Mi perfil |
| GET | /api/v1/users | Listar usuarios |
| GET | /api/v1/documents | Listar documentos |
| POST | /api/v1/documents | Subir PDF |
| GET | /api/v1/documents/:id | Ver/stream PDF |
| PUT | /api/v1/documents/:id | Actualizar metadata |
| DELETE | /api/v1/documents/:id | Eliminar documento |
