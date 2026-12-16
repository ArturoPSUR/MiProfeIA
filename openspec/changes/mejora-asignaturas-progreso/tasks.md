# Tasks: Mejora de la gestión de Asignaturas

## 1. Preparación / dependencias
- [x] 1.1 Asegurar prerrequisito: `planner_events` incluye `subject_id` (migración base) y `completed` (nueva migración idempotente `20261216120000_planner_events_completed.sql`).
- [x] 1.2 Revisar revalidación: `revalidatePath('/asignaturas')` añadido a las mutaciones de tareas y planificador existentes para evitar desfase del resumen.

## 2. Datos y contrato servidor (`lib/db.ts` / composición en ruta)
- [x] 2.1 Definir tipo de resumen por asignatura (`taskTotal`, `taskDone`, `sessionTotal`, `sessionDone`, `realProgress`) en `lib/subject-progress.ts` y reexportarlo desde `lib/db.ts`.
- [x] 2.2 Composición servidor del resumen en `getSubjectProgressSummaries()` (`lib/db.ts`, carga paralela de subjects/tasks/events); el consumo desde `page.tsx` queda para Turno 3 (UI).
- [x] 2.3 Implementar helper puro de cálculo `realProgress` (0-100, redondeo entero, total 0 => 0) y agregación por `subject_id` en `lib/subject-progress.ts`.

## 3. Server Actions (`app/(app)/asignaturas/actions.ts`)
- [x] 3.1 Añadir `updateSubjectQuick` con `requireUser()`, validación de `subjectId`, `details` (<=160) y `progress` entero (0-100).
- [x] 3.2 Persistir update owner-only (`subjects.update(...).eq('id', subjectId).eq('user_id', user.id).select('id').maybeSingle()`) y manejar caso sin fila afectada.
- [x] 3.3 Revalidar `/asignaturas`, `/dashboard` y `/progreso` tras actualización; mantener `createSubject`/`deleteSubject` compatibles.

## 4. UI `/asignaturas`
- [x] 4.1 Extender props de `SubjectsClient` para recibir resumen real por asignatura.
- [x] 4.2 Añadir controles de búsqueda (nombre/detalles) y filtro de estado (`Todas`, `Sin empezar`, `En progreso`, `Completada`) basados en progreso real.
- [x] 4.3 Mostrar estado vacío específico cuando no hay resultados por búsqueda/filtro.
- [x] 4.4 Mostrar en cada tarjeta desglose real: progreso real %, tareas completadas/total y sesiones completadas/total; distinguir progreso manual.
- [x] 4.5 Añadir edición rápida inline por asignatura para `details` y `progress` manual con submit, `pending`, y mensajes accesibles de error/éxito.
- [x] 4.6 Mantener crear/eliminar asignatura y estilos/accesibilidad coherentes (labels, foco visible, responsive).

## 5. Seguridad y validación
- [x] 5.1 Verificar que todas las mutaciones de asignaturas filtran por `user_id` y requieren usuario autenticado.
- [x] 5.2 Confirmar que lecturas de `tasks`/`planner_events` usadas para el resumen respetan RLS owner-only (cliente del usuario + `.eq("user_id", user.id)`, sin service role).
- [x] 5.3 Validar entradas inválidas (progress fuera de rango/no entero, details largo, id vacío) con errores claros.

## 6. Verificación (QA / Turno 4)
- [ ] 6.1 Manual: crear asignatura, buscar/filtrar, editar rápido, eliminar; comprobar estados vacío/éxito/error. **Bloqueado por entorno**: no hay `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ni archivos `.env*`; `GET /asignaturas` devuelve 500 en `lib/supabase/proxy.ts:7` y no hay sesión autenticada con la que ejecutar el flujo. Evidencia: `.playwright-mcp/04.1-asignaturas-500.png`, snapshot y consola de Playwright. Pendiente repetir con Supabase y usuario de prueba.
- [x] 6.2 Manual: validar fórmula de progreso real con casos (sin datos, solo tareas, solo sesiones, mezcla). **Verificado sobre el helper real** (`lib/subject-progress.ts` compilado y ejecutado): sin datos 0%, solo tareas 1/2 50%, solo sesiones 1/2 50%, mezcla 3/4 75%, todo completado 100%; la agregación excluye `subject_id` nulo y filas cuyo `user_id` no coincide con el dueño.
- [ ] 6.3 Seguridad: comprobar que usuario no propietario no puede actualizar/eliminar (y no ve datos ajenos). **Revisión estática conforme**: `requireUser()` + `.eq("id", subjectId).eq("user_id", user.id)` en mutaciones, lecturas filtradas por `user_id` y RLS owner-only en `20261202150000_init_miprofeia.sql` (subjects/tasks/planner_events). Queda pendiente la prueba runtime con dos usuarios porque el entorno no tiene Supabase configurado.
- [x] 6.4 Ejecutar `npm run lint`, `npx tsc --noEmit`, `npm run build` (ejecutados en Turno 2 por backend-qa; ver resultados en el informe).
- [x] 6.5 Registrar evidencia (capturas/notas) sin secretos ni datos sensibles. **Registrada**: HTTP 500 en `/asignaturas`, mensaje de consola «Your project's URL and Key are required…», petición `GET /asignaturas => 500` y captura `.playwright-mcp/04.1-asignaturas-500.png`; no se mostraron valores de variables de entorno.
