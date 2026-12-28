# SPL — Memoria Persistente del Proyecto (`docs/MEMORY.md`)

## 1. Arquitectura y Stack

- **Producto:** SPL (Sistema de Préstamo del Laboratorio).
- **Arquitectura:** Monolito **Laravel 11.0 + Inertia.js**.
- **Backend:** PHP `8.2.12` (XAMPP `C:\xampp\php\php.exe`), Composer `2.11.2`, Laravel `11.57.2`, Laravel Jetstream `^5.3`, Spatie Laravel Permission `^6.0`, Ziggy `^2.0`.
- **Frontend:** React `19.1.0` + `@inertiajs/react` + Vite `6.4.6` + Tailwind CSS `4.1.8` (`@tailwindcss/vite`).
- **Base de datos:** MySQL / MariaDB (XAMPP `C:\xampp\mysql\bin\mysql.exe`), nombre exacto **`bd_spl`**, charset `utf8mb4`, collation **`utf8mb4_unicode_ci`**.
- **Almacenamiento:**
  - Fotos de perfil y equipos: `storage/app/public/` (expuesto vía `php artisan storage:link`).
  - Respaldos `.sql`: `storage/app/backups/` (carpeta privada del servidor, ignorada en Git excepto `.gitkeep`).
- **Configuración SPL:** `config/spl.php` centraliza prefijos (`USR-`, `EQP-`), inactividad (`180s` / aviso `30s`), y `MYSQLDUMP_PATH` configurable en `.env`.

## 2. Decisiones Técnicas Relevantes

1. **Composer 2.11 + Laravel 11:** Composer 2.11 bloquea por defecto `laravel/framework ^11.0` debido a avisos de seguridad históricos. Para respetar el requisito explícito de **Laravel 11.0**, se aplica `policy.advisories.block=false` únicamente en el `composer.json` local del proyecto (nunca global).
2. **Jetstream + React 19:** `laravel/jetstream` provee la capa backend (Fortify, Sanctum, Inertia middleware). La capa frontend se conecta directamente con **React 19.1.0 + `@inertiajs/react`** en lugar del scaffold Vue por defecto de Jetstream, evitando archivos Vue muertos.
3. **Spatie Permission + tabla `roles` personalizada:**
   - La tabla `roles` conserva la PK **`id_rol`** y el campo `nombre` (`administrador_almacen`, `profesor`, `estudiante`) + `descripcion`.
   - Se añaden `name` y `guard_name` para compatibilidad nativa con Spatie (`App\Models\Role extends Spatie\Permission\Models\Role`).
   - Las FKs `role_id` en `model_has_roles` y `role_has_permissions` apuntan explícitamente a `roles.id_rol`.
4. **Corrección del diagrama original:** En `detalle_prestamos`, el error tipográfico `id_equilpo` queda corregido a **`id_equipo`**.
5. **Collation de `bd_spl`:** Inicialmente estaba en `utf8mb4_general_ci`; fue actualizada a **`utf8mb4_unicode_ci`** para soporte consistente de tildes, eñes y emojis.
6. **Autenticación exclusiva por cédula:** El login usa `cedula` (solo dígitos numéricos, sin `V-`/`E-`) + contraseña.
7. **Respaldos SQL en Windows/XAMPP/Laragon:** La generación usará `MYSQLDUMP_PATH` desde `.env` (en este entorno XAMPP: `MYSQLDUMP_PATH="C:/xampp/mysql/bin/mysqldump.exe"`, usando barras `/` para evitar errores de escape en dotenv) con fallback a `mysqldump` en `PATH` y guardará en `storage/app/backups/`.
8. **Inactividad de 3 minutos sin romper el aviso:** Se fija `SESSION_LIFETIME=30` en `.env` como respaldo de servidor (no `3` agresivo), manteniendo el control principal en el hook `useInactivityLogout` del frontend (aviso a los 2:30 min + cierre a los 3:00 min).
9. **Validación de solapamiento en Proceso A:** En Fase 4, además del estado actual `est_disponib`, se validará en backend el solapamiento de rangos de fechas contra préstamos en estado `Pendiente`, `Aprobado` o `En curso`.
10. **Orden de migraciones Spatie:** La migración `2026_01_01_000013_create_support_tables.php` corre antes de `2026_01_01_000014_create_permission_tables.php` porque Spatie limpia la caché en BD (`cache`) al finalizar.
11. **`inertiajs/inertia-laravel`:** Instalado explícitamente en `v2.0.28` para la capa servidor de Inertia.
12. **Servicios centrales creados (Fase 2):**
    - `App\Services\BitacoraService::registrar(...)`: registra eventos automáticamente en `bitacora_movimientos`.
    - `App\Services\CredentialService`: genera contraseñas temporales seguras y códigos correlativos (`USR-001`, `EQP-001`, `EQP-001-01`).
    - `App\Services\MenuService::buildFor($user)`: construye el menú lateral dinámicamente desde los permisos efectivos de Spatie.
