import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading, ProgressBar, SectionCard, StatCard, Badge, EmptyState } from "@/components/ui";
import { IconBook, IconChart, IconCheck, IconClock } from "@/components/icons";
import { getCurrentProfile } from "@/lib/supabase/auth";
import { getSubjects, getTasks, getPlannerEvents, getStudySessions } from "@/lib/db";
import { formatFechaCorta } from "@/lib/format";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Resumen personalizado de tu estudio, tareas y progreso.",
};

export default async function DashboardPage() {
  const [profile, subjects, tasks, events, sessions] = await Promise.all([
    getCurrentProfile(),
    getSubjects(),
    getTasks(),
    getPlannerEvents(),
    getStudySessions(),
  ]);

  const displayName = profile?.display_name ?? "Usuario";
  const firstName = displayName === "Usuario" ? "Usuario" : displayName.split(/\s+/)[0];
  const tareasPendientes = tasks.filter((t) => !t.completed);
  const proximasTareas = tareasPendientes
    .filter((t) => t.due_date)
    .slice(0, 4);
  const now = new Date();
  const upcomingEvents = events
    .filter((e) => new Date(e.starts_at) >= new Date(now.getTime() - 60 * 60 * 1000))
    .slice(0, 3);
  const progresoMedio = subjects.length
    ? Math.round(subjects.reduce((acc, a) => acc + a.progress, 0) / subjects.length)
    : 0;
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 7);
  const horasSemana = Math.round(
    sessions
      .filter((s) => new Date(s.studied_at + "T00:00:00") >= weekStart)
      .reduce((acc, s) => acc + s.minutes_studied, 0) / 60 * 10
  ) / 10;
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Dashboard"
        title={`Hola, ${firstName}`}
        description="Aquí tienes un resumen de tu estudio, tus próximas entregas y el progreso de tus asignaturas."
        actions={
          <Link
            href="/planificador"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white dark:text-slate-950 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Ver planificador
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Progreso general"
          value={`${progresoMedio}%`}
          detail={subjects.length ? "Media de tus asignaturas" : "Añade asignaturas para medir tu progreso"}
          icon={<IconChart className="size-5" />}
          tone="primary"
        />
        <StatCard
          label="Tareas pendientes"
          value={`${tareasPendientes.length}`}
          detail={`${tasks.filter((t) => t.completed).length} completadas`}
          icon={<IconCheck className="size-5" />}
          tone="warning"
        />
        <StatCard
          label="Horas esta semana"
          value={`${horasSemana} h`}
          detail="Registradas en sesiones de estudio"
          icon={<IconClock className="size-5" />}
          tone="success"
        />
        <StatCard
          label="Asignaturas"
          value={`${subjects.length}`}
          detail="En tu cuenta"
          icon={<IconBook className="size-5" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <SectionCard
          title="Próximas entregas"
          description="Lo más urgente para los próximos días."
          className="xl:col-span-2"
          action={
            <Link href="/tareas" className="text-sm font-medium text-primary hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
              Ver todas
            </Link>
          }
        >
          {proximasTareas.length === 0 ? (
            <EmptyState title="Todavía no tienes tareas" description="Crea tus tareas y aparecerán aquí con sus fechas de entrega." action={<Link href="/tareas" className="text-sm font-medium text-primary hover:underline">Crear tarea</Link>} />
          ) : (
            <ul className="space-y-3">
              {proximasTareas.map((tarea) => {
                const asig = tarea.subject_id ? subjectMap.get(tarea.subject_id) : undefined;
                const prioridadTone = tarea.priority === "Alta" ? "red" : tarea.priority === "Media" ? "amber" : "slate";
                return (
                  <li key={tarea.id} className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-foreground">{tarea.title}</p>
                        <Badge tone={prioridadTone}>{tarea.priority}</Badge>
                        <Badge tone="blue">{tarea.type}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        {asig?.name ?? "Sin asignatura"}{tarea.due_date ? ` · Entrega: ${formatFechaCorta(tarea.due_date)}` : ""}
                      </p>
                    </div>
                    {asig && (
                      <div className="shrink-0 text-sm text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-full" style={{ backgroundColor: asig.color }} aria-hidden="true" />
                          {asig.name}
                        </span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Próximas sesiones"
          description="Tus próximas sesiones planificadas."
          action={
            <Link href="/planificador" className="text-sm font-medium text-primary hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
              Planificador
            </Link>
          }
        >
          {upcomingEvents.length === 0 ? (
            <EmptyState title="Sin sesiones planificadas" description="Planifica una sesión de estudio para verla aquí." />
          ) : (
            <ul className="space-y-3">
              {upcomingEvents.map((event) => (
                <li key={event.id} className="rounded-xl bg-surface-muted p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-foreground">{event.title}</p>
                    <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">{event.duration_minutes} min</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {event.subject ? `${event.subject} · ` : ""}
                    {new Intl.DateTimeFormat("es-ES", { dateStyle: "short", timeStyle: "short" }).format(new Date(event.starts_at))}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Progreso por asignatura"
        description="Un vistazo rápido a cómo avanzas en cada materia."
        action={
          <Link href="/progreso" className="text-sm font-medium text-primary hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
            Ver detalle
          </Link>
        }
      >
        {subjects.length === 0 ? (
          <EmptyState title="Todavía no tienes asignaturas" description="Añade asignaturas para ver tu progreso aquí." action={<Link href="/asignaturas" className="text-sm font-medium text-primary hover:underline">Añadir asignatura</Link>} />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {subjects.map((asig) => (
              <div key={asig.id} className="rounded-xl border border-border p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: asig.color }} aria-hidden="true" />
                    <p className="font-medium text-foreground truncate">{asig.name}</p>
                  </div>
                </div>
                <ProgressBar value={asig.progress} color={asig.color} label={`Progreso ${asig.name}`} />
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
