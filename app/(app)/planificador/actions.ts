"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";

export type PlannerState = { error?: string; success?: string };

function str(fd: FormData, k: string) {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
}

function isValidDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime());
}

export async function createPlannerEvent(_prev: PlannerState, fd: FormData): Promise<PlannerState> {
  const user = await requireUser();

  // Contrato nuevo: topic + scheduledDate. Fallbacks de compatibilidad con el formulario legacy.
  const topic = str(fd, "topic") || str(fd, "title");
  const subjectId = str(fd, "subjectId");
  const subject = str(fd, "subject");
  const scheduledDateRaw = str(fd, "scheduledDate");
  const startsAtRaw = str(fd, "startsAt");
  const scheduledDate = scheduledDateRaw || (startsAtRaw ? startsAtRaw.slice(0, 10) : "");
  const duration = Number(str(fd, "durationMinutes") || 60);

  if (!topic) return { error: "El tema u objetivo es obligatorio." };
  if (!scheduledDate || !isValidDate(scheduledDate)) return { error: "La fecha es obligatoria." };
  if (!Number.isFinite(duration) || duration <= 0) return { error: "La duración debe ser mayor que 0." };

  const startsAt = new Date(`${scheduledDate}T00:00:00.000Z`).toISOString();

  const supabase = await createClient();
  const { error } = await supabase.from("planner_events").insert({
    user_id: user.id,
    title: topic, // compatibilidad con esquema existente
    topic,
    subject: subject || null,
    subject_id: subjectId || null,
    scheduled_date: scheduledDate,
    starts_at: startsAt, // compatibilidad con esquema existente
    duration_minutes: Math.round(duration),
    completed: false,
  });

  if (error) return { error: "No se ha podido crear la sesión." };
  revalidatePath("/planificador");
  revalidatePath("/asignaturas");
  revalidatePath("/dashboard");
  return { success: "Sesión planificada." };
}

export async function togglePlannerEventCompleted(id: string, completed: boolean) {
  const user = await requireUser();
  const supabase = await createClient();
  await supabase
    .from("planner_events")
    .update({ completed })
    .eq("id", id)
    .eq("user_id", user.id);
  revalidatePath("/planificador");
  revalidatePath("/dashboard");
}

export async function deletePlannerEvent(id: string) {
  const user = await requireUser();
  const supabase = await createClient();
  await supabase.from("planner_events").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/planificador");
  revalidatePath("/asignaturas");
  revalidatePath("/dashboard");
}
