# SPL — Estado ODD (`docs/ODD_STATE.md`)

- **Fase actual:** Fase 4 — Core del Negocio: Procesos A y B (**COMPLETADA**)
- **Avance global:** 85% (4 de 5 fases completadas y verificadas)
- **Rama Git:** `main`
- **Base de datos `bd_spl`:** Migrada y sembrada (`utf8mb4_unicode_ci`, 21 tablas)
- **Tests:** `AuthFase2Test` + `InventarioFase3Test` + `PrestamosFase4Test` → **18 passed (79 assertions)**

## Checklist por Fases

### Fase 0 — Planificación y Esquema Base
- [x] Completada y aprobada con los 3 ajustes.

### Fase 1 — Base, Memoria y Base de Datos
- [x] Completada y commiteada (`ba762c4`).

### Fase 2 — Autenticación, Seguridad, Spatie y Menú Dinámico
- [x] Completada y commiteada (`9adfd85`).

### Fase 3 — Gestión de Usuarios, Catálogos e Inventario
- [x] Completada y commiteada (`2b7e31b`).

### Fase 4 — Core del Negocio: Procesos A y B (COMPLETADA)
- [x] `PrestamoController`: solicitud multi-equipo (`1+` unidades `Disponible`), validación de `fecha_estimada_dev > now` y **solapamiento de fechas** en backend (`DB::transaction` + `lockForUpdate()`).
- [x] Aprobación (`Aprobado` / unidad → `Reservado`) con revalidación de disponibilidad/solapamiento y rechazo con `motivo_rechazo` obligatorio (`Rechazado`, unidades siguen `Disponible`).
- [x] `AuditoriaDevolucionController`: entrega física (`En curso` / unidad → `En uso` con `fecha_inic`) y devolución con **auditoría individual por unidad** (`Óptimo` → `Disponible`; `Con daños leves` / `Dañado` → `En mantenimiento` + préstamo `En revisión`; todas auditadas sin daños → `Finalizado`).
- [x] Vistas React/Inertia: `Prestamos/Solicitar.jsx`, `Prestamos/MisSolicitudes.jsx`, `Prestamos/Index.jsx`, `Prestamos/Show.jsx` con modales de confirmación, glosario único y modo claro/oscuro responsive.
- [x] Rutas protegidas con permisos Spatie y `MenuService` actualizado (`mis-prestamos` y `prestamos-admin` habilitados).
- [x] Registro automático en `bitacora_movimientos` (`solicitar`, `aprobar`, `rechazar`, `entregar`, `auditar`).
- [x] `npm run build` OK (`5.14s`) y `php artisan test` **18/18 OK (79 assertions)**.

### Fase 5 — Perfil, Bitácora, Respaldo SQL y Pulido UI/UX
- [ ] Perfil personal (ver datos, cambiar foto de perfil, cambiar contraseña y consultar movimientos propios).
- [ ] Bitácora global de movimientos para administrador (filtros por usuario, módulo, acción y rango de fechas).
- [ ] Respaldo `.sql` en `storage/app/backups/` usando `config('spl.backups.mysqldump_path')` (`MYSQLDUMP_PATH`).
- [ ] Revisión integral UI/UX con `gemini-frontend-design` y pruebas finales.

## Rutas Agregadas en Fase 4

- `GET /prestamos` (`prestamos.index`, `permission:prestamos.ver_todos`)
- `GET /prestamos/mis-solicitudes` (`prestamos.mis-solicitudes`, `permission:prestamos.ver_propios`)
- `GET /prestamos/solicitar` (`prestamos.create`, `permission:prestamos.solicitar`)
- `POST /prestamos` (`prestamos.store`, `permission:prestamos.solicitar`)
- `GET /prestamos/{prestamo}` (`prestamos.show`, dueño o `prestamos.ver_todos`)
- `POST /prestamos/{prestamo}/aprobar` (`prestamos.aprobar`, `permission:prestamos.aprobar`)
- `POST /prestamos/{prestamo}/rechazar` (`prestamos.rechazar`, `permission:prestamos.rechazar`)
- `POST /prestamos/{prestamo}/entregar` (`prestamos.entregar`, `permission:prestamos.entregar`)
- `POST /detalle-prestamos/{detalle}/auditar` (`detalle-prestamos.auditar`, `permission:auditorias.registrar`)

## Próximo Paso Exacto (al aprobar Fase 5)

Implementar **Fase 5**: `PerfilController` + `Perfil/Index.jsx`, `BitacoraController` + `Bitacora/Index.jsx`, `RespaldoController` + `Respaldos/Index.jsx` (con `Symfony\Component\Process\Process` y `MYSQLDUMP_PATH`), habilitar los 3 ítems finales en `MenuService` y realizar pulido final + suite de pruebas.
