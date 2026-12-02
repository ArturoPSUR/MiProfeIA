import type { Metadata } from "next";
import { PageHeading, SectionCard, ProgressBar, Badge, EmptyState } from "@/components/ui";
import { getSubjects, getTasks, getStudySessions, getExerciseResults } from "@/lib/db";

export const metadata: Metadata = {
  title: "Progreso",
  description: "Sigue tu evolución académica por asignatura, horas y rendimiento.",
};

export default async function ProgresoPage() {
  const [subjects, tasks, sessions, results] = await Promise.all([
    getSubjects(),
    getTasks(),
    getStudySessions(),
    getExerciseResults(),
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalHours = Math.round(sessions.reduce((a, s) => a + s.minutes_studied, 0) / 60 * 10) / 10;
  const correct = results.filter((r) => r.result).length;
  const accuracy = results.length ? Math.round((correct / results.length) * 100) : 0;
  const progresoMedio = subjects.length ? Math.round(subjects.reduce((a, s) => a + s.progress, 0) / subjects.length) : 0;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Progreso"
        title="Tu progreso académico"
        description="Revisa tu evolución con datos reales guardados en tu cuenta."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-sm text-slate-600 dark:text-slate-300">Progreso medio</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{progresoMedio}%</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Asignaturas</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-sm text-slate-600 dark:text-slate-300">Tareas completadas</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{completedTasks}/{totalTasks}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">En tu cuenta</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-sm text-slate-600 dark:text-slate-300">Horas estudiadas</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{totalHours}&nbsp;h</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Sesiones registradas</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-sm text-slate-600 dark:text-slate-300">Acierto en ejercicios</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{accuracy}%</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{correct} de {results.length} correctos</p>
        </div>
      </div>

      <SectionCard title="Progreso por asignatura" description="Avance registrado en cada asignatura.">
        {subjects.length === 0 ? (
          <EmptyState title="Todavía no tienes asignaturas" description="Cuando añadas asignaturas, podrás ver aquí su progreso." />
        ) : (
          <div className="space-y-4">
            {subjects.map((asig) => (
              <div key={asig.id} className="rounded-xl border border-border p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: asig.color }} aria-hidden="true" />
                    <p className="font-medium text-foreground truncate">{asig.name}</p>
                  </div>
                  <Badge tone={asig.progress >= 70 ? "green" : asig.progress >= 40 ? "amber" : "slate"}>
                    {asig.progress >= 70 ? "Buen ritmo" : asig.progress >= 40 ? "En progreso" : "Empezando"}
                  </Badge>
                </div>
                <ProgressBar value={asig.progress} color={asig.color} label={`Progreso ${asig.name}`} />
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="Actividad reciente" description="Resumen basado en tus datos reales.">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-4">
            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">Tareas</p>
            <p className="mt-1 text-sm leading-6 text-emerald-800 dark:text-emerald-200">
              {totalTasks === 0 ? "Todavía no tienes tareas creadas." : `Has completado ${completedTasks} de ${totalTasks} tareas.`}
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-4">
            <p className="text-sm font-semibold text-amber-950 dark:text-amber-100">Estudio</p>
            <p className="mt-1 text-sm leading-6 text-amber-900 dark:text-amber-200">
              {sessions.length === 0 ? "Aún no hay sesiones de estudio registradas." : `Has registrado ${totalHours} horas de estudio en ${sessions.length} sesiones.`}
            </p>
          </div>
          <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 p-4">
            <p className="text-sm font-semibold text-blue-950 dark:text-blue-100">Ejercicios</p>
            <p className="mt-1 text-sm leading-6 text-blue-900 dark:text-blue-100">
              {results.length === 0 ? "Todavía no has realizado ejercicios guardados." : `Tu tasa de acierto es del ${accuracy}% en ${results.length} intentos.`}
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
