"use client";

import { useActionState, useMemo, useState } from "react";
import {
  createSubject,
  deleteSubject,
  updateSubjectQuick,
  type SubjectState,
} from "./actions";
import type { SubjectProgressSummary, SubjectRow } from "@/lib/db";
import { Badge, EmptyState, ProgressBar } from "@/components/ui";

const initial: SubjectState = {};

type StatusFilter = "all" | "not_started" | "in_progress" | "completed";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "not_started", label: "Sin empezar" },
  { value: "in_progress", label: "En progreso" },
  { value: "completed", label: "Completada" },
];

function emptySummary(): SubjectProgressSummary {
  return { taskTotal: 0, taskDone: 0, sessionTotal: 0, sessionDone: 0, realProgress: 0 };
}

function matchesStatus(realProgress: number, filter: StatusFilter): boolean {
  if (filter === "all") return true;
  if (filter === "not_started") return realProgress === 0;
  if (filter === "in_progress") return realProgress > 0 && realProgress < 100;
  return realProgress === 100;
}

function statusLabel(realProgress: number): string {
  if (realProgress === 0) return "Sin empezar";
  if (realProgress === 100) return "Completada";
  return "En progreso";
}

function statusTone(realProgress: number): "slate" | "amber" | "green" {
  if (realProgress === 0) return "slate";
  if (realProgress === 100) return "green";
  return "amber";
}

function SubjectQuickEdit({
  subject,
}: {
  subject: SubjectRow;
}) {
  const [state, action, pending] = useActionState(
    updateSubjectQuick.bind(null, subject.id),
    initial
  );

  return (
    <form action={action} className="mt-4 space-y-3 rounded-xl border border-border bg-background/60 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Progreso manual
      </p>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
        <div>
          <label
            htmlFor={`details-${subject.id}`}
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Descripción
          </label>
          <input
            id={`details-${subject.id}`}
            name="details"
            maxLength={160}
            defaultValue={subject.details ?? ""}
            placeholder="Temas, profesor o notas…"
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
        <div>
          <label
            htmlFor={`progress-${subject.id}`}
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Manual (0-100)
          </label>
          <input
            id={`progress-${subject.id}`}
            name="progress"
            type="number"
            min={0}
            max={100}
            step={1}
            inputMode="numeric"
            defaultValue={subject.progress}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-foreground hover:bg-slate-50 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:bg-slate-800"
        >
          {pending ? "Guardando…" : "Guardar cambios"}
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
  );
}

