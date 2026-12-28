# SPL — Estado ODD (`docs/ODD_STATE.md`)

- **Fase actual:** Fase 5 — Perfil, Bitácora, Respaldo SQL y Pulido UI/UX (**COMPLETADA**)
- **Avance global:** **100%** (5 de 5 fases completadas y verificadas)
- **Rama Git:** `main`
- **Base de datos `bd_spl`:** Migrada y sembrada (`utf8mb4_unicode_ci`, 21 tablas)
- **Tests:** `AuthFase2Test` + `InventarioFase3Test` + `PrestamosFase4Test` + `SistemaFase5Test` + `MantenimientoYEdicionTest` → **32 passed (164 assertions)**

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

## Ciclo de Correcciones Post-Entrega (`odd/tasks/correcciones-ux-inventario-respaldos.md`)

### Sub-paso 1 — Auth, Caché, UX Writing, Toasts y Validaciones en Español (COMPLETADO — `bfa387a`)
- [x] `/` redirige a `/login` (invitado) o `/dashboard` (autenticado).
- [x] Middleware `PreventBackHistory` (`no.cache`) aplicado a todas las rutas `auth` para bloquear caché al usar botón Atrás tras logout.
- [x] Tarjeta de permisos técnicos retirada de `Dashboard.jsx`; etiquetas amigables en español (`PERMISSION_LABELS`) en `Usuarios/Index.jsx`.
- [x] UX Writing limpio sin jerga interna en `Login.jsx`, `ForcePasswordChange.jsx`, `Dashboard.jsx`, `Perfil/Index.jsx` y `Usuarios/Index.jsx`.
- [x] `PasswordInput.jsx` con visibilidad individual por campo; eliminado checkbox global "Mostrar contraseñas" en `ForcePasswordChange.jsx` y `Perfil/Index.jsx`.
- [x] Notificaciones temporales (toast auto-cierre a los 5 s + cierre manual) en `AuthenticatedLayout.jsx`.
- [x] `lang/es/validation.php` + mensajes explícitos + checklist visual de requisitos de seguridad junto a **Nueva contraseña**.
- [x] Verificado: `npm run build` OK (`6.83s`) y `AuthFase2Test` + `ExampleTest` → **10 passed (49 assertions)**.

### Sub-paso 2 — Inventario, Stock Inicial y Respaldo SQL (COMPLETADO)
- [x] Selectores dependientes **Marca / Modelo** + mini-modales de creación rápida en `Equipos/Index.jsx` (vía JSON en `MarcaController` y `ModeloController`, sin perder el formulario).
- [x] **Stock inicial** al registrar equipo en `EquipoController::store` (generación automática en `equipos_detallados` con prefijo `EQP-` dentro de `DB::transaction`).
- [x] Corrección de `mysqldump` en Windows (`SystemRoot`, `WINDIR`, `PATH`, `TEMP`, `TMP`, `COMSPEC`, `SystemDrive`, `PATHEXT`, `--protocol=TCP --host=127.0.0.1` y puerto configurado) + UX writing limpio en `Respaldos/Index.jsx`.
- [x] Suite completa verificada: `npm run build` OK (`7.14s`) y `php artisan test` → **28 passed (140 assertions)** en `5.23s` (incluye respaldo SQL real con `mysqldump`).

### Sub-paso 3 — Modales Responsive, Módulo Mantenimiento y Edición Alineada de Equipos (COMPLETADO)
- [x] Migración `2026_12_28_000001_add_de_baja_and_mantenimiento_permissions.php` ejecutada (`De baja` en `equipos_detallados.est_disponib`, permisos `mantenimiento.ver` y `mantenimiento.resolver` en Spatie).
- [x] `MantenimientoController` + `Mantenimiento/Index.jsx` + ruta `/mantenimiento` + ítem dinámico en `MenuService` (`Wrench` icon). Cierre automático `En revisión` → `Finalizado` al resolver mantenimiento (reparada o baja definitiva).
- [x] `EquipoController::index/update` + `Equipos/Index.jsx` alineados con Categoría, Marca, Modelo (con alta rápida), opción `actualizar_modelo_unidades` y `stock_adicional` sin duplicar códigos `EQP-`.
- [x] Modales responsive de 3 zonas (`header` fijo, `body` `min-h-0 flex-1 overflow-y-auto overscroll-contain`, `footer` fijo, `max-h-[calc(100dvh-1.5rem)] sm:max-h-[90dvh]`) aplicados en `Usuarios/Index.jsx`, `Equipos/Index.jsx`, `Equipos/Detalle.jsx`, `Mantenimiento/Index.jsx` y `Prestamos/Show.jsx`.
- [x] `npm run build` OK (`9.94s`) y `php artisan test` → **32 passed (164 assertions)** en `8.54s`.
- [ ] Pendiente: verificación visual interactiva en Chrome (`373x501` y `390x844`) — Chrome no tenía remote debugging habilitado.
