# SPL — Estado ODD (`docs/ODD_STATE.md`)

- **Fase actual:** Fase 2 — Autenticación, Seguridad, Spatie y Menú Dinámico (**COMPLETADA**)
- **Avance global:** 45% (2 de 5 fases completadas y verificadas)
- **Rama Git:** `main`
- **Base de datos `bd_spl`:** Migrada y sembrada (`utf8mb4_unicode_ci`, 21 tablas)
- **Tests:** `tests/Feature/AuthFase2Test.php` → **6 passed (24 assertions)**

## Checklist por Fases

### Fase 0 — Planificación y Esquema Base
- [x] Completada y aprobada con los 3 ajustes.

### Fase 1 — Base, Memoria y Base de Datos
- [x] Completada y commiteada (`ba762c4`).

### Fase 2 — Autenticación, Seguridad, Spatie y Menú Dinámico (COMPLETADA)
- [x] Paquete `inertiajs/inertia-laravel` `v2.0.28` instalado.
- [x] Servicios creados: `BitacoraService`, `CredentialService`, `MenuService`.
- [x] Middleware `EnsurePasswordChanged` (`password.changed`) + aliases Spatie (`role`, `permission`, `role_or_permission`).
- [x] Login exclusivo por `cedula` numérica + contraseña (`AuthenticatedSessionController`, `Auth/Login.jsx`), validando cuenta activa y registrando `inicio_sesion` / `cierre_sesion` / `cierre_inactividad` en `bitacora_movimientos`.
- [x] Cambio obligatorio de contraseña en primer ingreso (`ForcePasswordChangeController`, `Auth/ForcePasswordChange.jsx`).
- [x] Menú lateral dinámico alimentado por permisos de Spatie (`auth.menu` en `HandleInertiaRequests` + `AuthenticatedLayout.jsx`).
- [x] Hook `useInactivityLogout` (advertencia a los 2:30 min con cuenta regresiva de 30 s, cierre automático a los 3:00 min; respaldo `SESSION_LIFETIME=30`).
- [x] Componentes reutilizables: `ThemeToggle.jsx`, `ConfirmModal.jsx`.
- [x] `DashboardController` + `Dashboard.jsx` con métricas reales de `bd_spl` y lista de permisos efectivos.
- [x] `Welcome.jsx` actualizado con CTA hacia `/login` o `/dashboard`.
- [x] `npm run build` OK (`5.25s`) y `AuthFase2Test` 6/6 OK (`1.16s`).

### Fase 3 — Gestión de Usuarios, Catálogos e Inventario
- [ ] CRUD de usuarios (con generación automática de código `USR-` y contraseña temporal, y asignación de permisos granulares Spatie).
- [ ] CRUD de categorías, marcas y modelos.
- [ ] CRUD de equipos (`EQP-`) y unidades físicas (`equipos_detallados` `EQP-XXX-NN`).
- [ ] Carga de fotos desde el equipo con validación y vista previa.
- [ ] Modales de confirmación en acciones críticas/destructivas.

### Fase 4 — Core del Negocio (Procesos A y B)
- [ ] Pendiente (validación de solapamiento de fechas + estado físico).

### Fase 5 — Perfil, Bitácora, Respaldo SQL y Pulido UI/UX
- [ ] Pendiente.

## Rutas Registradas

- `GET /` (`home`)
- `GET /login` (`login`), `POST /login` (`login.store`)
- `POST /logout` (`logout`)
- `GET /password/change-required` (`password.change-required`), `PUT /password/change-required` (`password.change-required.update`)
- `GET /dashboard` (`dashboard`, middleware `auth`, `password.changed`, `permission:dashboard.ver`)

## Próximo Paso Exacto (al aprobar Fase 3)

Implementar **Fase 3**: CRUD completo de usuarios (con `CredentialService` y asignación de permisos Spatie), categorías, marcas, modelos, equipos y unidades físicas (`equipos_detallados`), carga de fotos en `storage/app/public/` y actualización dinámica de los ítems de `MenuService`.
