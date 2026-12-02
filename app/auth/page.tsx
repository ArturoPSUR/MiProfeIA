import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { AuthForm } from "./auth-form";
import { IconSparkles } from "@/components/icons";

export const metadata: Metadata = {
  title: "Acceso",
  description: "Inicia sesión o crea tu cuenta en MiProfeIA.",
};

async function AuthContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  await connection();
  const { next } = await searchParams;
  const nextPath = next && next.startsWith("/") ? next : "/dashboard";
  return <AuthForm next={nextPath} />;
}

export default function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,var(--color-surface)_0%,var(--color-background)_100%)] px-4 py-8 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col items-center justify-center">
        <Link href="/" className="mb-8 flex items-center gap-2 font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white dark:text-slate-950">
            <IconSparkles className="size-5" />
          </span>
          <span className="text-xl tracking-tight">MiProfeIA</span>
        </Link>
        <Suspense fallback={<div className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 text-center text-sm text-slate-500 dark:text-slate-400">Cargando…</div>}>
          <AuthContent searchParams={searchParams} />
        </Suspense>
        <p className="mt-6 max-w-md text-center text-xs leading-5 text-slate-500 dark:text-slate-400">
          Al continuar, tus datos se guardarán de forma segura en tu cuenta. Cada usuario solo puede acceder a su propia información.
        </p>
      </div>
    </main>
  );
}
