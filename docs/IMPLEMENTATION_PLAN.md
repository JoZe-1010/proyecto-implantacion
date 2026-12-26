# SPL — Plan de Implementación (Fase 0)

> Documento maestro de arquitectura, base de datos, seguridad, rutas y flujos del **Sistema de Préstamo del Laboratorio (SPL)**.
> **Estado:** En revisión — no se ejecutarán migraciones ni código de aplicación hasta su aprobación.

---

## 1. Estructura Actual y Faltante del Proyecto

### Estado actual en la raíz (`c:\Users\owner\Desktop\Proyecto Implantacion`)
- `.git/` (rama `main`, commit base `8f808c8`)
- `AGENTS.md` (protocolo ODD y stack configurado)
- `.gitignore` (base genérica)
- `.agents/skills/gemini-frontend-design/SKILL.md` (skill de diseño UI/UX)
- `odd/tasks/.gitkeep`
- `database/sql/bd_spl_schema.sql` (esquema SQL listo para phpMyAdmin)
- `docs/IMPLEMENTATION_PLAN.md`, `docs/MEMORY.md`, `docs/ODD_STATE.md`

### Scaffold en curso (en `%TEMP%\spl_laravel_scaffold`, sin tocar la raíz)
- `laravel/framework` `v11.57.2`
- `laravel/jetstream` `^5.3` (Fortify + Sanctum + Inertia server)
- `spatie/laravel-permission` `^6.0`
- `tightenco/ziggy` `^2.0`

### Pendiente de crear (Fases 1 a 5)
- **Fase 1 (Base y BD):** integración del scaffold en la raíz, `package.json` con React `19.1.0` + `@inertiajs/react` + Vite `6.4.6` + Tailwind CSS `4.1.8` + `lucide-react`, `.env` apuntando a `bd_spl`, `storage/app/backups/`, `storage:link`, 12 migraciones de dominio + Spatie + soporte Laravel, 12 modelos Eloquent, 3 seeders y vista inicial Inertia.
- **Fase 2 (Auth, Spatie y Menú Dinámico):** login exclusivo por `cedula`, middleware `EnsurePasswordChanged` (`must_change_password`), generador de contraseñas temporales, middleware de permisos Spatie en backend, shared prop `auth.menu` dinámico en Inertia, y hook de cierre automático por inactividad de **3 minutos** con modal de advertencia.
- **Fase 3 (Usuarios, Catálogos e Inventario):** CRUDs completos (`usuarios`, `categorias`, `marcas`, `modelos`, `equipos`, `equipos_detallados`), generador de códigos `USR-`/`EQP-`, carga de fotos con validación y preview, modales de confirmación.
- **Fase 4 (Procesos A y B):** solicitud multi-equipo con validación de disponibilidad y solapamientos, aprobación/rechazo con motivo obligatorio, entrega física (`En curso` / `En uso`) y devolución con auditoría individual por unidad.
- **Fase 5 (Perfil, Bitácora, Respaldo SQL y Pulido UI/UX):** perfil personal + movimientos propios, bitácora global con filtros, generación/descarga de `.sql` en `storage/app/backups/`, modo claro/oscuro persistente y revisión responsive con `gemini-frontend-design`.

---

## 2. Diseño Final de la Base de Datos (`bd_spl`)

