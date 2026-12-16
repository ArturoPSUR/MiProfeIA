# Proposal: Mejora de la gestión de Asignaturas

## Why
La pantalla actual de Asignaturas (`/asignaturas`) solo permite crear y eliminar asignaturas y muestra un progreso manual fijo (`progress`) sin relación con el trabajo real del estudiante. A medida que crecen las asignaturas, no hay forma de buscar/filtrar, no se ve el avance real basado en tareas y sesiones planificadas/completadas, y cualquier ajuste requiere borrar/volver a crear o no existe. Esto limita la utilidad de la sección como centro de seguimiento académico.

## What Changes
- Mejorar `/asignaturas` para soportar búsqueda por texto y filtros (estado de progreso / nivel) sobre las asignaturas del usuario.
- Mostrar un resumen de progreso real por asignatura vinculado a datos existentes: tareas (`tasks`) y sesiones planificadas (`planner_events`) completadas/planificadas.
- Añadir edición rápida (inline) de detalles y progreso manual de una asignatura, con validación server-side y persistencia en Supabase.
- Mantener el modelo `public.subjects` como base (sin tabla nueva) y reutilizar RLS owner-only por `user_id`.
- Exponer en la UI el desglose que explica el progreso real (tareas y sesiones) para que el cálculo sea transparente.

## Capabilities

### New Capabilities
- `mejora-asignaturas-progreso`: gestión enriquecida de asignaturas con búsqueda/filtros, resumen de progreso real vinculado a tareas y sesiones planificadas/completadas, y edición rápida de progreso/detalles con seguridad por propietario.

### Modified Capabilities
- (none)

## Impact
- **Datos/Supabase**: sin migración obligatoria si se reutiliza `subjects.progress/details` y se calcula el progreso real por lectura; se requiere confirmar que `planner_events` dispone de `subject_id/topic/scheduled_date/completed` (change `planificar-sesiones-estudio`). Si falta algún campo para vincular sesiones a asignatura, se dependerá de esa migración previa.
- **Lectura/dominio**: `lib/db.ts` (posible helper/tipo para resumen de asignatura) y/o composición en `app/(app)/asignaturas/page.tsx` para agregar tareas y sesiones por `subject_id`.
- **Server Actions**: `app/(app)/asignaturas/actions.ts` (nueva acción `updateSubjectQuick` para edición rápida; validaciones).
- **UI**: `app/(app)/asignaturas/page.tsx` y `subjects-client.tsx` (controles de búsqueda/filtro, resumen de progreso real, formulario/controles de edición rápida inline).
- **Seguridad**: RLS existente owner-only de `subjects`, `tasks`, `planner_events` debe seguir aplicándose; mutaciones filtradas por `user_id`.
- **Fuera de alcance**: crear/editar tareas o sesiones desde Asignaturas, calendario drag-and-drop, notificaciones, gamificación, cálculo histórico por periodos, o sincronización automática que modifique datos de otros módulos.
