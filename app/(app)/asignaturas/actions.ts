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
