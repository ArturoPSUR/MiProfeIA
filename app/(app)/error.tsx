"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-6">
      <h2 className="text-lg font-semibold text-red-950 dark:text-red-100">Algo no ha ido bien</h2>
      <p className="mt-2 text-sm text-red-800 dark:text-red-200">
        Ha ocurrido un error al cargar esta sección. Puedes intentarlo de nuevo.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 inline-flex items-center justify-center rounded-xl bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Reintentar
      </button>
    </div>
  );
}
