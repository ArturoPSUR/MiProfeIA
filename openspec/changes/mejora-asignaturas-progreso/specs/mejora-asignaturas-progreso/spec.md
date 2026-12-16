# Spec: Mejora de la gestión de Asignaturas

## Contexto y evidencia (estado actual)
- Ruta: `app/(app)/asignaturas/page.tsx` carga solo `getSubjects()` y renderiza `SubjectsClient`.
- UI: `app/(app)/asignaturas/subjects-client.tsx` permite crear (`name`, `color`, `details`) y eliminar; muestra `subject.progress` manual con barra y badge, sin búsqueda/filtros ni edición.
- Acciones: `app/(app)/asignaturas/actions.ts` expone `createSubject` y `deleteSubject`; no hay update.
- Datos: `lib/db.ts` define `SubjectRow` con `progress` (0-100) y `details`; `TaskRow` tiene `subject_id` y `completed`; `PlannerEventRow` actual solo tiene `title/subject/starts_at/duration_minutes` (sin `completed` ni `scheduled_date` ni `topic`). La migración base `supabase/migrations/20261202150000_init_miprofeia.sql` crea `subjects.progress`, `tasks.subject_id/completed`, `planner_events.subject_id`, y RLS owner-only por tabla.
- Dependencia: el change `planificar-sesiones-estudio` define la evolución de `planner_events` (añade `topic`, `scheduled_date`, `completed`) necesaria para medir sesiones planificadas/completadas.

## ADDED Requirements

### Requirement: Listado de asignaturas con búsqueda y filtros (owner-only)
El sistema SHALL mostrar en `/asignaturas` únicamente las asignaturas del usuario autenticado y permitir acotar el listado por búsqueda y filtro de estado.

#### Scenario: Búsqueda por texto
- **WHEN** el usuario escribe un término en el buscador
- **THEN** la lista muestra solo asignaturas cuyo `name` o `details` coincidan de forma case-insensitive (coincidencia parcial/contiene)
- **AND** al vaciar el buscador se restaura el listado (respetando el filtro activo)

#### Scenario: Filtro por estado de progreso
- **WHEN** el usuario selecciona un filtro de estado
- **THEN** la lista muestra solo asignaturas cuyo `progreso real calculado` cae en el rango del filtro
- **AND** los filtros disponibles son: `Todas`, `Sin empezar` (0%), `En progreso` (1-99%), `Completada` (100%)

#### Scenario: Combinación de búsqueda y filtro sin resultados
- **WHEN** búsqueda y filtro no producen coincidencias
- **THEN** la UI muestra un estado vacío específico de "sin resultados" con acción para limpiar búsqueda/filtros
- **AND** no se confunde con el estado "todavía no tienes asignaturas"

#### Scenario: Aislamiento por usuario
- **WHEN** un usuario autenticado carga `/asignaturas`
- **THEN** la consulta de asignaturas/tareas/sesiones se limita a su `user_id` (RLS + filtro por `user_id` en lecturas de servidor)
- **AND** ninguna asignatura de otro usuario es visible ni enumerable

### Requirement: Resumen de progreso real vinculado a tareas y sesiones
El sistema SHALL calcular y mostrar por asignatura un "progreso real" basado en trabajo real vinculado: tareas completadas y sesiones de estudio planificadas/completadas.

#### Scenario: Cálculo con tareas y sesiones
- **WHEN** una asignatura tiene tareas y/o sesiones planificadas vinculadas por `subject_id`
- **THEN** se calcula `progreso real = round((tareas_completadas + sesiones_completadas) / (tareas_totales + sesiones_planificadas_totales) * 100)`
- **AND** las tareas consideradas son filas de `tasks` con el mismo `subject_id` y `user_id`; completadas cuando `completed = true`
- **AND** las sesiones consideradas son filas de `planner_events` con el mismo `subject_id` y `user_id`; completadas cuando `completed = true` (sesiones planificadas totales = todas las filas vinculadas)

#### Scenario: Sin datos vinculados
- **WHEN** una asignatura no tiene tareas ni sesiones vinculadas
- **THEN** el progreso real calculado es `0%`
- **AND** la UI muestra "Sin actividad vinculada" (o equivalente) en el desglose

#### Scenario: Desglose visible y transparente
- **WHEN** se renderiza una tarjeta de asignatura
- **THEN** se muestra el porcentaje de progreso real y un desglose con conteos: `tareas completadas / tareas totales` y `sesiones completadas / sesiones planificadas`
- **AND** el usuario puede distinguir el progreso real calculado del progreso manual guardado en `subjects.progress`

#### Scenario: Consistencia de origen de datos
- **WHEN** cambian tareas o sesiones en sus módulos (crear/completar/eliminar/reabrir)
- **THEN** `/asignaturas` refleja el nuevo progreso real en la siguiente carga/revalidación porque el cálculo se deriva de `tasks` y `planner_events` (sin copia manual)

### Requirement: Edición rápida de asignatura (progreso manual y detalles)
El sistema SHALL permitir editar rápidamente desde `/asignaturas` los campos manuales de una asignatura sin salir de la página.

#### Scenario: Edición rápida exitosa
- **WHEN** el usuario guarda cambios rápidos en una asignatura propia
- **THEN** el sistema actualiza `subjects.details` y/o `subjects.progress` (progreso manual) para esa asignatura
- **AND** la UI confirma el guardado y refleja los nuevos valores tras revalidación

#### Scenario: Validación de entrada
- **WHEN** se envía la edición rápida
- **THEN** el servidor valida: `id` obligatorio, `details` string opcional con máximo 160 caracteres (trim; vacío se guarda como `null`), `progress` entero entre 0 y 100
- **AND** si la validación falla, no se persiste el cambio y se devuelve error visible accesible

