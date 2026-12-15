# Proposal: Planificador de sesiones de estudio por asignatura

## Why
El planificador actual (`/planificador`) permite crear eventos genéricos con título, una asignatura en texto libre, fecha/hora y duración, pero no cubre el flujo que necesita el estudiante para organizar su estudio: planificar sesiones vinculadas a una asignatura real, indicar el tema/objetivo, registrar la fecha prevista y marcar la sesión como completada. Esto impide hacer seguimiento del cumplimiento del plan de estudio.

## What Changes
- Evolucionar la entidad existente `public.planner_events` para representar sesiones de estudio planificadas por asignatura (sin crear tabla paralela).
- Añadir campos de dominio: `subject_id` como vínculo real a `subjects`, `topic` (tema/objetivo), `scheduled_date` (fecha) y `completed` (estado).
- Mantener compatibilidad con datos existentes (`title`, `subject`, `starts_at`) mediante backfill y escritura compatible durante la transición.
- Actualizar `/planificador` para crear, listar, marcar como completada/reabrir y eliminar sesiones con el nuevo contrato.
- Mantener aislamiento de datos por propietario mediante RLS en `planner_events`.

## Capabilities

### New Capabilities
- `planificador-sesiones-estudio`: planificación y seguimiento de sesiones de estudio por asignatura (crear, listar, completar/reabrir, eliminar), con datos aislados por `user_id`.

### Modified Capabilities
- (none)

## Impact
- **Datos/Supabase**: nueva migración sobre `public.planner_events` para añadir `topic`, `scheduled_date`, `completed`, índice por fecha y backfill/compatibilidad con `title`/`starts_at`/`subject`.
- **Tipos/lectura**: `lib/db.ts` (`PlannerEventRow`, `getPlannerEvents`) y consumo en dashboard/planificador.
- **Acciones servidor**: `app/(app)/planificador/actions.ts` (`createPlannerEvent`, nueva `togglePlannerEventCompleted`, `deletePlannerEvent`).
- **UI/ruta**: `app/(app)/planificador/page.tsx` y `planner-client.tsx` (misma ruta `/planificador`), con selector de asignaturas reales.
- **Seguridad**: RLS owner-only existente debe cubrir también `update` para el toggle.
- **Fuera de alcance**: edición completa inline, calendario drag-and-drop, notificaciones, sincronización automática con `study_sessions`.