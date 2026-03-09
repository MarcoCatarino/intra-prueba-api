-- ─────────────────────────────────────────────────────────────
--  INTRANET UPQROO — Schema inicial
--  Ejecutar en orden. Docker lo corre automáticamente al crear el contenedor.
-- ─────────────────────────────────────────────────────────────

SET FOREIGN_KEY_CHECKS = 0;

-- ── Roles ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS roles (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(50) NOT NULL UNIQUE,   -- 'secretaria_academica', 'profesor', etc.
  label      VARCHAR(100) NOT NULL,          -- Nombre legible
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO roles (name, label) VALUES
  ('secretaria_academica',      'Secretaría Académica'),
  ('secretaria_administrativa', 'Secretaría Administrativa'),
  ('planeacion',                'Secretaría de Planeación'),
  ('vinculacion',               'Dirección de Vinculación'),
  ('profesor',                  'Profesor'),
  ('alumno',                    'Alumno');

-- ── Departamentos ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS departments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(150) NOT NULL,
  parent_id  INT NULL REFERENCES departments(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO departments (id, name, parent_id) VALUES
  (1,  'Secretaría Académica', NULL),
  (2,  'Ing. Biotecnología', 1),
  (3,  'Ing. Tecnologías de la Información', 1),
  (4,  'Lic. Terapia Física', 1),
  (5,  'Ing. Biomédica', 1),
  (6,  'Ing. Financiera', 1),
  (7,  'Lic. Administración', 1),
  (8,  'Servicio Escolar', 1),
  (9,  'Secretaría Administrativa', NULL),
  (10, 'Recursos Financieros', 9),
  (11, 'Recursos Humanos', 9),
  (12, 'Recursos Materiales', 9),
  (13, 'Servicios Generales', 9),
  (14, 'Planeación', NULL),
  (15, 'Calidad', 14),
  (16, 'Sistemas Informáticos', 14),
  (17, 'Evaluación y Estadística', 14),
  (18, 'Vinculación', NULL),
  (19, 'Gestión Empresarial', 18),
  (20, 'Prensa y Difusión', 18),
  (21, 'Cultura y Deporte', 18),
  (22, 'Profesores', NULL),
  (23, 'Alumnos', NULL);

-- ── Usuarios ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  email      VARCHAR(150) NOT NULL UNIQUE,
  name       VARCHAR(200) NOT NULL,
  role_id    INT NOT NULL REFERENCES roles(id),
  dept_id    INT NOT NULL REFERENCES departments(id),
  active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seeds de usuarios institucionales
INSERT IGNORE INTO users (email, name, role_id, dept_id) VALUES
  ('secretaria.academica@upqroo.edu.mx',  'Secretario Académico',           1, 1),
  ('maria.vidal@upqroo.edu.mx',           'María Vidal',                    1, 1),
  ('ing.biotecnologia@upqroo.edu.mx',     'Dir. Ing. Biotecnología',        1, 2),
  ('ing.software@upqroo.edu.mx',          'Dir. Ing. TI e Innovación',      1, 3),
  ('lic.terapiafisica@upqroo.edu.mx',     'Dir. Lic. Terapia Física',       1, 4),
  ('ing.biomedica@upqroo.edu.mx',         'Dir. Ing. Biomédica',            1, 5),
  ('ing.financiera@upqroo.edu.mx',        'Dir. Ing. Financiera',           1, 6),
  ('lic.gestion@upqroo.edu.mx',           'Dir. Lic. Administración',       1, 7),
  ('serv.escolares@upqroo.edu.mx',        'Jefa Servicio Escolar',          1, 8),
  ('sec.admin@upqroo.edu.mx',             'Secretaria Administrativa',      2, 9),
  ('rec.financieros@upqroo.edu.mx',       'Jefe Recursos Financieros',      2, 10),
  ('rec.humanos@upqroo.edu.mx',           'Jefa Recursos Humanos',          2, 11),
  ('rec.materiales@upqroo.edu.mx',        'Jefe Recursos Materiales',       2, 12),
  ('serv.generales@upqroo.edu.mx',        'Encarg. Servicios Generales',    2, 13),
  ('planeacion@upqroo.edu.mx',            'Directora de Planeación',        3, 14),
  ('calidad@upqroo.edu.mx',               'Encarg. Calidad',                3, 15),
  ('sistemas@upqroo.edu.mx',              'Jefe Sistemas Informáticos',     3, 16),
  ('estadistica@upqroo.edu.mx',           'Encarg. Evaluación/Estadística', 3, 17),
  ('vinculacion@upqroo.edu.mx',           'Directora Vinculación',          4, 18),
  ('gestionempresarial@upqroo.edu.mx',    'Jefa Gestión Empresarial',       4, 19),
  ('prensaydifusion@upqroo.edu.mx',       'Jefe Prensa y Difusión',         4, 20),
  ('coordinaciondeportiva@upqroo.edu.mx', 'Jefe Cultura y Deporte',         4, 21),
  -- Profesores de ejemplo
  ('manuel.flores@upqroo.edu.mx',         'Manuel Alejandro Flores Barrera',5, 22),
  ('vtuz@upqroo.edu.mx',                  'Victor Alonso Tuz Contreras',    5, 22),
  ('lgarza@upqroo.edu.mx',                'Luis Akatzin Garza Marquez',     5, 22),
  -- Alumnos de ejemplo
  ('202200467@upqroo.edu.mx',             'Marco Arturo Hernandez Catarino',6, 23),
  ('202100084@upqroo.edu.mx',             'Vanesa del Rosario Balam Benitez',6, 23),
  ('202500079@upqroo.edu.mx',             'Aaron Fermin Martinez',           6, 23);

-- ── Permisos por rol ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS permissions (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT NOT NULL REFERENCES roles(id),
  action  ENUM('view','upload','edit','delete') NOT NULL,
  UNIQUE KEY uq_role_action (role_id, action)
);

INSERT IGNORE INTO permissions (role_id, action) VALUES
  -- Secretaría Académica: CRUD completo
  (1,'view'),(1,'upload'),(1,'edit'),(1,'delete'),
  -- Secretaría Administrativa: CRUD completo
  (2,'view'),(2,'upload'),(2,'edit'),(2,'delete'),
  -- Planeación: CRUD completo
  (3,'view'),(3,'upload'),(3,'edit'),(3,'delete'),
  -- Vinculación: CRUD completo
  (4,'view'),(4,'upload'),(4,'edit'),(4,'delete'),
  -- Profesores: ver y subir
  (5,'view'),(5,'upload'),
  -- Alumnos: solo ver
  (6,'view');

-- ── Documentos ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  path          TEXT NOT NULL,
  mime_type     VARCHAR(100) NOT NULL DEFAULT 'application/pdf',
  size_bytes    INT NOT NULL,
  owner_id      INT NOT NULL REFERENCES users(id),
  dept_id       INT NOT NULL REFERENCES departments(id),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Control de acceso a documentos ───────────────────────────
CREATE TABLE IF NOT EXISTS document_access (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  doc_id  INT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  role_id INT NOT NULL REFERENCES roles(id),
  action  ENUM('view','upload','edit','delete') NOT NULL,
  UNIQUE KEY uq_doc_role_action (doc_id, role_id, action)
);

-- ── Refresh tokens ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  token      TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Audit logs ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT REFERENCES users(id),
  action     VARCHAR(50) NOT NULL,
  doc_id     INT NULL REFERENCES documents(id),
  ip         VARCHAR(50),
  details    JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

SET FOREIGN_KEY_CHECKS = 1;
