-- MiProfeIA - esquema inicial
-- Ejecutar en Supabase SQL Editor.

create extension if not exists pgcrypto;

-- Perfiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Usuario',
  created_at timestamptz not null default now(),
  constraint profiles_display_name_not_empty check (char_length(trim(display_name)) > 0)
);

-- Asignaturas
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  color text not null default '#2563eb',
  progress integer not null default 0 check (progress between 0 and 100),
  details text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tareas
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  description text,
  due_date date,
  priority text not null default 'Media' check (priority in ('Alta', 'Media', 'Baja')),
  type text not null default 'Tarea' check (type in ('Tarea', 'Examen', 'Proyecto')),
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Eventos de planificación
create table if not exists public.planner_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  subject text,
  subject_id uuid references public.subjects(id) on delete set null,
  starts_at timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes > 0),
  created_at timestamptz not null default now()
);

-- Sesiones de estudio
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  subject text,
  subject_id uuid references public.subjects(id) on delete set null,
  minutes_studied integer not null check (minutes_studied > 0),
  studied_at date not null default current_date,
  created_at timestamptz not null default now()
);

-- Resultados de ejercicios
create table if not exists public.exercise_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  exercise_id text not null,
  answer text,
  result boolean not null,
  completed_at timestamptz not null default now()
);

-- Índices
create index if not exists subjects_user_id_idx on public.subjects(user_id);
create index if not exists tasks_user_id_idx on public.tasks(user_id);
create index if not exists tasks_user_due_idx on public.tasks(user_id, due_date);
create index if not exists planner_events_user_id_idx on public.planner_events(user_id);
create index if not exists planner_events_user_starts_idx on public.planner_events(user_id, starts_at);
create index if not exists study_sessions_user_id_idx on public.study_sessions(user_id);
create index if not exists study_sessions_user_date_idx on public.study_sessions(user_id, studied_at);
create index if not exists exercise_results_user_id_idx on public.exercise_results(user_id);

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists subjects_set_updated_at on public.subjects;
create trigger subjects_set_updated_at
before update on public.subjects
for each row execute function public.set_updated_at();

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

-- Crear perfil automáticamente al registrarse
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), 'Usuario')
  )
  on conflict (id) do update
    set display_name = excluded.display_name;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.tasks enable row level security;
alter table public.planner_events enable row level security;
alter table public.study_sessions enable row level security;
alter table public.exercise_results enable row level security;

-- Profiles policies
drop policy if exists "Profiles are viewable by owner" on public.profiles;
create policy "Profiles are viewable by owner"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Profiles can be inserted by owner" on public.profiles;
create policy "Profiles can be inserted by owner"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Profiles can be updated by owner" on public.profiles;
create policy "Profiles can be updated by owner"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Generic owner policies helper macro is not used; explicit policies for clarity.
-- Subjects
drop policy if exists "Subjects select own" on public.subjects;
create policy "Subjects select own" on public.subjects for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Subjects insert own" on public.subjects;
create policy "Subjects insert own" on public.subjects for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Subjects update own" on public.subjects;
create policy "Subjects update own" on public.subjects for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Subjects delete own" on public.subjects;
create policy "Subjects delete own" on public.subjects for delete to authenticated using ((select auth.uid()) = user_id);

-- Tasks
drop policy if exists "Tasks select own" on public.tasks;
create policy "Tasks select own" on public.tasks for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Tasks insert own" on public.tasks;
create policy "Tasks insert own" on public.tasks for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Tasks update own" on public.tasks;
create policy "Tasks update own" on public.tasks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Tasks delete own" on public.tasks;
create policy "Tasks delete own" on public.tasks for delete to authenticated using ((select auth.uid()) = user_id);

-- Planner events
drop policy if exists "Planner events select own" on public.planner_events;
create policy "Planner events select own" on public.planner_events for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Planner events insert own" on public.planner_events;
create policy "Planner events insert own" on public.planner_events for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Planner events update own" on public.planner_events;
create policy "Planner events update own" on public.planner_events for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Planner events delete own" on public.planner_events;
create policy "Planner events delete own" on public.planner_events for delete to authenticated using ((select auth.uid()) = user_id);

-- Study sessions
drop policy if exists "Study sessions select own" on public.study_sessions;
create policy "Study sessions select own" on public.study_sessions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Study sessions insert own" on public.study_sessions;
create policy "Study sessions insert own" on public.study_sessions for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Study sessions update own" on public.study_sessions;
create policy "Study sessions update own" on public.study_sessions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Study sessions delete own" on public.study_sessions;
create policy "Study sessions delete own" on public.study_sessions for delete to authenticated using ((select auth.uid()) = user_id);

-- Exercise results
drop policy if exists "Exercise results select own" on public.exercise_results;
create policy "Exercise results select own" on public.exercise_results for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Exercise results insert own" on public.exercise_results;
create policy "Exercise results insert own" on public.exercise_results for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Exercise results update own" on public.exercise_results;
create policy "Exercise results update own" on public.exercise_results for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Exercise results delete own" on public.exercise_results;
create policy "Exercise results delete own" on public.exercise_results for delete to authenticated using ((select auth.uid()) = user_id);