13. **Extensión PHP `gd` en XAMPP:** No viene habilitada por defecto; las subidas reales de fotos (`jpg/jpeg/png/webp`, máx. 3 MB) funcionan usando `fileinfo` + `storage/app/public/equipos/`. En tests se usa PNG real vía `createWithContent`.
14. **Procesos A y B (Fase 4):**
    - `PrestamoController::buscarSolapamiento()` valida `COALESCE(fecha_inic, fecha_solic) < fin` y `fecha_estimada_dev > inicio` bajo `DB::transaction` + `lockForUpdate()` contra `Pendiente`, `Aprobado` y `En curso` (y contra `Aprobado`/`En curso` al aprobar, excluyendo el propio préstamo).
    - `AuditoriaDevolucionController` audita cada `detalle_prestamos` individualmente: `Óptimo` → unidad `Disponible`; `Con daños leves` / `Dañado` → unidad `En mantenimiento` y préstamo `En revisión`; cuando todas las unidades están auditadas sin daños → préstamo `Finalizado`.
15. **Perfil, Bitácora y Respaldos SQL (Fase 5):**
    - `PerfilController`: carga/actualiza `foto_perfil` en `storage/app/public/perfiles/` (con borrado seguro de la anterior), cambio de contraseña y consulta de los 25 movimientos propios recientes.
    - `BitacoraController`: auditoría global paginada (20 por página) con filtros por usuario, módulo, acción y rango de fechas.
    - `RespaldoController`: ejecuta `mysqldump` desde `config('spl.backups.mysqldump_path')` (`MYSQLDUMP_PATH` en `.env`) vía `Symfony\Component\Process\Process` hacia `storage/app/backups/bd_spl_YYYY-MM-DD_HH-mm-ss.sql`, valida `realpath` al descargar y registra cada operación en `respaldos_bd` y `bitacora_movimientos`.
16. **Correcciones Sub-paso 1 (2026-12-28):**
    - `/` redirige a `/login` (o `/dashboard` si hay sesión activa).
    - Middleware `PreventBackHistory` (alias `no.cache`) aplicado al grupo `auth` enviando `Cache-Control: no-store, no-cache, must-revalidate, max-age=0`, `Pragma: no-cache`, `Expires: Sat, 01 Jan 1990 00:00:00 GMT`.
    - `lang/es/validation.php` centraliza mensajes de validación en español (incluyendo `password.letters`, `password.numbers`, etc.).
    - Componente `PasswordInput.jsx` con visibilidad individual por campo (sin checkbox global en `ForcePasswordChange` ni `Perfil`).
    - Toasts temporales auto-cierre (5 s, con botón cerrar) en `AuthenticatedLayout.jsx`.
    - Permisos técnicos retirados del Dashboard; `Usuarios/Index.jsx` usa etiquetas amigables en español (`PERMISSION_LABELS`).
17. **Correcciones Sub-paso 2 (2026-12-28):**
    - `RespaldoController`: hereda variables de entorno del sistema (`SystemRoot`, `WINDIR`, `PATH`, `TEMP`, `TMP`, `COMSPEC`, `SystemDrive`, `PATHEXT` y `getenv()`) y usa `--protocol=TCP --host=127.0.0.1` para evitar el error `mysqldump 2004 / Winsock 10106` en Windows.
    - `MarcaController::store` y `ModeloController::store` responden JSON (`201`) cuando `$request->expectsJson()` para soportar los mini-modales de alta rápida sin perder el formulario de equipos.
    - `EquipoController::store` + `Equipos/Index.jsx`: selectores dependientes **Marca → Modelo**, mini-modales de creación rápida y `stock_inicial` (`0..200`) que genera automáticamente las unidades físicas en `equipos_detallados` (`EQP-XXX-01...`) dentro de `DB::transaction`.
    - Los Feature tests (`AuthFase2Test`, `InventarioFase3Test`, `PrestamosFase4Test`, `SistemaFase5Test`, `MantenimientoYEdicionTest`) crean usuarios temporales dentro de `DatabaseTransactions` para no depender de registros semilla eliminados manualmente en `bd_spl`.
