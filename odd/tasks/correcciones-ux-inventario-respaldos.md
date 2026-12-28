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

## Tasks

- **T1** — `S1, S3, S4, S5, S6, S7, S10` — Sub-paso 1 (Auth/Caché/UX/Validaciones): inline — `done` (`bfa387a`; `npm run build` OK 6.83s; `AuthFase2Test` + `ExampleTest` 10/10 OK)
- **T2** — `S2, S8, S9` — Sub-paso 2 (Inventario/Stock/Respaldo SQL): inline — `done` (`npm run build` OK 7.14s; `php artisan test` 28/28 OK, 140 assertions; respaldo SQL real con `mysqldump` verificado)

## Log

- **L1 (2026-12-28):** Pedido del usuario verbatim: aplicar las 10 correcciones en 2 sub-pasos (Sub-paso 1: Auth/Caché/UX/Validaciones; Sub-paso 2: Inventario/Stock/Respaldo SQL).
- **L2 (2026-12-28):** Nota: tras `Reject All` en la sesión anterior, los 4 archivos nuevos quedaron vacíos (0 bytes) en disco; fueron restaurados antes del build de Sub-paso 1.
- **L3 (2026-12-28):** Sub-paso 1 completado y verificado (`bfa387a`).
- **L4 (2026-12-28):** Sub-paso 2 completado y verificado: `RespaldoController` ahora pasa variables de entorno de Windows/sistema y usa `--protocol=TCP --host=127.0.0.1`; `MarcaController`/`ModeloController` soportan JSON para alta rápida; `EquipoController` + `Equipos/Index.jsx` incorporan selectores dependientes Marca/Modelo, mini-modales de creación rápida y `stock_inicial` que genera automáticamente unidades físicas `EQP-`. Suite completa `28/28 OK`.

