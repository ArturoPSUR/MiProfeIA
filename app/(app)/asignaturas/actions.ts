"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";

export type SubjectState = { error?: string; success?: string };

function str(fd: FormData, k: string) {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
}

export async function createSubject(_prev: SubjectState, fd: FormData): Promise<SubjectState> {
  const user = await requireUser();
  const name = str(fd, "name");
  const color = str(fd, "color") || "#2563eb";
  const details = str(fd, "details");
  if (!name) return { error: "El nombre de la asignatura es obligatorio." };

  const supabase = await createClient();
  const { error } = await supabase.from("subjects").insert({
    user_id: user.id,
    name,
    color,
    details: details || null,
    progress: 0,
  });
  if (error) return { error: "No se ha podido crear la asignatura." };
  revalidatePath("/asignaturas");
  revalidatePath("/dashboard");
  revalidatePath("/progreso");
  revalidatePath("/tareas");
  revalidatePath("/planificador");
  return { success: "Asignatura creada." };
}

export async function updateSubjectQuick(
  subjectId: string,
  _prev: SubjectState,
  fd: FormData
): Promise<SubjectState> {
  const user = await requireUser();
  if (typeof subjectId !== "string" || !subjectId.trim()) {
    return { error: "No se ha podido actualizar la asignatura." };
  }

  const details = str(fd, "details");
  if (details.length > 160) {
    return { error: "La descripción es demasiado larga." };
  }

  const progressRaw = fd.get("progress");
  const progressText = typeof progressRaw === "string" ? progressRaw.trim() : "";
  if (!/^\d+$/.test(progressText)) {
    return { error: "El progreso debe ser un número entero entre 0 y 100." };
  }
  const progress = Number(progressText);
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
    return { error: "El progreso debe ser un número entero entre 0 y 100." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subjects")
    .update({ details: details || null, progress })
    .eq("id", subjectId.trim())
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data?.id) {
    return { error: "No se ha podido actualizar la asignatura." };
  }

  revalidatePath("/asignaturas");
  revalidatePath("/dashboard");
  revalidatePath("/progreso");
  return { success: "Asignatura actualizada." };
}

export async function deleteSubject(id: string) {
  const user = await requireUser();
  const supabase = await createClient();
  await supabase.from("subjects").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/asignaturas");
  revalidatePath("/dashboard");
  revalidatePath("/progreso");
  revalidatePath("/tareas");
  revalidatePath("/planificador");
}
