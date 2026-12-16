"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";

export type TaskState = { error?: string; success?: string };
function str(fd: FormData, k: string) { const v = fd.get(k); return typeof v === "string" ? v.trim() : ""; }

export async function createTask(_prev: TaskState, fd: FormData): Promise<TaskState> {
  const user = await requireUser();
  const title = str(fd, "title");
  const description = str(fd, "description");
  const dueDate = str(fd, "dueDate");
  const priority = str(fd, "priority") as "Alta" | "Media" | "Baja";
  const type = str(fd, "type") as "Tarea" | "Examen" | "Proyecto";
  const subjectId = str(fd, "subjectId");
  if (!title) return { error: "El título es obligatorio." };

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").insert({
    user_id: user.id,
    title,
    description: description || null,
    due_date: dueDate || null,
    priority: ["Alta", "Media", "Baja"].includes(priority) ? priority : "Media",
    type: ["Tarea", "Examen", "Proyecto"].includes(type) ? type : "Tarea",
    subject_id: subjectId || null,
    completed: false,
  });
  if (error) return { error: "No se ha podido crear la tarea." };
  revalidatePath("/tareas");
  revalidatePath("/asignaturas");
  revalidatePath("/dashboard");
  revalidatePath("/progreso");
  return { success: "Tarea creada." };
}

export async function toggleTask(id: string, completed: boolean) {
  const user = await requireUser();
  const supabase = await createClient();
  await supabase.from("tasks").update({ completed }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/tareas");
  revalidatePath("/asignaturas");
  revalidatePath("/dashboard");
  revalidatePath("/progreso");
}

export async function deleteTask(id: string) {
  const user = await requireUser();
  const supabase = await createClient();
  await supabase.from("tasks").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/tareas");
  revalidatePath("/asignaturas");
  revalidatePath("/dashboard");
  revalidatePath("/progreso");
}
