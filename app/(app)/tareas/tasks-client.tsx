"use client";

import { useActionState } from "react";
import { createTask, toggleTask, deleteTask, type TaskState } from "./actions";
import type { SubjectRow, TaskRow } from "@/lib/db";
import { Badge, EmptyState, SectionCard } from "@/components/ui";
import { formatFecha } from "@/lib/format";

const initial: TaskState = {};
function prioridadTone(p: string) { return p === "Alta" ? "red" : p === "Media" ? "amber" : "slate"; }
function tipoTone(t: string) { return t === "Examen" ? "violet" : t === "Proyecto" ? "blue" : "slate"; }

export function TasksClient({ tasks, subjects }: { tasks: TaskRow[]; subjects: SubjectRow[] }) {
  const [state, action, pending] = useActionState(createTask, initial);
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const pendientes = tasks.filter((t) => !t.completed);
  const completadas = tasks.filter((t) => t.completed);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Nueva tarea</h2>
        <form action={action} className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-foreground">Título</label>
            <input id="title" name="title" required maxLength={120} placeholder="Ej. Repasar tema 3…" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div>
            <label htmlFor="type" className="mb-1.5 block text-sm font-medium text-foreground">Tipo</label>
            <select id="type" name="type" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <option>Tarea</option><option>Examen</option><option>Proyecto</option>
            </select>
          </div>
          <div>
            <label htmlFor="priority" className="mb-1.5 block text-sm font-medium text-foreground">Prioridad</label>
            <select id="priority" name="priority" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <option>Media</option><option>Alta</option><option>Baja</option>
            </select>
          </div>
          <div>
            <label htmlFor="dueDate" className="mb-1.5 block text-sm font-medium text-foreground">Fecha</label>
            <input id="dueDate" name="dueDate" type="date" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div>
            <label htmlFor="subjectId" className="mb-1.5 block text-sm font-medium text-foreground">Asignatura</label>
            <select id="subjectId" name="subjectId" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <option value="">Sin asignatura</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="xl:col-span-2">
            <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-foreground">Descripción <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span></label>
            <input id="description" name="description" maxLength={200} placeholder="Detalles…" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div className="xl:col-span-4 flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending} className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:text-slate-950">
              {pending ? "Guardando…" : "Añadir tarea"}
            </button>
            {state.error && <p className="text-sm text-red-700 dark:text-red-300" role="alert">{state.error}</p>}
            {state.success && <p className="text-sm text-emerald-700 dark:text-emerald-300" role="status">{state.success}</p>}
          </div>
        </form>
      </div>

      <SectionCard title="Pendientes" description="Tus tareas y exámenes por completar.">
        {pendientes.length === 0 ? <EmptyState title="Todavía no tienes tareas" description="Añade una tarea para empezar a organizar tu trabajo." /> : (
          <ul className="space-y-3">
            {pendientes.map((tarea) => {
              const asig = tarea.subject_id ? subjectMap.get(tarea.subject_id) : undefined;
              return (
                <li key={tarea.id} className="rounded-xl border border-border p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-foreground">{tarea.title}</h3>
                        <Badge tone={tipoTone(tarea.type)}>{tarea.type}</Badge>
                        <Badge tone={prioridadTone(tarea.priority)}>{tarea.priority}</Badge>
                      </div>
                      {tarea.description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{tarea.description}</p>}
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {asig ? <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: asig.color }} aria-hidden="true" />{asig.name}</span> : "Sin asignatura"}
                        {tarea.due_date ? ` · Entrega: ${formatFecha(tarea.due_date)}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <form action={toggleTask.bind(null, tarea.id, true)}>
                        <button type="submit" className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">Completar</button>
                      </form>
                      <form action={deleteTask.bind(null, tarea.id)}>
                        <button type="submit" className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">Eliminar</button>
                      </form>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>

      <SectionCard title="Completadas" description="Trabajo ya finalizado.">
        {completadas.length === 0 ? <EmptyState title="Aún no has completado tareas" description="Cuando completes una tarea aparecerá aquí." /> : (
          <ul className="space-y-3">
            {completadas.map((tarea) => {
              const asig = tarea.subject_id ? subjectMap.get(tarea.subject_id) : undefined;
              return (
                <li key={tarea.id} className="flex flex-col gap-2 rounded-xl border border-border bg-surface-muted/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium text-slate-800 dark:text-slate-100">{tarea.title}</h3>
                      <Badge tone="green">Completada</Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{asig?.name ?? "Sin asignatura"} · {tarea.type}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <form action={toggleTask.bind(null, tarea.id, false)}>
                      <button type="submit" className="text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Reabrir</button>
                    </form>
                    <form action={deleteTask.bind(null, tarea.id)}>
                      <button type="submit" className="text-sm font-medium text-red-600 hover:underline dark:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Eliminar</button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
