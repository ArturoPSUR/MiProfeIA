# Design: Mejora de la gestión de Asignaturas

## Technical Approach
Evolución incremental sobre la ruta y acciones existentes de Asignaturas (`app/(app)/asignaturas/*`) sin introducir tablas nuevas. Se mantiene `subjects` como fuente de datos editable (nombre/color/details/progreso manual) y se calcula el "progreso real" en servidor componiendo datos ya existentes de `tasks` y `planner_events`.

Patrón consistente con el proyecto: Server Component para cargar datos (`page.tsx`), Client Component para interacción (`subjects-client.tsx`), Server Actions para mutaciones con `requireUser()` + filtros por `user_id` + `revalidatePath`.

## Current Evidence (base)
- `subjects` tiene `progress` manual y `details` (migración base); UI solo crea/elimina.
- `tasks` ya tiene `subject_id` y `completed` + RLS owner-only.
- `planner_events` ya tiene `subject_id` + RLS owner-only; el change `planificar-sesiones-estudio` añade `completed`/`scheduled_date`/`topic` necesarios para el conteo de sesiones completadas.
- `getSubjects/getTasks/getPlannerEvents` en `lib/db.ts` ya filtran por `user_id` y usan `cache()`.

## Data / Domain Design

### Modelo
- No se crea migración nueva en este change.
- Se reutiliza `public.subjects.progress` como **progreso manual** (editable).
- Se define **progreso real** como valor derivado (no persistido) para evitar inconsistencias entre módulos.

### Cálculo de progreso real (autoritativo)
Para cada asignatura `s` del usuario:
- `taskTotal`: tareas con `task.subject_id === s.id`
- `taskDone`: tareas anteriores con `completed === true`
- `sessionTotal`: sesiones planificadas (`planner_events`) con `event.subject_id === s.id`
- `sessionDone`: sesiones anteriores con `completed === true`
- `total = taskTotal + sessionTotal`
- `realProgress = total === 0 ? 0 : Math.round((doneItems / total) * 100)`

Notas:
- Si `planner_events.completed` no estuviera disponible en entorno (migración pendiente), el Turno 2 debe bloquear la implementación o acordar fallback temporal explícito; la spec asume contrato de `planificar-sesiones-estudio` aplicado.
- Las tareas se cuentan todas (incluye examen/proyecto) porque representan trabajo académico vinculado.
- Las sesiones se cuentan todas las planificadas vinculadas; completar/reabrir se refleja por `completed`.

### Agregación
Opción elegida (simple y suficiente): en `app/(app)/asignaturas/page.tsx` cargar en paralelo `getSubjects()`, `getTasks()`, `getPlannerEvents()` y construir un mapa de conteos por `subject_id` en servidor. Se pasa al cliente una estructura serializable por asignatura:
```ts
type SubjectProgressSummary = {
  taskTotal: number; taskDone: number;
  sessionTotal: number; sessionDone: number;
  realProgress: number; // 0-100
};
```
Esto evita consultas N+1 y no requiere cambiar la semántica global de `getSubjects()`.

## Server Actions / Mutations

### `createSubject` (existente)
- Se mantiene. Sigue creando con `progress: 0` y `details` opcional.

### `updateSubjectQuick` (nueva)
Firma propuesta:
```ts
export type SubjectState = { error?: string; success?: string };
export async function updateSubjectQuick(subjectId: string, _prev: SubjectState, fd: FormData): Promise<SubjectState>
```
Comportamiento:
- `requireUser()`
- valida `subjectId` no vacío
- lee `progress` (entero 0-100) y `details` (trim, <=160, vacío => null)
- `update({ details, progress })` en `subjects` con `.eq("id", subjectId).eq("user_id", user.id).select("id").maybeSingle()`
- si no hay fila afectada => error genérico
- `revalidatePath('/asignaturas')`, `/dashboard`, `/progreso`
- retorna `{ success: "Asignatura actualizada." }`

### `deleteSubject` (existente)
- Se mantiene owner-only.

## UI Design

### `page.tsx` (Server)
- Carga paralela: subjects + tasks + planner events.
- Calcula `summaryBySubjectId`.
- Renderiza `SubjectsClient` con `subjects` y `summaries` (o subjects enriquecidos).

### `subjects-client.tsx` (Client)
- Estado local: `query`, `statusFilter` (`all|not_started|in_progress|completed`).
- Deriva lista filtrada en memoria (`useMemo`) por nombre/details + rango de `realProgress`.
- Formulario de alta se mantiene.
- Tarjeta por asignatura:
  - cabecera (color, nombre, detalles)
  - bloque "Progreso real" (porcentaje + barra) y desglose `Tareas x/y`, `Sesiones x/y`
  - bloque "Progreso manual" + edición rápida inline (input number 0-100 y details) con botón Guardar
  - acción eliminar existente
- Estados UX:
  - vacío global (sin asignaturas)
  - vacío por filtros/búsqueda
  - mensajes de error/éxito accesibles (`role="alert"|"status"`)
  - `pending` en submit de crear/guardar

### Accesibilidad / UI
- Labels reales para búsqueda/filtros/edición.
- `fieldset`/`legend` o labels visibles para filtros.
- Botones con texto claro; foco visible; contraste con estilos existentes.
- Sin `alert()`; mensajes inline.

## Security & RLS
- Todas las mutaciones llaman `requireUser()` y filtran por `user_id`.
- RLS de `subjects/tasks/planner_events` ya es owner-only; se mantiene.
- No se confía en IDs enviados por cliente más allá de filtrar por `id + user_id`.
- No service role en cliente; no exponer secretos.

## Compatibility / Rollout
- Compatible con esquema base de subjects/tasks.
- Depende del contrato de `planner_events` del change `planificar-sesiones-estudio` para el conteo de sesiones completadas.
- Si Turno 2 detecta que `planner_events.completed` no existe aún en DB local, debe aplicar primero la migración de ese change (fuera del alcance de este spec, pero prerrequisito explícito).

## Risks / Trade-offs
- **Doble concepto de progreso (manual vs real)**: puede confundir si no se etiqueta bien. Mitigación: UI con etiquetas separadas y desglose.
- **Dependencia entre changes**: el resumen de sesiones depende del change previo del planificador. Mitigación: declarar prerrequisito y fallback de bloqueo.
- **Conteo en cliente/servidor**: cargar tareas/sesiones completas es aceptable al tamaño actual; evita SQL adicional compleja.
- **Revalidación**: al completar tareas/sesiones en otros módulos ya se revalida `/progreso`/`/dashboard`; añadir `/asignaturas` en esos flujos si Turno 2/3 observa desfase.

## Verification Plan (handoff)
- Caso A: asignatura sin tareas/sesiones => real 0%.
- Caso B: 2 tareas (1 completada), 0 sesiones => 50%.
- Caso C: 0 tareas, 2 sesiones (1 completada) => 50%.
- Caso D: 2 tareas (1 completada), 2 sesiones (2 completadas) => 75%.
- Búsqueda por nombre y por detalle; filtro por estado; combinación sin resultados.
- Edición rápida: guardar progreso 101 falla; guardar detalle largo falla; guardar válido persiste.
- Seguridad: usuario B no puede actualizar/eliminar subject de A.
