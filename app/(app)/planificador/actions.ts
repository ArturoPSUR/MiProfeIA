"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";

export type PlannerState = { error?: string; success?: string };
function str(fd: FormData, k: string) { const v = fd.get(k); return typeof v === "string" ? v.trim() : ""; }

export async function createPlannerEvent(_prev: PlannerState, fd: FormData): Promise<PlannerState> {
  const user = await requireUser();
  const title = str(fd, "title");
  const subject = str(fd, "subject");
  const startsAt = str(fd, "startsAt");
  const duration = Number(str(fd, "durationMinutes") || 60);
  if (!title || !startsAt) return { error: "El título y la fecha/hora son obligatorios." };
  const supabase = await createClient();
  const { error } = await supabase.from("planner_events").insert({
    user_id: user.id,
    title,
    subject: subject || null,
    starts_at: new Date(startsAt).toISOString(),
    duration_minutes: Number.isFinite(duration) && duration > 0 ? duration : 60,
  });
  if (error) return { error: "No se ha podido crear el evento." };
  revalidatePath("/planificador");
  revalidatePath("/asignaturas");
  revalidatePath("/dashboard");
  return { success: "Sesión planificada." };
}

export async function deletePlannerEvent(id: string) {
  const user = await requireUser();
  const supabase = await createClient();
  await supabase.from("planner_events").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/planificador");
  revalidatePath("/asignaturas");
  revalidatePath("/dashboard");
}
