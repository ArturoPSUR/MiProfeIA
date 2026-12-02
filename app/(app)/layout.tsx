import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getCurrentProfile } from "@/lib/supabase/auth";

function AppLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-live="polite" aria-busy="true">
      <div className="space-y-3">
        <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-8 w-72 max-w-full rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-[32rem] max-w-full rounded bg-slate-200 dark:bg-slate-700" />
      </div>
      <div className="h-72 rounded-2xl border border-border bg-surface" />
    </div>
  );
}

async function AuthenticatedApp({ children }: { children: React.ReactNode }) {
  await connection();
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth");
  return <AppShell profile={profile}>{children}</AppShell>;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background p-6"><AppLoading /></div>}>
      <AuthenticatedApp>{children}</AuthenticatedApp>
    </Suspense>
  );
}
