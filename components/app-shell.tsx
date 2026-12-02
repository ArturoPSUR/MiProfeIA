"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  IconBook,
  IconCalendar,
  IconChart,
  IconCheck,
  IconDashboard,
  IconMenu,
  IconPuzzle,
  IconSparkles,
  IconX,
} from "./icons";
import { ThemeToggle } from "./theme-toggle";
import { getInitials } from "@/lib/profile";
import { signOut } from "@/app/auth/actions";

export type AppProfile = { id: string; display_name: string };

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: IconDashboard },
  { href: "/asignaturas", label: "Asignaturas", icon: IconBook },
  { href: "/planificador", label: "Planificador", icon: IconCalendar },
  { href: "/tareas", label: "Tareas", icon: IconCheck },
  { href: "/ejercicios", label: "Ejercicios", icon: IconPuzzle },
  { href: "/progreso", label: "Progreso", icon: IconChart },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Aplicación" className="flex flex-1 flex-col gap-1">
      {navItems.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
              active
                ? "bg-primary text-white dark:text-slate-950"
                : "text-slate-700 hover:bg-surface-muted hover:text-foreground dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <Icon className="size-5 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children, profile }: { children: React.ReactNode; profile: AppProfile }) {
  const [open, setOpen] = useState(false);
  const initials = getInitials(profile.display_name);

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg focus:ring-2 focus:ring-primary"
      >
        Saltar al contenido
      </a>

      <div className="mx-auto flex min-h-screen max-w-[1400px]">
        <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-4 lg:flex lg:flex-col">
          <Link href="/" className="mb-8 flex items-center gap-2 px-2 font-semibold text-foreground">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
              <IconSparkles className="size-5" />
            </span>
            <span className="text-lg tracking-tight">MiProfeIA</span>
          </Link>
          <NavLinks />
          <div className="mt-6 rounded-2xl bg-surface-muted p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Cuenta</p>
            <p className="mt-1 text-sm font-semibold text-foreground break-words">{profile.display_name}</p>
            <div className="mt-3 flex flex-col gap-2">
              <Link href="/ajustes" className="text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Ajustes de perfil</Link>
              <form action={signOut}>
                <button type="submit" className="text-xs font-medium text-slate-600 hover:text-foreground dark:text-slate-300 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Cerrar sesión</button>
              </form>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border/70 bg-background/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-slate-700 dark:text-slate-200 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-slate-200 lg:hidden"
                aria-label="Abrir menú de navegación"
                aria-expanded={open}
                aria-controls="mobile-nav"
                onClick={() => setOpen(true)}
              >
                <IconMenu className="size-5" />
              </button>
              <div className="lg:hidden">
                <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
                    <IconSparkles className="size-4" />
                  </span>
                  <span>MiProfeIA</span>
                </Link>
              </div>
              <div className="hidden sm:block">
                <p className="text-sm text-slate-500 dark:text-slate-400">Bienvenida de nuevo</p>
                <p className="text-sm font-semibold text-foreground break-words">{profile.display_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <form action={signOut} className="hidden sm:block">
                <button type="submit" className="rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-slate-700 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-slate-200">
                  Cerrar sesión
                </button>
              </form>
              <div className="flex size-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white dark:bg-slate-100 dark:text-slate-900" aria-hidden="true">
                {initials}
              </div>
              <span className="sr-only">Perfil de {profile.display_name}</span>
            </div>
          </header>

          <main id="contenido" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú de navegación">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
          />
          <div id="mobile-nav" className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface p-4 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2 font-semibold text-foreground" onClick={() => setOpen(false)}>
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
                  <IconSparkles className="size-5" />
                </span>
                <span className="text-lg tracking-tight">MiProfeIA</span>
              </Link>
              <button
                type="button"
                className="inline-flex size-10 items-center justify-center rounded-xl border border-border text-slate-700 dark:text-slate-200 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Cerrar menú"
                onClick={() => setOpen(false)}
              >
                <IconX className="size-5" />
              </button>
            </div>
            <NavLinks onNavigate={() => setOpen(false)} />
            <div className="mt-6 rounded-2xl bg-surface-muted p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Cuenta</p>
              <p className="mt-1 text-sm font-semibold text-foreground break-words">{profile.display_name}</p>
              <div className="mt-3 flex flex-col gap-2">
                <Link href="/ajustes" onClick={() => setOpen(false)} className="text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Ajustes de perfil</Link>
                <form action={signOut}>
                  <button type="submit" className="text-xs font-medium text-slate-600 hover:text-foreground dark:text-slate-300 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">Cerrar sesión</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
