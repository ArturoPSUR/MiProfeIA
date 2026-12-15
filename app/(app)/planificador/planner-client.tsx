"use client";

import { useActionState } from "react";
import {
  createPlannerEvent,
  deletePlannerEvent,
  togglePlannerEventCompleted,
  type PlannerState,
} from "./actions";
import type { PlannerEventRow, SubjectRow } from "@/lib/db";
import { Badge, EmptyState, SectionCard } from "@/components/ui";
import { formatFecha } from "@/lib/format";

const initial: PlannerState = {};

export function PlannerClient({
  events,
  subjects,
}: {
  events: PlannerEventRow[];
  subjects: SubjectRow[];
}) {
  const [state, action, pending] = useActionState(createPlannerEvent, initial);
  const subjectMap = new Map(subjects.map((subject) => [subject.id, subject]));
  const pendingEvents = events.filter((event) => !event.completed);
  const completedEvents = events.filter((event) => event.completed);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Nueva sesión</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Define qué vas a estudiar, cuándo y durante cuánto tiempo.
        </p>
        <form action={action} className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <label htmlFor="topic" className="mb-1.5 block text-sm font-medium text-foreground">
              Tema u objetivo
            </label>
            <input
              id="topic"
              name="topic"
              required
              maxLength={160}
              placeholder="Ej. Repasar integrales definidas…"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div>
            <label htmlFor="subjectId" className="mb-1.5 block text-sm font-medium text-foreground">
              Asignatura <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span>
            </label>
            <select
              id="subjectId"
              name="subjectId"
              defaultValue=""
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="">Sin asignatura</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="durationMinutes" className="mb-1.5 block text-sm font-medium text-foreground">
              Duración estimada (min)
            </label>
            <input
              id="durationMinutes"
              name="durationMinutes"
              type="number"
              min={15}
              step={15}
              defaultValue={60}
              required
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div>
            <label htmlFor="scheduledDate" className="mb-1.5 block text-sm font-medium text-foreground">
              Fecha
            </label>
            <input
              id="scheduledDate"
              name="scheduledDate"
              type="date"
              required
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div className="xl:col-span-4 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:text-slate-950"
            >
              {pending ? "Guardando…" : "Añadir sesión"}
            </button>
            {state.error && (
              <p className="text-sm text-red-700 dark:text-red-300" role="alert">
                {state.error}
              </p>
            )}
            {state.success && (
              <p className="text-sm text-emerald-700 dark:text-emerald-300" role="status">
                {state.success}
              </p>
            )}
          </div>
        </form>
      </div>

      <SectionCard title="Sesiones pendientes" description="Sesiones de estudio que todavía no has completado.">
        {pendingEvents.length === 0 ? (
          <EmptyState
            title="No tienes sesiones pendientes"
            description="Añade una sesión de estudio para organizar tu próxima jornada."
          />
        ) : (
          <ul className="space-y-3">
            {pendingEvents.map((event) => (
              <PlannerEventItem
                key={event.id}
                event={event}
                subject={event.subject_id ? subjectMap.get(event.subject_id) : undefined}
              />
            ))}
          </ul>
        )}
      </SectionCard>

      <SectionCard title="Sesiones completadas" description="Sesiones que ya has realizado.">
        {completedEvents.length === 0 ? (
          <EmptyState
            title="Aún no has completado sesiones"
            description="Cuando marques una sesión como completada aparecerá aquí."
          />
        ) : (
          <ul className="space-y-3">
            {completedEvents.map((event) => (
              <PlannerEventItem
                key={event.id}
                event={event}
                subject={event.subject_id ? subjectMap.get(event.subject_id) : undefined}
              />
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

function PlannerEventItem({
  event,
  subject,
}: {
  event: PlannerEventRow;
  subject: SubjectRow | undefined;
}) {
  const subjectName = subject?.name ?? event.subject ?? "Sin asignatura";

  return (
    <li className={`rounded-xl border border-border p-4 ${event.completed ? "bg-surface-muted/60" : ""}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`font-semibold ${event.completed ? "text-slate-800 dark:text-slate-100" : "text-foreground"}`}>
              {event.topic}
            </h3>
            <Badge tone={event.completed ? "green" : "blue"}>
              {event.completed ? "Completada" : "Pendiente"}
            </Badge>
          </div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              {subject?.color && (
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: subject.color }}
                  aria-hidden="true"
                />
              )}
              {subjectName}
            </span>
            {" · "}
            {formatFecha(event.scheduled_date)}
            {" · "}
            {event.duration_minutes} min
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <form action={togglePlannerEventCompleted.bind(null, event.id, !event.completed)}>
            <button
              type="submit"
              className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {event.completed ? "Reabrir" : "Completar"}
            </button>
          </form>
          <form action={deletePlannerEvent.bind(null, event.id)}>
            <button
              type="submit"
              className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Eliminar
            </button>
          </form>
        </div>
      </div>
    </li>
  );
}
