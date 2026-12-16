-- MiProfeIA - prerrequisito para el resumen de progreso por asignatura.
-- Hace idempotente la columna `completed` de `planner_events` para entornos donde
-- la migración del change `planificar-sesiones-estudio` no esté aplicada.
-- Las filas existentes se tratan como sesiones no completadas.

alter table public.planner_events
  add column if not exists completed boolean not null default false;

update public.planner_events
  set completed = false
  where completed is null;

alter table public.planner_events alter column completed set default false;
alter table public.planner_events alter column completed set not null;

-- Las políticas RLS owner-only de `planner_events` ya creadas en la migración
-- inicial cubren select/insert/update/delete por user_id; no se modifican.
