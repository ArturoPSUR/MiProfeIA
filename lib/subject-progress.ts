/**
 * Contrato puro para el resumen de progreso real por asignatura.
 *
 * No importa clientes de Supabase ni módulos de servidor: puede reutilizarse
 * desde Server Components y desde helpers/cliente sin acoplamiento a la DB.
 */

export type SubjectProgressSummary = {
  taskTotal: number;
  taskDone: number;
  sessionTotal: number;
  sessionDone: number;
  realProgress: number;
};

type ProgressSubject = {
  id: string;
  user_id: string;
};

type ProgressTask = {
  user_id: string;
  subject_id: string | null;
  completed: boolean;
};

type ProgressEvent = {
  user_id: string;
  subject_id: string | null;
  completed: boolean;
};

type ProgressCounts = Pick<
  SubjectProgressSummary,
  "taskTotal" | "taskDone" | "sessionTotal" | "sessionDone"
>;

/**
 * `realProgress` derivado, nunca persistido en `subjects.progress`.
 * Total 0 => 0%; en caso contrario redondeo al entero más cercano.
 */
export function calculateRealProgress(
  taskTotal: number,
  taskDone: number,
  sessionTotal: number,
  sessionDone: number
): number {
  const totalItems = taskTotal + sessionTotal;
  if (totalItems === 0) return 0;

  const doneItems = taskDone + sessionDone;
  return Math.round((doneItems / totalItems) * 100);
}

/**
 * Agrega tareas y sesiones ya cargadas por el usuario autenticado.
 * Se filtra además por `user_id` del dueño de la asignatura para no mezclar
 * filas aunque las fuentes cambien en el futuro.
 */
export function buildSubjectProgressSummaries(
  subjects: readonly ProgressSubject[],
  tasks: readonly ProgressTask[],
  events: readonly ProgressEvent[]
): Record<string, SubjectProgressSummary> {
  const ownerById = new Map<string, string>();
  const countsById = new Map<string, ProgressCounts>();

  for (const subject of subjects) {
    ownerById.set(subject.id, subject.user_id);
    countsById.set(subject.id, {
      taskTotal: 0,
      taskDone: 0,
      sessionTotal: 0,
      sessionDone: 0,
    });
  }

  for (const task of tasks) {
    if (!task.subject_id || ownerById.get(task.subject_id) !== task.user_id) continue;
    const counts = countsById.get(task.subject_id);
    if (!counts) continue;
    counts.taskTotal += 1;
    if (task.completed) counts.taskDone += 1;
  }

  for (const event of events) {
    if (!event.subject_id || ownerById.get(event.subject_id) !== event.user_id) continue;
    const counts = countsById.get(event.subject_id);
    if (!counts) continue;
    counts.sessionTotal += 1;
    if (event.completed) counts.sessionDone += 1;
  }

  const summaries: Record<string, SubjectProgressSummary> = {};
  for (const subject of subjects) {
    const counts = countsById.get(subject.id) ?? {
      taskTotal: 0,
      taskDone: 0,
      sessionTotal: 0,
      sessionDone: 0,
    };
    summaries[subject.id] = {
      ...counts,
      realProgress: calculateRealProgress(
        counts.taskTotal,
        counts.taskDone,
        counts.sessionTotal,
        counts.sessionDone
      ),
    };
  }

  return summaries;
}
