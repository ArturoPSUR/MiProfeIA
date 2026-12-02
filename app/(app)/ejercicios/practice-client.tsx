"use client";

import { useState, useTransition } from "react";
import type { Ejercicio } from "@/lib/types";
import { Badge } from "@/components/ui";
import { saveExerciseResult } from "./actions";

export function EjerciciosInteractivos({
  ejercicios,
}: {
  ejercicios: Ejercicio[];
}) {
  const [selecciones, setSelecciones] = useState<Record<string, number | null>>({});
  const [comprobados, setComprobados] = useState<Record<string, boolean>>({});
  const [filtro, setFiltro] = useState<string>("todas");
  const [isPending, startTransition] = useTransition();

  const asignaturasDemo = [
    { id: "matematicas", nombre: "Matemáticas" },
    { id: "lengua", nombre: "Lengua" },
    { id: "historia", nombre: "Historia" },
    { id: "ingles", nombre: "Inglés" },
    { id: "fisica", nombre: "Física" },
  ];

  const filtrados =
    filtro === "todas" ? ejercicios : ejercicios.filter((e) => e.asignaturaId === filtro);

  const aciertos = ejercicios.filter(
    (e) => comprobados[e.id] && selecciones[e.id] === e.respuestaCorrecta
  ).length;
  const respondidos = ejercicios.filter((e) => comprobados[e.id]).length;

  function seleccionar(ejercicioId: string, opcion: number) {
    if (comprobados[ejercicioId]) return;
    setSelecciones((prev) => ({ ...prev, [ejercicioId]: opcion }));
  }

  function comprobar(ejercicioId: string) {
    const seleccion = selecciones[ejercicioId];
    if (seleccion == null || comprobados[ejercicioId]) return;
    const ej = ejercicios.find((e) => e.id === ejercicioId);
    if (!ej) return;
    setComprobados((prev) => ({ ...prev, [ejercicioId]: true }));
    startTransition(async () => {
      await saveExerciseResult(ejercicioId, String(seleccion), seleccion === ej.respuestaCorrecta);
    });
  }

  function reiniciar(ejercicioId: string) {
    setSelecciones((prev) => ({ ...prev, [ejercicioId]: null }));
    setComprobados((prev) => ({ ...prev, [ejercicioId]: false }));
  }

  const dificultadTone = (d: string) => {
    if (d === "Fácil") return "green" as const;
    if (d === "Media") return "amber" as const;
    return "red" as const;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por asignatura">
          <button
            type="button"
            onClick={() => setFiltro("todas")}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
              filtro === "todas" ? "bg-primary text-white dark:text-slate-950" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
            aria-pressed={filtro === "todas"}
          >
            Todas
          </button>
          {asignaturasDemo
            .filter((a) => ejercicios.some((e) => e.asignaturaId === a.id))
            .map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setFiltro(a.id)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  filtro === a.id ? "bg-primary text-white dark:text-slate-950" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
                aria-pressed={filtro === a.id}
              >
                {a.nombre}
              </button>
            ))}
        </div>
        <div className="rounded-xl bg-surface-muted px-4 py-2 text-sm text-slate-700 dark:text-slate-200">
          <span className="font-semibold tabular-nums text-foreground">{aciertos}</span> de{" "}
          <span className="tabular-nums">{respondidos}</span> correctas
          {isPending ? <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">Guardando…</span> : null}
        </div>
      </div>

      <div className="space-y-5">
        {filtrados.map((ej, index) => {
          const asig = asignaturasDemo.find((a) => a.id === ej.asignaturaId);
          const seleccion = selecciones[ej.id];
          const comprobado = comprobados[ej.id];
          const esCorrecto = seleccion === ej.respuestaCorrecta;

          return (
            <article key={ej.id} className="rounded-2xl border border-border p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Ejercicio {index + 1} · {asig?.nombre ?? "General"}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-foreground">{ej.enunciado}</h3>
                </div>
                <Badge tone={dificultadTone(ej.dificultad)}>{ej.dificultad}</Badge>
              </div>

              <fieldset className="mt-4">
                <legend className="sr-only">Opciones de respuesta para: {ej.enunciado}</legend>
                <div className="space-y-2">
                  {ej.opciones.map((opcion, i) => {
                    const selected = seleccion === i;
                    const correct = ej.respuestaCorrecta === i;
                    let optionClass = "border-border bg-surface hover:bg-surface-muted";
                    if (comprobado && correct) optionClass = "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40";
                    else if (comprobado && selected && !correct) optionClass = "border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-950/40";
                    else if (selected) optionClass = "border-primary bg-blue-50 dark:bg-blue-950/40";

                    return (
                      <label
                        key={i}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${optionClass} ${comprobado ? "cursor-default" : ""}`}
                      >
                        <input
                          type="radio"
                          name={`ejercicio-${ej.id}`}
                          value={i}
                          checked={selected}
                          onChange={() => seleccionar(ej.id, i)}
                          disabled={comprobado}
                          className="mt-0.5 size-4 shrink-0 accent-primary"
                        />
                        <span className="text-slate-800 dark:text-slate-100">{opcion}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {!comprobado ? (
                  <button
                    type="button"
                    onClick={() => comprobar(ej.id)}
                    disabled={seleccion == null}
                    className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white dark:text-slate-950 transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    Comprobar respuesta
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => reiniciar(ej.id)}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-600 bg-surface px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    Intentar de nuevo
                  </button>
                )}
                {seleccion == null && !comprobado && (
                  <span className="text-sm text-slate-500 dark:text-slate-400">Selecciona una opción para comprobar.</span>
                )}
              </div>

              {comprobado && (
                <div
                  className={`mt-4 rounded-xl px-4 py-3 text-sm ${
                    esCorrecto ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100" : "bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100"
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  <p className="font-semibold">
                    {esCorrecto ? "¡Correcto!" : "Respuesta incorrecta."}
                  </p>
                  <p className="mt-1 leading-6">{ej.explicacion}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
