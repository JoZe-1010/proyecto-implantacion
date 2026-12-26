# SPL — Estado ODD (`docs/ODD_STATE.md`)

- **Fase actual:** Fase 1 — Base, Memoria y Base de Datos (**COMPLETADA**)
- **Avance global:** 25% (1 de 5 fases de implementación completada y verificada)
- **Rama Git:** `main`
- **Base de datos `bd_spl`:** Migrada y sembrada (`utf8mb4` / `utf8mb4_unicode_ci`, 21 tablas creadas)

## Checklist por Fases

### Fase 0 — Planificación y Esquema Base
- [x] Plan maestro `docs/IMPLEMENTATION_PLAN.md` y script `database/sql/bd_spl_schema.sql`.
- [x] Ajuste de collation de `bd_spl` a `utf8mb4_unicode_ci`.
- [x] Aprobado por el usuario con los 3 ajustes (`SESSION_LIFETIME=30`, validación de solapamiento de fechas en Proceso A, `MYSQLDUMP_PATH` en `.env`).

### Fase 1 — Base, Memoria y Base de Datos (COMPLETADA)
- [x] Laravel `11.57.2` + Jetstream `v5.5.3` (Fortify) + Spatie Permission `6.25.0` + Ziggy `v2.7.0`.
- [x] Frontend React `19.1.0` + `@inertiajs/react` + Vite `6.4.6` + Tailwind CSS `4.1.8` + `lucide-react`.
- [x] `.env` y `.env.example` configurados (`bd_spl`, `APP_LOCALE=es`, `APP_TIMEZONE=America/Caracas`, `SESSION_LIFETIME=30`, `MYSQLDUMP_PATH`).
- [x] `config/spl.php`, `config/database.php` (`utf8mb4_unicode_ci`), `config/auth.php` (`App\Models\Usuario`), `config/permission.php` (`App\Models\Role`).
- [x] `storage/app/backups/.gitkeep` creado y `php artisan storage:link` ejecutado.
- [x] 14 migraciones creadas y ejecutadas (`12` dominio + soporte Laravel + Spatie `permission` con FK `role_id -> roles.id_rol`).
- [x] 12 modelos Eloquent creados con PK/FK personalizadas y relaciones.
- [x] 3 seeders ejecutados (`RoleAndPermissionSeeder`: 3 roles, 34 permisos, 44 asignaciones; `UsuarioSeeder`: 3 usuarios `USR-001..003`; `CatalogoSeeder`: 3 categorías, 3 marcas, 3 modelos, 3 equipos `EQP-001..003`, 5 unidades físicas).
- [x] Vista inicial Inertia `Welcome.jsx` con selector de modo claro/oscuro.
- [x] `php artisan migrate:fresh --seed` verificado sin errores.

### Fase 2 — Autenticación, Seguridad, Spatie y Menú Dinámico
- [ ] Login exclusivo con cédula numérica + contraseña.
- [ ] Generación automática de contraseña temporal al crear usuarios.
- [ ] Middleware `must_change_password` (redirección obligatoria en primer ingreso).
- [ ] Menú dinámico alimentado por permisos de Spatie + protección de rutas en backend.
- [ ] Hook `useInactivityLogout` (aviso 2:30 min, cierre 3:00 min).

### Fase 3 — Gestión de Usuarios, Catálogos e Inventario
- [ ] Pendiente.

### Fase 4 — Core del Negocio (Procesos A y B)
- [ ] Pendiente (incluirá validación de solapamiento de fechas + estado físico).

### Fase 5 — Perfil, Bitácora, Respaldo SQL y Pulido UI/UX
- [ ] Pendiente (incluirá `mysqldump` leyendo `config('spl.backups.mysqldump_path')`).

## Archivos Clave Creados / Modificados en Fase 1

- Backend/config: `composer.json`, `bootstrap/app.php`, `config/spl.php`, `config/database.php`, `config/auth.php`, `config/permission.php`, `app/Http/Middleware/HandleInertiaRequests.php`, `routes/web.php`, `.env.example`, `.gitignore`.
- Modelos (12): `Role`, `Usuario`, `Categoria`, `Marca`, `Modelo`, `Equipo`, `EquipoDetallado`, `Prestamo`, `DetallePrestamo`, `AuditoriaDevolucion`, `BitacoraMovimiento`, `RespaldoBd`.
- Migraciones (14): `2026_01_01_000001_create_roles_table.php` … `2026_01_01_000014_create_permission_tables.php`.
- Seeders (4): `DatabaseSeeder`, `RoleAndPermissionSeeder`, `UsuarioSeeder`, `CatalogoSeeder`.
- Frontend: `package.json`, `vite.config.js`, `resources/css/app.css`, `resources/views/app.blade.php`, `resources/js/app.jsx`, `resources/js/Pages/Welcome.jsx`.
- SQL & Docs: `database/sql/bd_spl_schema.sql`, `docs/IMPLEMENTATION_PLAN.md`, `docs/MEMORY.md`, `docs/ODD_STATE.md`.

## Rutas Registradas

- `GET /` (`home`) → `Inertia::render('Welcome')`.

## Próximo Paso Exacto (al aprobar Fase 2)

Implementar **Fase 2**: login exclusivo con `cedula`, middleware `EnsurePasswordChanged`, layout autenticado con sidebar dinámico basado en Spatie, hook de inactividad de 3 minutos y `BitacoraService` para registrar inicios/cierres de sesión.
