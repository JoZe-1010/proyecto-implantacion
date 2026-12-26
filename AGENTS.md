# Proyecto Implantacion — Agent Instructions (ODD)

Este repositorio sigue la metodología **ODD (Organic Driven Development)** del ecosistema [`gentle-shell`](https://github.com/Gentleman-Programming/gentle-shell).

## Configuración del proyecto

- **Stack / lenguaje:** 
Frontend (SPA)
 **Framework:** React 19.1.0 (`frontend/`) sobre Vite 6.4.6.
 **Estilos:** Tailwind CSS v4.1.8
Backend (API REST)
 **Framework:** Laravel 11.0 (`backend/`) sobre PHP ^8.2.
- **Test runner / comandos de verificación:** 
- Backend (`backend/`): `php artisan test` (PHPUnit; confirmar si hay Pest en `composer.json`).
- Frontend (`frontend/`): sin runner unitario confirmado (verificar `package.json`; fallback de compilación: `npm run build`).
- **TDD mode:** `off` por defecto (`opt-in` en reglas/endpoints críticos; `strict` solo si se solicita explícitamente). La presencia de archivos de test no activa TDD; confirmar modo y comandos antes de ejecutar.
- **Estrategia de entrega por defecto:** `ask-on-risk` (otras opciones: `auto-chain`, `single-pr`, `exception-ok`).

## Protocolo ODD (7 pasos)

1. **Authorize** — Preguntas, análisis, revisiones y propuestas permanecen en solo lectura hasta que exista autorización explícita para modificar el repo. Si la intención es ambigua, hacer una sola pregunta de aclaración.
2. **Explore** — Leer código y requisitos existentes de forma proporcional antes de proponer o editar nada.
3. **Resolve uncertainty** — Investigar solo una incertidumbre concreta; resolver únicamente decisiones reales pendientes del usuario.
4. **Classify (`small` vs `large`)** — Clasificar según el **resume test**, nunca por cantidad de archivos o líneas:
   - `small`: entendida, riesgo contenido y recuperable desde el pedido original + `git diff`. Se ejecuta *inline*, sin documento ODD ni commits no pedidos.
   - `large`: falla el *resume test* (varias sesiones, esperas externas, requisitos largos que podrían perderse ante compactación). Activa tracking ODD.
5. **Track before the first write** — Solo para tareas `large` autorizadas, crear `odd/tasks/<feature-name>.md` (y espejo en Engram `odd/<feature-name>/tasks` si está disponible) antes del primer cambio de código, y avisar en una línea.
6. **Implement task by task** — Ejecutar cada tarea con TDD (si está activo) y checks funcionales proporcionales. Hacer commits por unidad de trabajo en rama feature (crear rama si se está en `main`), en slices revisables de ~400 líneas cambiadas con **Conventional Commits** y tests/docs junto al comportamiento; cada ítem de alto riesgo va en su propio commit.
7. **Close** — Cerrar solo cuando no queden pasos ejecutables autorizados, reportando resultado verificado, checks fallidos/omitidos/pendientes, siguiente paso y línea de riesgo (`Risk: item N (razón)` o `Risk: none`).

## Formato obligatorio de `odd/tasks/<feature-name>.md`

Mantener siempre este orden fijo (contenido estable primero, log creciente al final):

1. **Cabecera** (2–3 líneas): objetivo, rama, estrategia de entrega y test runner.
2. **`## Specs`**: requisitos numerados `S1..Sn` citando **verbatim** textos exactos, mensajes de error, comandos y ejemplos del usuario. No añadir requisitos no pedidos; marcar supuestos como supuestos.
3. **`## Tasks`**: una línea por tarea con ID estable (`T1`), `S#` vinculados, ruta/agente, estado y evidencia/commit.
4. **`## Log`**: `L1` con el pedido original verbatim; agregar luego correcciones del usuario, decisiones, evidencia de verificación y próximo paso.

Reglas de continuidad:
- Actualizar primero el archivo local y luego reflejar el documento completo en Engram (`odd/<feature-name>/tasks`) en cada transición de tarea.
- Si Engram no está disponible, marcar el espejo como pendiente sin bloquear trabajo seguro.
- Los handoffs referencian el archivo (`Spec: odd/tasks/<feature-name>.md, T2, S3-S4`) en lugar de parafrasear.

## Criterios de alto riesgo (`Risk: item N`)

Un cambio es de alto riesgo si toca cualquiera de estos ítems:

1. Datos o efectos irreversibles que no pueden reconstruirse (migraciones, borrado/reescritura de datos, cambios de formato).
2. Seguridad (auth, permisos, credenciales, secretos, guards, sandbox).
3. Cambios o eliminaciones de contratos consumidos por terceros (API pública, flags CLI, formatos de config, exports, código compartido).
4. Concurrencia.
5. Entrega o entorno (instaladores, release, CI, deploy, dependencias).
6. Ausencia de tests que detecten una regresión en lo que cambia.

## Seguridad y control

- No hacer `push`, abrir PRs ni ejecutar operaciones destructivas de Git sin autorización explícita.
- No hacer commits en trabajo `small` salvo que el usuario lo pida.
- El usuario decide siempre el alcance y el cierre.
