"use client";

import { useActionState } from "react";
import { createSubject, deleteSubject, type SubjectState } from "./actions";
import type { SubjectRow } from "@/lib/db";
import { ProgressBar, Badge, EmptyState } from "@/components/ui";

const initial: SubjectState = {};

export function SubjectsClient({ subjects }: { subjects: SubjectRow[] }) {
  const [state, action, pending] = useActionState(createSubject, initial);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Añadir asignatura</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Crea asignaturas reales para organizar tu estudio.</p>
        <form action={action} className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground">Nombre</label>
            <input id="name" name="name" required maxLength={80} placeholder="Ej. Matemáticas…" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div>
            <label htmlFor="color" className="mb-1.5 block text-sm font-medium text-foreground">Color</label>
            <input id="color" name="color" type="color" defaultValue="#2563eb" className="h-[42px] w-full rounded-xl border border-border bg-background px-2 py-1" />
          </div>
          <div className="xl:col-span-4">
            <label htmlFor="details" className="mb-1.5 block text-sm font-medium text-foreground">Descripción <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span></label>
            <input id="details" name="details" maxLength={160} placeholder="Temas, profesor o notas…" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </div>
          <div className="xl:col-span-4 flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending} className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:text-slate-950">
              {pending ? "Guardando…" : "Añadir asignatura"}
            </button>
            {state.error && <p className="text-sm text-red-700 dark:text-red-300" role="alert">{state.error}</p>}
            {state.success && <p className="text-sm text-emerald-700 dark:text-emerald-300" role="status">{state.success}</p>}
          </div>
        </form>
      </div>

      {subjects.length === 0 ? (
        <EmptyState title="Todavía no tienes asignaturas" description="Añade tu primera asignatura para empezar a organizar tu estudio." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((asig) => (
            <article key={asig.id} className="flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: asig.color }} aria-hidden="true" />
                    <h2 className="text-lg font-semibold text-foreground truncate">{asig.name}</h2>
                  </div>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{asig.details || "Sin descripción"}</p>
                </div>
                <Badge tone="blue">{asig.progress}%</Badge>
              </div>
              <div className="mt-4">
                <ProgressBar value={asig.progress} color={asig.color} label="Progreso" />
              </div>
              <div className="mt-5 flex justify-end border-t border-border pt-4">
                <form action={deleteSubject.bind(null, asig.id)}>
                  <button type="submit" className="text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                    Eliminar
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