- **Motor:** InnoDB · **Charset/Collation:** `utf8mb4` / `utf8mb4_unicode_ci` (ya ajustado en MySQL).
- **Script exportable:** [bd_spl_schema.sql](file:///c:/Users/owner/Desktop/Proyecto%20Implantacion/database/sql/bd_spl_schema.sql).
- **Corrección aplicada del diagrama original:** `detalle_prestamos.id_equilpo` → **`id_equipo`**.

### Resumen de Tablas (12 de dominio + Spatie + soporte Laravel)

| # | Tabla | PK | Columnas clave | FKs e Índices destacados |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `roles` | `id_rol` | `nombre` (U), `name`, `guard_name`, `descripcion` | `UNIQUE(nombre)`, `UNIQUE(name, guard_name)` (compatible con Spatie) |
| 2 | `usuarios` | `id_usuario` | `codigo` (U, `USR-`), `nombre`, `apellido`, `cedula` (U, solo dígitos), `email` (U), `password`, `must_change_password`, `foto_perfil`, `activo`, `id_rol` | FK `id_rol → roles.id_rol`; índice en `activo` |
| 3 | `categorias` | `id_categ` | `nombre` (U), `descripcion` | `UNIQUE(nombre)` |
| 4 | `marcas` | `id_marca` | `nombre` (U), `pais_orig` | `UNIQUE(nombre)` |
| 5 | `modelos` | `id_modelo` | `nombre`, `especificac`, `id_marca` | FK `id_marca → marcas.id_marca`; `UNIQUE(nombre, id_marca)` |
| 6 | `equipos` | `id_equipo` | `codigo` (U, `EQP-`), `nombre`, `descripcion`, `foto_equipo`, `id_categ` | FK `id_categ → categorias.id_categ` |
| 7 | `equipos_detallados` | `id_equipo_det` | `codigo` (U, `EQP-001-01`), `num_serie` (U), `est_disponib` (`ENUM`), `foto_equipo`, `id_equipo`, `id_modelo` | FKs a `equipos` y `modelos`; índice en `est_disponib` |
| 8 | `prestamos` | `id_prestamo` | `fecha_solic`, `fecha_inic`, `fecha_estimada_dev`, `estado` (`ENUM`), `motivo_rechazo`, `id_usuario`, `aprobado_por` | FKs a `usuarios` (solicitante y admin aprobador); índices en `estado` y fechas |
| 9 | `detalle_prestamos` | `id_detalle` | `id_prestamo`, `id_equipo` (corregido), `id_equipo_det` | `UNIQUE(id_prestamo, id_equipo_det)`; FKs a `prestamos`, `equipos`, `equipos_detallados` |
| 10 | `auditoria_devoluciones` | `id_auditoria` | `ubicacion`, `fecha_dev`, `est_recepcion` (`ENUM`), `observaciones`, `id_detalle` (U), `auditado_por` | `UNIQUE(id_detalle)` (1 auditoría por unidad prestada); FKs a `detalle_prestamos` y `usuarios` |
| 11 | `bitacora_movimientos` | `id_bitacora` | `id_usuario`, `modulo`, `accion`, `entidad`, `id_entidad`, `descripcion_resumen`, `ip_address`, `created_at` | FK `id_usuario → usuarios` (`ON DELETE SET NULL`); índices en `modulo+accion` y `created_at` |
| 12 | `respaldos_bd` | `id_respaldo` | `nombre_archivo` (U), `ruta_servidor`, `tamano_bytes`, `generado_por`, `created_at` | FK `generado_por → usuarios` |
| — | Spatie | — | `permissions`, `model_has_permissions`, `model_has_roles`, `role_has_permissions` | `role_id` referencia explícitamente a `roles.id_rol` |
| — | Laravel | — | `sessions`, `cache`, `cache_locks`, `personal_access_tokens` | Soporte nativo de sesión, caché y Sanctum |

### Diagrama Entidad-Relación (ER)

```mermaid
erDiagram
    roles ||--o{ usuarios : asigna
    categorias ||--o{ equipos : agrupa
    marcas ||--o{ modelos : fabrica
    equipos ||--o{ equipos_detallados : contiene
    modelos ||--o{ equipos_detallados : define
    usuarios ||--o{ prestamos : solicita
    usuarios ||--o{ prestamos : aprueba
    prestamos ||--|{ detalle_prestamos : incluye
    equipos ||--o{ detalle_prestamos : refiere
    equipos_detallados ||--o{ detalle_prestamos : unidad
    detalle_prestamos ||--o| auditoria_devoluciones : audita
    usuarios ||--o{ auditoria_devoluciones : revisa
    usuarios ||--o{ bitacora_movimientos : registra
    usuarios ||--o{ respaldos_bd : genera
```

---

## 3. Matriz de Roles y Permisos (Spatie) → Menú Dinámico

El backend comparte en `HandleInertiaRequests` la lista `auth.menu` construida **exclusivamente** a partir de los permisos efectivos de Spatie del usuario autenticado (`$user->getAllPermissions()`), y cada ruta está protegida con middleware `permission:<permiso>`.

| Módulo / Ítem de Menú | Permiso Spatie | `administrador_almacen` | `profesor` | `estudiante` |
| :--- | :--- | :---: | :---: | :---: |
| Panel Principal | `dashboard.ver` | ✅ | ✅ | ✅ |
| Mi Perfil y Movimientos | `perfil.gestionar` | ✅ | ✅ | ✅ |
| Usuarios | `usuarios.ver`, `usuarios.crear`, `usuarios.editar`, `usuarios.eliminar`, `usuarios.permisos` | ✅ | ❌ | ❌ |
| Categorías | `categorias.ver`, `categorias.crear`, `categorias.editar`, `categorias.eliminar` | ✅ | ❌ | ❌ |
| Marcas | `marcas.ver`, `marcas.crear`, `marcas.editar`, `marcas.eliminar` | ✅ | ❌ | ❌ |
| Modelos | `modelos.ver`, `modelos.crear`, `modelos.editar`, `modelos.eliminar` | ✅ | ❌ | ❌ |
| Equipos / Unidades | `equipos.ver`, `equipos.crear`, `equipos.editar`, `equipos.eliminar` | ✅ | Solo `equipos.ver` (catálogo) | Solo `equipos.ver` (catálogo) |
| Solicitar Préstamo | `prestamos.solicitar`, `prestamos.ver_propios` | ✅ | ✅ | ✅ |
| Gestión de Préstamos | `prestamos.ver_todos`, `prestamos.aprobar`, `prestamos.rechazar` | ✅ | ❌ | ❌ |
| Entregas y Auditorías | `prestamos.entregar`, `auditorias.registrar` | ✅ | ❌ | ❌ |
| Bitácora Global | `bitacora.ver_global` | ✅ | ❌ | ❌ |
| Respaldos SQL | `respaldos.ver`, `respaldos.generar`, `respaldos.descargar` | ✅ | ❌ | ❌ |

*(El administrador puede otorgar permisos individuales adicionales a un profesor o estudiante desde el módulo de Usuarios; el menú se actualiza automáticamente al siguiente render.)*

---

## 4. Mapa de Rutas, Controladores y Vistas React

| Grupo | Rutas principales | Controlador | Vista React (`resources/js/Pages/...`) |
| :--- | :--- | :--- | :--- |
| Público / Auth | `GET /login`, `POST /login`, `POST /logout` | `Auth\AuthenticatedSessionController` | `Auth/Login.jsx` |
| Primer ingreso | `GET /password/change-required`, `PUT /password/change-required` | `Auth\ForcePasswordChangeController` | `Auth/ForcePasswordChange.jsx` |
| Dashboard | `GET /dashboard` | `DashboardController` | `Dashboard.jsx` |
| Perfil | `GET /perfil`, `PUT /perfil/foto`, `PUT /perfil/password` | `PerfilController` | `Perfil/Index.jsx` |
| Usuarios | `Resource /usuarios`, `PUT /usuarios/{id}/permisos`, `PATCH /usuarios/{id}/estado` | `UsuarioController` | `Usuarios/Index.jsx`, `Usuarios/FormModal.jsx` |
| Catálogos | `Resource /categorias`, `/marcas`, `/modelos` | `CategoriaController`, `MarcaController`, `ModeloController` | `Catalogos/Categorias.jsx`, `Marcas.jsx`, `Modelos.jsx` |
| Inventario | `Resource /equipos`, `Resource /equipos-detallados` | `EquipoController`, `EquipoDetalladoController` | `Equipos/Index.jsx`, `Equipos/Detalle.jsx` |
| Préstamos (Proc. A) | `GET /prestamos`, `GET /prestamos/mis-solicitudes`, `POST /prestamos`, `POST /prestamos/{id}/aprobar`, `POST /prestamos/{id}/rechazar` | `PrestamoController` | `Prestamos/Index.jsx`, `Prestamos/Solicitar.jsx`, `Prestamos/Show.jsx` |
| Entregas/Devol. (Proc. B) | `POST /prestamos/{id}/entregar`, `POST /detalle-prestamos/{id}/auditar` | `AuditoriaDevolucionController` | `Prestamos/Show.jsx`, `Auditorias/ModalAuditoria.jsx` |
| Bitácora | `GET /bitacora` (global con filtros) | `BitacoraController` | `Bitacora/Index.jsx` |
| Respaldos | `GET /respaldos`, `POST /respaldos`, `GET /respaldos/{id}/descargar` | `RespaldoController` | `Respaldos/Index.jsx` |

---

## 5. Flujos Críticos de Negocio y Seguridad

### Proceso A (Solicitud y Aprobación) y Proceso B (Entrega y Auditoría Individual)

```mermaid
flowchart LR
    A[Solicitante elige 1+ unidades Disponibles] --> B[Backend valida disponibilidad y solapamientos]
    B --> C[Préstamo: Pendiente]
    C -->|Rechazar + motivo obligatorio| D[Préstamo: Rechazado / Unidades: Disponible]
    C -->|Aprobar| E[Préstamo: Aprobado / Unidades: Reservado]
    E -->|Entregar físicamente| F[Préstamo: En curso / Unidades: En uso / fecha_inic]
    F -->|Auditar CADA unidad| G{est_recepcion}
    G -->|Óptimo| H[Unidad: Disponible]
    G -->|Con daños leves / Dañado| I[Unidad: En mantenimiento]
    H --> J{Todas auditadas sin daños?}
    I --> K[Préstamo: En revisión]
    J -->|Sí| L[Préstamo: Finalizado]
```

### Cierre automático por inactividad (3 minutos)
- Hook global `useInactivityLogout` montado en `AuthenticatedLayout.jsx`.
- Escucha `mousemove`, `keydown`, `scroll`, `click` y `touchstart`.
- A los **2 min 30 s** sin actividad muestra un modal de advertencia con cuenta regresiva de **30 s** y botones **"Seguir conectado"** / **"Cerrar sesión"**.
- A los **3 min** exactos ejecuta `POST /logout` (registrando evento `cierre_inactividad` en `bitacora_movimientos`) y redirige a `/login`.
- Complementado con `SESSION_LIFETIME=30` en `.env` como respaldo de servidor (sin romper el aviso previo del frontend).

### Validación de solapamiento en Proceso A
- Antes de crear o aprobar un préstamo, el backend valida **ambas condiciones**:
  1. Que la unidad física no esté `En mantenimiento`.
  2. Que no exista otro préstamo `Pendiente`, `Aprobado` o `En curso` cuya ventana de fechas se solape con el rango `[fecha_solic / fecha_inic, fecha_estimada_dev]` solicitado para esa unidad.

### Bitácora de movimientos (`bitacora_movimientos`)
- Servicio centralizado `App\Services\BitacoraService::registrar(modulo, accion, entidad, idEntidad, descripcion)`.
- Registra login, logout, inactividad, altas/ediciones/eliminaciones, cambios de permisos, solicitudes, aprobaciones, rechazos, entregas, auditorías y respaldos `.sql`.
- El administrador consulta todo con filtros (`usuario`, `modulo`, `accion`, rango de fechas); el usuario común solo ve sus propios movimientos desde `Perfil`.

### Respaldo `.sql` (`storage/app/backups/`)
- Controlador protegido por `respaldos.generar`.
- Ejecuta `mysqldump` configurado vía `MYSQLDUMP_PATH` en `.env` (`config('spl.backups.mysqldump_path')`, compatible con XAMPP/Laragon/Linux; usar barras `/` en Windows) sin shell inseguro (`Symfony\Component\Process\Process`) hacia `storage/app/backups/bd_spl_YYYY-MM-DD_HH-mm.sql`.
- Registra `nombre_archivo`, `ruta_servidor`, `tamano_bytes`, `generado_por` y `created_at` en `respaldos_bd`.
- Permite descargar el archivo de forma segura (verificando que la ruta resuelta esté dentro de `storage/app/backups/`).
