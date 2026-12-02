export function formatFecha(fechaIso: string) {
  const d = new Date(fechaIso.includes("T") ? fechaIso : fechaIso + "T00:00:00");
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function formatFechaCorta(fechaIso: string) {
  const d = new Date(fechaIso.includes("T") ? fechaIso : fechaIso + "T00:00:00");
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
  }).format(d);
}
