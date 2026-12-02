export const DEFAULT_DISPLAY_NAME = "Usuario";

export function normalizeDisplayName(value: string | null | undefined): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : DEFAULT_DISPLAY_NAME;
}

export function getInitials(displayName: string): string {
  const normalized = normalizeDisplayName(displayName);
  if (normalized === DEFAULT_DISPLAY_NAME) return "U";
  const parts = normalized.split(/\s+/).filter(Boolean);
  const initials = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "");
  return initials.join("") || "U";
}
