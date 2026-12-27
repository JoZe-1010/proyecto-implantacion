# SPL — Estado ODD (`docs/ODD_STATE.md`)

- **Fase actual:** Fase 5 — Perfil, Bitácora, Respaldo SQL y Pulido UI/UX (**COMPLETADA**)
- **Avance global:** **100%** (5 de 5 fases completadas y verificadas)
- **Rama Git:** `main`
- **Base de datos `bd_spl`:** Migrada y sembrada (`utf8mb4_unicode_ci`, 21 tablas)
- **Tests:** `AuthFase2Test` + `InventarioFase3Test` + `PrestamosFase4Test` + `SistemaFase5Test` → **22 passed (105 assertions)**

## Checklist por Fases

### Fase 0 — Planificación y Esquema Base
- [x] Completada y aprobada con los 3 ajustes.

### Fase 1 — Base, Memoria y Base de Datos
- [x] Completada y commiteada (`ba762c4`).

### Fase 2 — Autenticación, Seguridad, Spatie y Menú Dinámico
- [x] Completada y commiteada (`9adfd85`).

### Fase 3 — Gestión de Usuarios, Catálogos e Inventario
- [x] Completada y commiteada (`2b7e31b`).

### Fase 4 — Core del Negocio: Procesos A y B
- [x] Completada y commiteada (`e1d9f02`).

### Fase 5 — Perfil, Bitácora, Respaldo SQL y Pulido UI/UX (COMPLETADA)
- [x] `PerfilController` + `Perfil/Index.jsx`: datos personales, carga/actualización de `foto_perfil` (reflejada también en el header de `AuthenticatedLayout.jsx`), cambio de contraseña y consulta de movimientos propios recientes.
- [x] `BitacoraController` + `Bitacora/Index.jsx`: bitácora global paginada con filtros por usuario, módulo, acción y rango de fechas (`desde`/`hasta`).
- [x] `RespaldoController` + `Respaldos/Index.jsx`: generación de respaldos `.sql` con `Symfony\Component\Process\Process` y `MYSQLDUMP_PATH` configurable en `.env`, guardados en `storage/app/backups/` y descarga segura con validación `realpath`.
- [x] Todos los ítems de `MenuService` habilitados dinámicamente (`available: true`).
- [x] Glosario único, modales de confirmación en acciones críticas y modo claro/oscuro responsive verificados.
- [x] `npm run build` OK (`5.37s`) y `php artisan test` **22/22 OK (105 assertions)** (incluye respaldo SQL real con `mysqldump`).

## Rutas Agregadas en Fase 5

- `GET /perfil` (`perfil.index`, `permission:perfil.gestionar`)
- `PUT /perfil/foto` (`perfil.foto`, `permission:perfil.gestionar`)
- `PUT /perfil/password` (`perfil.password`, `permission:perfil.gestionar`)
- `GET /bitacora` (`bitacora.index`, `permission:bitacora.ver_global`)
- `GET /respaldos` (`respaldos.index`, `permission:respaldos.ver`)
- `POST /respaldos` (`respaldos.store`, `permission:respaldos.generar`)
- `GET /respaldos/{respaldo}/descargar` (`respaldos.descargar`, `permission:respaldos.descargar`)

## Estado Final

Todas las fases planificadas (0 a 5) de **SPL (Sistema de Préstamo del Laboratorio)** están implementadas, probadas y commiteadas en `main`.