18. **Mantenimiento, Modales 3-zonas y Edición alineada de Equipos (2026-12-28):**
    - Migración `2026_12_28_000001_add_de_baja_and_mantenimiento_permissions.php` agrega `'De baja'` al ENUM `equipos_detallados.est_disponib` y los permisos Spatie `mantenimiento.ver` / `mantenimiento.resolver` (asignados a `administrador_almacen` usando `App\Models\Role` con PK `id_rol`).
    - `MantenimientoController`: lista unidades `En mantenimiento` / `De baja`; al resolver (`Disponible` o `De baja` con observación obligatoria) registra en `bitacora_movimientos` y recalcula préstamos `En revisión`, cerrándolos automáticamente a `Finalizado` cuando todas sus unidades estén auditadas y no queden en `En mantenimiento`.
    - `EquipoController::update` + `Equipos/Index.jsx`: editar equipo mantiene Categoría, Marca, Modelo (con alta rápida), opción `actualizar_modelo_unidades` y `stock_adicional` sin duplicar códigos `EQP-`.
    - Patrón modal responsive 3 zonas en `Usuarios`, `Equipos`, `Equipos/Detalle`, `Mantenimiento` y `Prestamos/Show`: overlay `overflow-y-auto`, tarjeta `max-h-[calc(100dvh-1.5rem)] sm:max-h-[90dvh] flex flex-col overflow-hidden`, header fijo, body `min-h-0 flex-1 overflow-y-auto overscroll-contain`, footer fijo.

## 3. Prefijos de Códigos Autogenerados

| Entidad | Prefijo | Ejemplo |
| :--- | :--- | :--- |
| Usuarios | `USR-` | `USR-001`, `USR-002` |
| Equipos (ficha general) | `EQP-` | `EQP-001`, `EQP-002` |
| Unidades físicas (`equipos_detallados`) | `EQP-XXX-NN` | `EQP-001-01`, `EQP-001-02` |

## 4. Glosario Único de Acciones (UI y Bitácora)

Usar **siempre** el mismo verbo en toda la aplicación (no mezclar sinónimos):

- **Crear** (no "Agregar nuevo" / "Registrar" para botones genéricos de CRUD)
- **Editar** (nunca "Modificar" / "Actualizar")
- **Eliminar** (nunca "Borrar" / "Quitar")
- **Guardar** (nunca "Almacenar" / "Grabar")
- **Cancelar**
- **Confirmar**
- **Aprobar** / **Rechazar** (préstamos)
- **Entregar** (salida física del préstamo → `En curso`)
- **Auditar** (recepción individual de devolución)
- **Generar respaldo** / **Descargar** (módulo `.sql`)
- **Cerrar sesión**

## 5. Credenciales de Prueba (Seeders Ejecutados en Fase 1)

> Ya cargadas en `bd_spl` mediante `php artisan migrate:fresh --seed`.

| Rol | Código | Cédula | Email | Contraseña inicial | `must_change_password` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `administrador_almacen` | `USR-001` | `12345678` | `admin@spl.edu` | `AdminSPL2026*` | `false` (cuenta semilla de administración) |
| `profesor` | `USR-002` | `20111222` | `profesor@spl.edu` | `Profesor2026*` | `true` |
| `estudiante` | `USR-003` | `30333444` | `estudiante@spl.edu` | `Estudiante2026*` | `true` |

## 6. Convenciones de Proyecto

- **Metodología:** ODD (una fase a la vez, verificación + commit atómico al cerrar cada fase).
- **Commits:** Conventional Commits (`feat(db): ...`, `feat(auth): ...`, `docs: ...`).
- **Diseño UI/UX:** Seguir `.agents/skills/gemini-frontend-design/SKILL.md` (modo claro/oscuro persistente, responsive, sin ruido visual).
- **Confirmaciones críticas:** Ninguna acción destructiva o crítica se ejecuta sin modal de confirmación.
- **Bitácora:** Registrar automáticamente toda acción relevante en `bitacora_movimientos`.
