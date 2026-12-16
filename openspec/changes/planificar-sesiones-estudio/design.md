# Design: Planificador de sesiones de estudio por asignatura

## Technical Approach
Evolución incremental de la funcionalidad existente de planificador (`public.planner_events`, ruta `/planificador`) para minimizar riesgo y reutilizar patrones ya presentes en MiProfeIA: Server Component para carga, Client Component para formulario/lista, Server Actions para mutaciones, `revalidatePath` y RLS por `user_id`.

No se crea una tabla nueva; se extiende `planner_events` para cubrir el nuevo modelo.

## Data Model (Supabase)

### Migración nueva
- Crear una migración nueva en `supabase/migrations/` (nombre con timestamp, p. ej. `YYYYMMDDHHMMSS_planner_study_sessions.sql`).
- No editar `20261202150000_init_miprofeia.sql`.

### Cambios en `public.planner_events`
Columnas nuevas:
- `topic text` (tema/objetivo). Requerido.
- `scheduled_date date` (fecha planificada). Requerido.
- `completed boolean not null default false`.

Columnas existentes (compatibilidad):
- `title text not null` se mantiene; al crear se rellena con `topic`.
- `subject text` se mantiene como denormalización opcional/compatibilidad.
- `subject_id uuid references public.subjects(id) on delete set null` ya existe; se usa como vínculo real con asignatura.
- `starts_at timestamptz not null` se mantiene por compatibilidad; al crear se deriva de `scheduled_date` (p. ej. `scheduled_date` a medianoche UTC/ISO normalizada) para no romper constraints/lecturas.
- `duration_minutes integer not null default 60 check (duration_minutes > 0)` se mantiene.

Backfill seguro:
- `topic = coalesce(nullif(trim(title), ''), 'Sesión de estudio')` donde `topic` esté vacío/nulo.
- `scheduled_date = coalesce(scheduled_date, (starts_at at time zone 'UTC')::date, current_date)`.
- `completed = coalesce(completed, false)`.

Endurecimiento tras backfill:
- `alter column topic set not null`.
- `alter column scheduled_date set not null`.
- constraint: `check (char_length(trim(topic)) > 0)`.

Índice:
- `create index if not exists planner_events_user_scheduled_date_idx on public.planner_events(user_id, scheduled_date, starts_at);`

### RLS / seguridad
- Mantener RLS habilitado (`alter table public.planner_events enable row level security` ya existe).
- Verificar que las políticas owner-only existentes cubren `select`, `insert`, `update`, `delete` con `((select auth.uid()) = user_id)` y `with check` en insert/update.
- No se requieren políticas nuevas si las actuales ya cubren el `update` del toggle; la implementación debe confirmarlo.

## Server/Types Contract

### `lib/db.ts`
Extender `PlannerEventRow`:
```ts
export type PlannerEventRow = {
  id: string;
  user_id: string;
  title: string;
  subject: string | null;
  subject_id: string | null;
  topic: string;
  scheduled_date: string; // YYYY-MM-DD
  starts_at: string;
  duration_minutes: number;
  completed: boolean;
  created_at: string;
};
```

`getPlannerEvents()`:
- `select("id, user_id, title, subject, subject_id, topic, scheduled_date, starts_at, duration_minutes, completed, created_at")`
- `order("scheduled_date", { ascending: true }).order("starts_at", { ascending: true })`
- filtra por `user_id` (ya existente).

## Server Actions (`app/(app)/planificador/actions.ts`)

### Tipos
```ts
export type PlannerState = { error?: string; success?: string };
```

### `createPlannerEvent(_prev: PlannerState, fd: FormData): Promise<PlannerState>`
- Requiere usuario (`requireUser()`).
- Lee/valida: `topic` (string trim, obligatorio), `subjectId` (opcional), `scheduledDate` (YYYY-MM-DD obligatorio), `durationMinutes` (entero > 0, default 60).
- Inserta:
  - `user_id: user.id`
  - `title: topic` (compatibilidad)
  - `topic`
  - `subject_id: subjectId || null`
  - `subject`: nombre denormalizado opcional o `null` (la UI puede enviar/omitir; no confiar en cliente)
  - `scheduled_date`
  - `starts_at`: derivado de `scheduled_date` (ISO compatible)
  - `duration_minutes`
  - `completed: false`
- Revalida `/planificador` y `/dashboard`.

### `togglePlannerEventCompleted(id: string, completed: boolean): Promise<void>`
- Requiere usuario.
- `update({ completed })` filtrado por `.eq("id", id).eq("user_id", user.id)`.
- Revalida `/planificador` y `/dashboard`.

### `deletePlannerEvent(id: string): Promise<void>`
- Mantener firma/contrato actual.
- Requiere usuario y filtra por `id` + `user_id`.
- Revalida `/planificador` y `/dashboard`.

## UI/Routes

### `app/(app)/planificador/page.tsx`
- Server Component async.
- Carga en paralelo: `getPlannerEvents()` y `getSubjects()`.
- Pasa `events` y `subjects` a `PlannerClient`.

### `app/(app)/planificador/planner-client.tsx`
- Formulario:
  - Asignatura: `<select name="subjectId">` con opción "Sin asignatura" y opciones de `subjects` (`id`, `name`).
  - Tema/objetivo: `<input name="topic" required maxLength={160}>`.
  - Fecha: `<input name="scheduledDate" type="date" required>`.
  - Duración estimada (min): `<input name="durationMinutes" type="number" min={15} step={15} defaultValue={60}>`.
- Lista:
  - Muestra asignatura (nombre desde `subject_id`/mapa de subjects; fallback a `subject`/Sin asignatura), tema/objetivo, fecha (`scheduled_date`), duración, estado.
  - Acción completar/reabrir (form action a `togglePlannerEventCompleted`).
  - Acción eliminar (mantener).
- Accesibilidad: labels reales, `role="alert"` para error, `role="status"` para éxito, foco visible.
- Estado vacío cuando no hay sesiones.

## Security & Validation
- Todas las mutaciones llaman `requireUser()` y filtran por `user_id`.
- Validación server-side de campos obligatorios y rangos.
- `subject_id` no confiado: FK + RLS garantizan propiedad; la acción solo inserta IDs recibidos y el usuario debe ser dueño.
- No exponer secretos ni usar service role en cliente.

## Migration / Compatibility Notes
- Backfill evita nulos en `topic`/`scheduled_date` para filas antiguas.
- Se conserva `title`/`starts_at` para evitar roturas con código desplegado o consultas antiguas.
- La UI nueva deja de usar `title`/`startsAt` como campos de entrada y pasa a `topic`/`scheduledDate`.

## Out of Scope
- Edición inline completa de una sesión.
- Drag-and-drop o vista calendario.
- Notificaciones/recordatorios.
- Sincronización automática con `study_sessions` al completar.
- Cambios en `components/` compartidos salvo los estrictamente necesarios en turno UI.