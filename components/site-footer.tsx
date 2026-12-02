import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-lg font-semibold text-foreground">MiProfeIA</p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
            Plataforma educativa para organizar el estudio, practicar y seguir el progreso académico.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Plataforma</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li><Link href="/dashboard" className="hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Dashboard</Link></li>
            <li><Link href="/asignaturas" className="hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Asignaturas</Link></li>
            <li><Link href="/planificador" className="hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Planificador</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Proyecto</p>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Demo académica desarrollada con Next.js, React, TypeScript y Tailwind CSS.
          </p>
        </div>
      </div>
      <div className="border-t border-border px-4 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
        © 2026 MiProfeIA. Aprende a tu ritmo, consigue tus metas.
      </div>
    </footer>
  );
}
