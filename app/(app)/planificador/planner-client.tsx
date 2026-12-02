"use client";

import { useActionState } from "react";
import { createPlannerEvent, deletePlannerEvent, type PlannerState } from "./actions";
import type { PlannerEventRow } from "@/lib/db";
import { EmptyState, SectionCard } from "@/components/ui";

const initial: PlannerState = {};

export function PlannerClient({ events }: { events: PlannerEventRow[] }) {
  const [state, action, pending] = useActionState(createPlannerEvent, initial);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Nueva sesión</h2>
        <form action={action} className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-foreground">Título</label>
            <input id="title" name="title" required maxLength={120} placeholder="Ej. Repasar integrales…" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div>
            <label htmlFor="subject" className="mb-1.5 block text-sm font-medium text-foreground">Asignatura <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span></label>
            <input id="subject" name="subject" maxLength={80} placeholder="Matemáticas…" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div>
            <label htmlFor="durationMinutes" className="mb-1.5 block text-sm font-medium text-foreground">Duración (min)</label>
            <input id="durationMinutes" name="durationMinutes" type="number" min={15} step={15} defaultValue={60} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div className="xl:col-span-2">
            <label htmlFor="startsAt" className="mb-1.5 block text-sm font-medium text-foreground">Fecha y hora</label>
            <input id="startsAt" name="startsAt" type="datetime-local" required className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div className="xl:col-span-4 flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending} className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:text-slate-950">
              {pending ? "Guardando…" : "Añadir sesión"}
            </button>
            {state.error && <p className="text-sm text-red-700 dark:text-red-300" role="alert">{state.error}</p>}
            {state.success && <p className="text-sm text-emerald-700 dark:text-emerald-300" role="status">{state.success}</p>}
          </div>
        </form>
      </div>

      <SectionCard title="Tus sesiones planificadas" description="Eventos guardados en tu cuenta.">
        {events.length === 0 ? <EmptyState title="Todavía no tienes sesiones planificadas" description="Añade una sesión de estudio para organizar tu semana." /> : (
          <ul className="space-y-3">
            {events.map((event) => {
              const date = new Date(event.starts_at);
              return (
                <li key={event.id} className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-foreground">{event.title}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {event.subject ? `${event.subject} · ` : ""}
                      {new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short" }).format(date)} · {event.duration_minutes} min
                    </p>
                  </div>
                  <form action={deletePlannerEvent.bind(null, event.id)}>
                    <button type="submit" className="text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Eliminar</button>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
