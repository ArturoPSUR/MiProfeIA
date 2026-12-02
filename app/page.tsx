import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  IconArrowRight,
  IconBook,
  IconCalendar,
  IconChart,
  IconCheck,
  IconPuzzle,
  IconSparkles,
  IconTarget,
} from "@/components/icons";
import { asignaturasDemo } from "@/lib/demo-landing";

const features = [
  {
    title: "Dashboard personalizado",
    description:
      "Visualiza tu semana, tus próximas entregas y el estado de tus asignaturas en un solo lugar.",
    icon: IconChart,
  },
  {
    title: "Gestión de asignaturas",
    description:
      "Organiza materias, temas, profesores y objetivos para ESO, Bachillerato o FP.",
    icon: IconBook,
  },
  {
    title: "Planificador semanal",
    description:
      "Crea bloques de estudio realistas y distribuye tu tiempo según prioridad y exámenes.",
    icon: IconCalendar,
  },
  {
    title: "Tareas y exámenes",
    description:
      "Controla entregas, fechas límite y prioridades para no dejar nada para el último día.",
    icon: IconCheck,
  },
  {
    title: "Ejercicios de práctica",
    description:
      "Refuerza lo aprendido con ejercicios de demostración y feedback inmediato.",
    icon: IconPuzzle,
  },
  {
    title: "Seguimiento de progreso",
    description:
      "Mide tu evolución por asignatura, horas estudiadas y objetivos conseguidos.",
    icon: IconTarget,
  },
];

const steps = [
  {
    title: "Organiza tus asignaturas",
    description: "Añade tus materias, temas y fechas clave para tener un mapa claro del curso.",
  },
  {
    title: "Planifica tu semana",
    description: "Reparte sesiones de estudio equilibradas según tu carga académica.",
  },
  {
    title: "Practica y mejora",
    description: "Completa tareas, realiza ejercicios y revisa tu progreso con claridad.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden border-b border-border/70 bg-[linear-gradient(180deg,var(--color-surface)_0%,var(--color-background)_100%)]">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                <IconSparkles className="size-4" />
                Plataforma educativa para estudiantes
              </p>
              <h1 className="mt-5 max-w-xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance">
                Aprende a tu ritmo, consigue tus metas.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg">
                MiProfeIA ayuda a estudiantes de ESO, Bachillerato y FP a organizar su estudio,
                planificar su semana, practicar ejercicios y seguir su progreso académico.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/auth?next=/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white dark:text-slate-950 transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Crear cuenta
                  <IconArrowRight className="size-4" />
                </Link>
                <a
                  href="#funcionalidades"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-600 bg-surface px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Ver funcionalidades
                </a>
              </div>
              <dl className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Asignaturas</dt>
                  <dd className="mt-1 text-xl font-bold tabular-nums text-foreground">6</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Objetivo semanal</dt>
                  <dd className="mt-1 text-xl font-bold tabular-nums text-foreground">20&nbsp;h</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Enfoque</dt>
                  <dd className="mt-1 text-xl font-bold tabular-nums text-foreground">A tu ritmo</dd>
                </div>
              </dl>
            </div>

            <div className="relative">
              <div className="rounded-3xl border border-border bg-surface p-5 shadow-xl shadow-slate-200/50 dark:shadow-black/20 sm:p-6">
                <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Resumen de hoy</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Ejemplo de seguimiento personalizado</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    En progreso
                  </span>
                </div>
                <div className="mt-5 space-y-4">
                  {asignaturasDemo.map((a) => (
                    <div key={a.id}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-slate-800 dark:text-slate-100">{a.nombre}</span>
                        <span className="tabular-nums text-slate-500 dark:text-slate-400">{a.progreso}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-label={`Progreso en ${a.nombre}`} aria-valuenow={a.progreso} aria-valuemin={0} aria-valuemax={100}>
                        <div className="h-full rounded-full" style={{ width: `${a.progreso}%`, backgroundColor: a.color }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-surface-muted p-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Próxima tarea</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">Relación de integrales</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Matemáticas II</p>
                  </div>
                  <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 p-4">
                    <p className="text-xs text-blue-700">Horas esta semana</p>
                    <p className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                      14 / 20&nbsp;h
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Objetivo semanal</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="funcionalidades" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">Funcionalidades</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl text-balance">
              Todo lo que necesitas para estudiar mejor
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
              MiProfeIA reúne planificación, práctica y seguimiento en una experiencia clara y enfocada en el estudiante.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{feature.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="como-funciona" className="border-y border-border/70 bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-primary">Cómo funciona</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl text-balance">
                Un método simple para mantener el rumbo
              </h2>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((step, index) => (
                <div key={step.title} className="rounded-2xl bg-surface-muted p-6">
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-white tabular-nums">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="publico" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid gap-8 rounded-3xl border border-border bg-surface p-8 shadow-sm lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-sm font-semibold text-primary">Para quién es</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground text-balance">
                Pensada para ESO, Bachillerato y Formación Profesional
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
                Tanto si estás preparando exámenes, organizando trabajos de FP o mejorando tu rutina de estudio,
                MiProfeIA te da una estructura clara para avanzar con confianza.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["ESO", "Bachillerato", "Formación Profesional"].map((nivel) => (
                  <span key={nivel} className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                    {nivel}
                  </span>
                ))}
              </div>
            </div>
            <Link
              href="/auth?next=/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white dark:text-slate-950 transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Crear cuenta
              <IconArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
