# SPL — Estado ODD (`docs/ODD_STATE.md`)

- **Fase actual:** Fase 3 — Gestión de Usuarios, Catálogos e Inventario (**COMPLETADA**)
- **Avance global:** 65% (3 de 5 fases completadas y verificadas)
- **Rama Git:** `main`
- **Base de datos `bd_spl`:** Migrada y sembrada (`utf8mb4_unicode_ci`, 21 tablas)
- **Tests:** `AuthFase2Test` + `InventarioFase3Test` → **11 passed (41 assertions)**

## Checklist por Fases

### Fase 0 — Planificación y Esquema Base
- [x] Completada y aprobada con los 3 ajustes.

### Fase 1 — Base, Memoria y Base de Datos
- [x] Completada y commiteada (`ba762c4`).

### Fase 2 — Autenticación, Seguridad, Spatie y Menú Dinámico
- [x] Completada y commiteada (`9adfd85`).

### Fase 3 — Gestión de Usuarios, Catálogos e Inventario (COMPLETADA)
- [x] CRUD de usuarios (`UsuarioController`, `Usuarios/Index.jsx`) con generación automática de código `USR-` y contraseña temporal mostrada una sola vez con botón copiar.
- [x] Gestión de permisos granulares Spatie por usuario (`PUT /usuarios/{usuario}/permisos`) + activar/desactivar + eliminar con modales de confirmación.
- [x] CRUD de `Categorías`, `Marcas` y `Modelos` con validaciones estrictas, protección FK y modales de confirmación.
- [x] CRUD de `Equipos` (`EQP-`) y `Unidades físicas` (`equipos_detallados`, `EQP-XXX-NN`) con carga directa de fotos (`jpg/jpeg/png/webp`, máx. 3 MB), vista previa y badges de estado (`StatusBadge.jsx`).
- [x] `MenuService` actualizado con los 5 módulos de Fase 3 habilitados dinámicamente.
- [x] `npm run build` OK (`5.07s`) y `php artisan test` **11/11 OK**.

### Fase 4 — Core del Negocio (Procesos A y B)
- [ ] Proceso A: Solicitud multi-equipo, validación de estado físico + **solapamiento de fechas**, revisión administrativa (Aprobar / Rechazar con motivo obligatorio).
- [ ] Proceso B: Entrega física (`En curso` / `En uso`) y devolución con auditoría individual por unidad (`Óptimo`, `Con daños leves`, `Dañado`).

### Fase 5 — Perfil, Bitácora, Respaldo SQL y Pulido UI/UX
- [ ] Pendiente.

## Próximo Paso Exacto (al aprobar Fase 4)

Implementar **Fase 4**: `PrestamoController`, `AuditoriaDevolucionController`, validación estricta de solapamiento de fechas contra préstamos `Pendiente`/`Aprobado`/`En curso`, vistas `Prestamos/Index.jsx`, `Prestamos/Solicitar.jsx`, `Prestamos/Show.jsx` y modal de auditoría individual por unidad.
