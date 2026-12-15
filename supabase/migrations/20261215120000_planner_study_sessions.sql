-- Planificador de sesiones de estudio por asignatura
-- Extiende public.planner_events sin crear tabla paralela.

alter table public.planner_events
  add column if not exists topic text,
  add column if not exists scheduled_date date,
  add column if not exists completed boolean not null default false;

-- Backfill seguro desde datos existentes.
update public.planner_events
set
  topic = coalesce(nullif(trim(topic), ''), nullif(trim(title), ''), 'Sesión de estudio'),
  scheduled_date = coalesce(scheduled_date, (starts_at at time zone 'UTC')::date, current_date),
  completed = coalesce(completed, false)
where topic is null
   or trim(topic) = ''
   or scheduled_date is null
   or completed is null;

-- Endurecer contrato.
alter table public.planner_events
  alter column topic set not null,
  alter column scheduled_date set not null,
  alter column completed set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'planner_events_topic_not_empty'
      and conrelid = 'public.planner_events'::regclass
  ) then
    alter table public.planner_events
      add constraint planner_events_topic_not_empty
      check (char_length(trim(topic)) > 0);
  end if;
end
$$;

-- Índice para listado por usuario y fecha planificada.
create index if not exists planner_events_user_scheduled_date_idx
  on public.planner_events(user_id, scheduled_date, starts_at);

-- RLS: las políticas owner-only existentes (select/insert/update/delete) ya cubren
-- el toggle (update) por user_id. Se mantienen sin cambios.