export function SubjectsClient({
  subjects,
  summaries,
}: {
  subjects: SubjectRow[];
  summaries: Record<string, SubjectProgressSummary>;
}) {
  const [state, action, pending] = useActionState(createSubject, initial);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filteredSubjects = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return subjects.filter((subject) => {
      const summary = summaries[subject.id] ?? emptySummary();
      const haystack = `${subject.name} ${subject.details ?? ""}`.toLocaleLowerCase();
      const matchesQuery = normalizedQuery === "" || haystack.includes(normalizedQuery);
      return matchesQuery && matchesStatus(summary.realProgress, statusFilter);
    });
  }, [subjects, summaries, query, statusFilter]);

  const hasActiveFilters = query.trim() !== "" || statusFilter !== "all";

  function clearFilters() {
    setQuery("");
    setStatusFilter("all");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Añadir asignatura</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Crea asignaturas reales para organizar tu estudio.
        </p>
        <form action={action} className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground">
              Nombre
            </label>
            <input
              id="name"
              name="name"
              required
              maxLength={80}
              placeholder="Ej. Matemáticas…"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
          <div>
            <label htmlFor="color" className="mb-1.5 block text-sm font-medium text-foreground">
              Color
            </label>
            <input
              id="color"
              name="color"
              type="color"
              defaultValue="#2563eb"
              className="h-[42px] w-full rounded-xl border border-border bg-background px-2 py-1"
            />
          </div>
          <div className="xl:col-span-4">
            <label htmlFor="details" className="mb-1.5 block text-sm font-medium text-foreground">
              Descripción{" "}
              <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span>
            </label>
            <input
              id="details"
              name="details"
              maxLength={160}
              placeholder="Temas, profesor o notas…"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
          <div className="xl:col-span-4 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:text-slate-950"
            >
              {pending ? "Guardando…" : "Añadir asignatura"}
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

      {subjects.length === 0 ? (
        <EmptyState
          title="Todavía no tienes asignaturas"
          description="Añade tu primera asignatura para empezar a organizar tu estudio."
        />
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px] md:items-end">
              <div>
                <label htmlFor="subject-search" className="mb-1.5 block text-sm font-medium text-foreground">
                  Buscar asignatura
                </label>
                <input
                  id="subject-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por nombre o descripción…"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
              <div>
                <label htmlFor="subject-status" className="mb-1.5 block text-sm font-medium text-foreground">
                  Estado (progreso real)
                </label>
                <select
                  id="subject-status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 dark:text-slate-300">
              <p aria-live="polite">
                Mostrando <span className="font-medium text-foreground">{filteredSubjects.length}</span> de{" "}
                <span className="font-medium text-foreground">{subjects.length}</span> asignaturas.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  Limpiar búsqueda y filtros
                </button>
              )}
            </div>
          </div>

          {filteredSubjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center shadow-sm">
              <p className="text-base font-semibold text-foreground">No hay asignaturas que coincidan</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
                Prueba con otro texto o cambia el filtro de estado para ver más resultados.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:text-slate-950"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredSubjects.map((asig) => {
                const summary = summaries[asig.id] ?? emptySummary();
                const hasLinkedActivity = summary.taskTotal + summary.sessionTotal > 0;
                return (
                  <article
                    key={asig.id}
                    className="flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="size-3 shrink-0 rounded-full"
                            style={{ backgroundColor: asig.color }}
                            aria-hidden="true"
                          />
                          <h2 className="truncate text-lg font-semibold text-foreground">{asig.name}</h2>
                        </div>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {asig.details || "Sin descripción"}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <Badge tone={statusTone(summary.realProgress)}>{statusLabel(summary.realProgress)}</Badge>
                        <span className="text-xs text-slate-500 dark:text-slate-400">Manual: {asig.progress}%</span>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-900/40">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-foreground">Progreso real</p>
                        <p className="text-sm font-semibold text-foreground">{summary.realProgress}%</p>
                      </div>
                      <ProgressBar value={summary.realProgress} color={asig.color} label={`Progreso real de ${asig.name}`} />
                      <dl className="grid grid-cols-2 gap-2 text-sm">
                        <div className="rounded-lg bg-surface px-3 py-2">
                          <dt className="text-slate-500 dark:text-slate-400">Tareas</dt>
                          <dd className="font-medium text-foreground">
                            {summary.taskDone}/{summary.taskTotal}
                          </dd>
                        </div>
                        <div className="rounded-lg bg-surface px-3 py-2">
                          <dt className="text-slate-500 dark:text-slate-400">Sesiones</dt>
                          <dd className="font-medium text-foreground">
                            {summary.sessionDone}/{summary.sessionTotal}
                          </dd>
                        </div>
                      </dl>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {hasLinkedActivity
                          ? "Calculado a partir de tareas y sesiones planificadas vinculadas."
                          : "Sin actividad vinculada. El progreso real será 0% hasta que vincules tareas o sesiones."}
                      </p>
                    </div>

                    <SubjectQuickEdit subject={asig} />

                    <div className="mt-4 flex justify-end border-t border-border pt-4">
                      <form action={deleteSubject.bind(null, asig.id)}>
                        <button
                          type="submit"
                          className="rounded-sm text-sm font-medium text-red-600 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-red-400 dark:hover:text-red-300"
                        >
                          Eliminar asignatura
                        </button>
                      </form>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
