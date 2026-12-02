export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse" aria-live="polite" aria-busy="true">
      <div className="space-y-3">
        <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-8 w-72 max-w-full rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-[32rem] max-w-full rounded bg-slate-200 dark:bg-slate-700" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl border border-border bg-surface" />
        ))}
      </div>
      <div className="h-72 rounded-2xl border border-border bg-surface" />
    </div>
  );
}
