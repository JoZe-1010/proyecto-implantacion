# Correcciones UX, Validaciones, Caché, Inventario y Respaldo SQL

Objetivo: aplicar 10 correcciones y mejoras en SPL divididas en 2 sub-pasos sin romper la arquitectura ni los tests existentes.
Rama: `main` | Estrategia de entrega: `ask-on-risk` (2 commits atómicos, uno por sub-paso) | Test runner: `php artisan test` + `npm run build`.

## Specs

- **S1 (Inicio directo en login):** "Haz que `/` redirija directamente a `/login` (o a `/dashboard` si ya existe sesión activa), eliminando la pantalla previa tipo landing/presentación."
- **S2 (Error de respaldo SQL `mysqldump`):** "Corrige el fallo `mysqldump.exe: Got error: 2004: "Can't create TCP/IP socket (10106)"` pasando las variables de entorno del sistema necesarias (`SystemRoot`, `WINDIR`, `PATH`, etc.) al proceso en Windows y conectando explícitamente a `127.0.0.1` y puerto configurado."
- **S3 (Ocultar permisos técnicos en Dashboard):** "Retira del Dashboard general la tarjeta de "Permisos efectivos activos" con claves técnicas (`dashboard.ver`, `respaldos.generar`, etc.). La asignación de permisos queda exclusivamente en la gestión de usuarios y con etiquetas amigables en español."
- **S4 (UX Writing sin jerga interna):** "Reemplaza textos técnicos o normas de desarrollo expuestas al usuario (en login, cambio de contraseña, formularios y vistas generales) por mensajes claros orientados a la experiencia del usuario final."
- **S5 (Quitar checkbox global de contraseñas):** "Elimina el checkbox inferior "Mostrar contraseñas" que revela todos los campos de contraseña a la vez; conserva únicamente el botón de visibilidad individual dentro de cada campo."
- **S6 (Bloqueo de caché al cerrar sesión):** "Agrega un middleware anti-caché (`Cache-Control: no-store, no-cache, must-revalidate, max-age=0`, `Pragma: no-cache`, `Expires: Sat, 01 Jan 1990 00:00:00 GMT`) en rutas protegidas para que, tras cerrar sesión, pulsar "Atrás" en el navegador no muestre vistas cacheadas."
- **S7 (Notificaciones temporales auto-cierre):** "Convierte los mensajes de confirmación (como "Usuario USR-002 eliminado correctamente") en avisos temporales que desaparezcan automáticamente tras unos segundos, con opción de cerrar manualmente."
- **S8 (Registro de equipos con Marca, Modelo y creación rápida):** "Agrega selectores dependientes de **Marca** y **Modelo** (filtrados según corresponda) al registrar un equipo, e incluye accesos rápidos (mini-modal) para crear Marca y/o Modelo ahí mismo sin perder el formulario."
- **S9 (Stock inicial al registrar equipo):** "Permite ingresar la cantidad inicial de unidades (stock) al registrar un equipo para generar automáticamente sus unidades físicas en `equipos_detallados` con el prefijo correspondiente (`EQP-`)."
- **S10 (Validación en español y guía en cambio de contraseña obligatorio):** "Traduce y configura los mensajes de validación de Laravel al español (eliminando claves crudas como `validation.password.letters`), y muestra junto a **Nueva contraseña** los requisitos exactos en español de forma clara para el usuario."
- **S11 (Modal responsive 3 zonas en `373x501` y `390x844`):** Overlay con `overflow-y-auto`, tarjeta en 3 zonas (`header` fijo, `body` con `flex-1 overflow-y-auto overscroll-contain`, `footer` fijo con Cancelar/Guardar) y altura acotada (`max-h-[90dvh]`), evitando bloqueo de scroll y mejorando el texto del cuadro informativo. Aplicar al mismo patrón en `Usuarios`, `Equipos`, `Mantenimiento` y `Préstamos`.
- **S12 (Módulo de Mantenimiento y cierre automático `En revisión` → `Finalizado`):** Listar unidades `En mantenimiento` (y `De baja`), permitir resolverlas (`Disponible` o `De baja` definitiva) con observación y registro en `bitacora_movimientos`, y recalcular préstamos asociados en `En revisión` para pasarlos a `Finalizado` cuando todas las unidades estén auditadas y sin mantenimiento pendiente.
- **S13 (Edición de equipos alineada con registro):** En **Editar equipo**, incluir selectores dependientes de Categoría, Marca y Modelo (con alta rápida), opción de actualizar el modelo de las unidades existentes y campo para añadir nuevas unidades (`stock_adicional`) sin duplicar códigos `EQP-`.

## Tasks

- **T1** — `S1, S3, S4, S5, S6, S7, S10` — Sub-paso 1 (Auth/Caché/UX/Validaciones): inline — `done` (`bfa387a`; `npm run build` OK 6.83s; `AuthFase2Test` + `ExampleTest` 10/10 OK)
- **T2** — `S2, S8, S9` — Sub-paso 2 (Inventario/Stock/Respaldo SQL): inline — `done` (`4063014`; `npm run build` OK 7.14s; `php artisan test` 28/28 OK, 140 assertions)
- **T3** — `S11, S12, S13` — Modales responsive 3 zonas, módulo Mantenimiento y edición alineada de Equipos: inline — `done` (`npm run build` OK 9.94s; `php artisan test` 32/32 OK, 164 assertions; verificación visual en Chrome pendiente por remote debugging deshabilitado)

## Log

- **L1 (2026-12-28):** Pedido del usuario verbatim: aplicar las 10 correcciones en 2 sub-pasos (Sub-paso 1: Auth/Caché/UX/Validaciones; Sub-paso 2: Inventario/Stock/Respaldo SQL).
- **L2 (2026-12-28):** Nota: tras `Reject All` en la sesión anterior, los 4 archivos nuevos quedaron vacíos (0 bytes) en disco; fueron restaurados antes del build de Sub-paso 1.
- **L3 (2026-12-28):** Sub-paso 1 completado y verificado (`bfa387a`).
- **L4 (2026-12-28):** Sub-paso 2 completado y verificado (`4063014`).
- **L5 (2026-12-28):** T3 completado: corregido import `App\Models\Role` en migración `2026_12_28_000001_add_de_baja_and_mantenimiento_permissions.php`; implementado `MantenimientoController` + `Mantenimiento/Index.jsx` (cierre automático `En revisión` → `Finalizado` al resolver daños o dar de baja); `EquipoController::update` y `Equipos/Index.jsx` alineados con Categoría/Marca/Modelo, alta rápida, `actualizar_modelo_unidades` y `stock_adicional`; modales responsive 3 zonas en `Usuarios`, `Equipos`, `Detalle`, `Mantenimiento` y `Prestamos/Show`. Verificación automatizada: `npm run build` OK (`9.94s`), `php artisan test` **32/32 OK (164 assertions)**. Pendiente: verificación visual interactiva en Chrome (no conectado por falta de remote debugging en `chrome://inspect/#remote-debugging`).

