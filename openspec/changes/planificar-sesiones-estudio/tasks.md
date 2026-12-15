# Tasks: Planificador de sesiones de estudio por asignatura

## 1. Datos (Supabase)
- [x] 1.1 Crear migración `supabase/migrations/<timestamp>_planner_study_sessions.sql` para extender `public.planner_events` con `topic text`, `scheduled_date date` y `completed boolean not null default false`.
- [x] 1.2 Implementar backfill seguro: `topic` desde `title` (o valor por defecto no vacío), `scheduled_date` desde `starts_at`, `completed=false`; después endurecer `NOT NULL`/`CHECK (char_length(trim(topic)) > 0)`.
- [x] 1.3 Mantener compatibilidad: conservar `title`, `subject`, `starts_at` y `subject_id` (FK a `subjects` ON DELETE SET NULL); documentar que nuevas escrituras rellenan `title`/`starts_at`.
- [x] 1.4 Añadir índice `planner_events_user_scheduled_date_idx` en `(user_id, scheduled_date, starts_at)`.
- [x] 1.5 Verificar que las políticas RLS owner-only de `planner_events` cubren `select/insert/update/delete` (necesario para toggle).

## 2. Contrato de datos en app (`lib/db.ts`)
- [x] 2.1 Extender `PlannerEventRow` con `topic: string`, `scheduled_date: string`, `completed: boolean`.
- [x] 2.2 Actualizar `getPlannerEvents()` para seleccionar los nuevos campos y ordenar por `scheduled_date` ascendente y `starts_at` ascendente.
- [x] 2.3 Revisar consumidores (dashboard/planificador) para que compilen con el nuevo contrato.

## 3. Server Actions (`app/(app)/planificador/actions.ts`)
- [x] 3.1 Actualizar `createPlannerEvent` para validar/guardar `subjectId` opcional, `topic` requerido, `scheduledDate` requerida, `durationMinutes > 0`; insertar `completed=false` y rellenar compatibilidad (`title`, `starts_at`, `subject` opcional).
- [x] 3.2 Añadir `togglePlannerEventCompleted(id: string, completed: boolean): Promise<void>` con `requireUser()`, update filtrado por `id` y `user_id`, y `revalidatePath('/planificador')` + `revalidatePath('/dashboard')`.
- [x] 3.3 Mantener `deletePlannerEvent(id: string)` con control por `user_id` y revalidación.

## 4. UI `/planificador`
- [x] 4.1 En `app/(app)/planificador/page.tsx` cargar `getPlannerEvents()` y `getSubjects()` en paralelo y pasar `subjects` al cliente.
- [x] 4.2 En `planner-client.tsx` cambiar formulario a: asignatura (`subjectId` select), tema/objetivo (`topic`), fecha (`scheduledDate`, type=date), duración (`durationMinutes`).
- [x] 4.3 Mostrar lista con asignatura, tema/objetivo, fecha, duración y estado; añadir acción Completar/Reabrir usando `togglePlannerEventCompleted`.
- [x] 4.4 Mantener eliminar, estado vacío, mensajes accesibles de error/éxito y estados `pending`.

## 5. Verificación (QA)
- [ ] 5.1 Flujo E2E real en navegador: crear sesión, listar, marcar completada, reabrir, eliminar. **Pendiente: no se pudo ejecutar porque el entorno no tiene configuración de Supabase y `/planificador` responde 500 antes de renderizar.**
- [x] 5.2 Validaciones: revisadas en `createPlannerEvent` (topic/fecha/duración) y atributos `required` del formulario.
- [x] 5.3 Seguridad/RLS: verificado por código/migración (policies owner-only de `planner_events` y filtros `.eq("user_id", user.id)` en acciones). Queda pendiente la prueba E2E con dos usuarios cuando haya entorno Supabase.
- [x] 5.4 Compatibilidad: verificado por migración con backfill desde `title`/`starts_at` y escritura compatible (`title`/`starts_at`).
- [x] 5.5 Lint/typecheck/build: `npm run lint` OK, `npx tsc --noEmit` OK, `npm run build` OK. Intento de navegador con Playwright realizado; consola mostró 500 por falta de configuración de Supabase, sin secretos ni claves expuestas.