#### Scenario: Sin cambios no-op
- **WHEN** el usuario guarda sin modificar valores
- **THEN** el sistema puede evitar escritura o devolver éxito idempotente sin error
- **AND** no se corrompen datos existentes

### Requirement: Seguridad y RLS de mutaciones/lecturas
El sistema SHALL mantener aislamiento por propietario en todas las lecturas y mutaciones de Asignaturas.

#### Scenario: Mutación owner-only
- **WHEN** se ejecuta `create/update/delete` sobre `subjects`
- **THEN** la acción requiere usuario autenticado y filtra por `user_id = auth.uid()` (además de RLS owner-only en `public.subjects`)
- **AND** un usuario no puede modificar ni borrar asignaturas ajenas aunque conozca su `id`

#### Scenario: Datos relacionados usados para el resumen
- **WHEN** se leen `tasks` y `planner_events` para calcular el resumen
- **THEN** las lecturas se hacen con el cliente Supabase del usuario autenticado y RLS limita a filas propias
- **AND** no se usa service role ni se exponen datos cruzados entre usuarios

## Contrato de datos / implementación (para Turno 2 y 3)

### Modelo y campos
- **Reutilizar `public.subjects`** (sin tabla nueva): `id`, `user_id`, `name`, `color`, `progress` (manual 0-100), `details`, `created_at`, `updated_at`.
- **No cambiar semántica de `subjects.progress`**: sigue siendo progreso manual editable por el usuario. El "progreso real" es calculado en servidor/UI a partir de actividad vinculada y NO se persiste en `subjects.progress` en este cambio.
- **Fuentes para progreso real**:
  - `public.tasks`: `subject_id`, `completed`, `user_id`.
  - `public.planner_events`: `subject_id`, `completed`, `user_id` (campos `completed`/`scheduled_date`/`topic` provienen del change `planificar-sesiones-estudio`).

### Definición de "progreso real" (contrato explícito)
- `taskTotal = número de tasks del usuario con subject_id = subject.id`
- `taskDone = número de esas tasks con completed = true`
- `sessionTotal = número de planner_events del usuario con subject_id = subject.id` (sesiones planificadas)
- `sessionDone = número de esas sesiones con completed = true`
- `totalItems = taskTotal + sessionTotal`
- `doneItems = taskDone + sessionDone`
- `realProgress = totalItems === 0 ? 0 : Math.round((doneItems / totalItems) * 100)`
- Se redondea al entero más cercano (0-100). No se usan decimales en UI.
- Se incluyen todas las tareas vinculadas (cualquier tipo/prioridad) para evitar ambigüedad; no se filtra por fecha.
- Se incluyen todas las sesiones planificadas vinculadas; "planificada" significa fila existente en `planner_events`.

### Contrato server-side propuesto
- `getSubjects()` se mantiene.
- Añadir lectura para resumen (una de estas opciones, a definir en Turno 2):
  - Opción A (simple, acorde al código actual): cargar `getSubjects()`, `getTasks()`, `getPlannerEvents()` en paralelo y agregar en servidor por `subject_id`.
  - Opción B (optimización): helper dedicado en `lib/db.ts` que retorne conteos agregados; solo si no complica innecesariamente.
- `createSubject` se mantiene.
- Nueva `updateSubjectQuick(subjectId: string, _prev: SubjectState, fd: FormData): Promise<SubjectState>` (o firma equivalente) en `app/(app)/asignaturas/actions.ts`:
  - valida `details` y `progress`
  - actualiza `subjects` con `.eq("id", subjectId).eq("user_id", user.id)`
  - `revalidatePath('/asignaturas')`, `/dashboard`, `/progreso`
- `deleteSubject` se mantiene (ya owner-only).

### Contrato UI propuesto
- `page.tsx` (Server Component) obtiene datos necesarios para resumen y pasa props serializables al cliente.
- `subjects-client.tsx` (Client Component) añade:
  - input de búsqueda (controlado) y select/chips de filtro de estado
  - cómputo local de filtrado sobre la lista recibida (sin nueva llamada remota por tecla)
  - tarjeta con desglose real (tareas/sesiones) + progreso real
  - control de edición rápida por tarjeta (p. ej. formulario inline con `details` y `progress` numérico/range + guardar)
  - mensajes accesibles de error/éxito y estados `pending`

## Validaciones y UX de error
- `progress` fuera de 0-100 o no entero => error "El progreso debe ser un número entero entre 0 y 100".
- `details` > 160 chars => error "La descripción es demasiado larga".
- `subjectId` vacío o update sin fila propia afectada => error genérico "No se ha podido actualizar la asignatura."
- Errores y éxitos con `role="alert"` / `role="status"`.

## Non-goals (fuera de alcance)
- No crear/editar/eliminar tareas ni sesiones desde `/asignaturas`.
- No recalcular ni sobrescribir automáticamente `subjects.progress` manual.
- No añadir calendario, notificaciones, analytics avanzadas ni gráficos nuevos.
- No introducir dependencias nuevas para tablas/estado global.

## Criterios de verificación
- Búsqueda y filtro funcionan en combinación y muestran estado vacío correcto.
- El progreso real coincide con la fórmula para casos: sin datos, solo tareas, solo sesiones, mezcla, todo completado.
- Edición rápida persiste `details/progress` solo para el usuario dueño.
- Un usuario no puede actualizar/borrar una asignatura ajena (RLS + filtro por `user_id`).
- `npm run lint`, `npx tsc --noEmit`, `npm run build` pasan en implementación.
- Verificación manual: crear asignatura, vincular tareas/sesiones (en sus módulos), ver resumen real, filtrar/buscar, editar rápido.
