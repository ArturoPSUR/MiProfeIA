import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";
import {
  buildSubjectProgressSummaries,
  type SubjectProgressSummary,
} from "@/lib/subject-progress";

export type { SubjectProgressSummary } from "@/lib/subject-progress";

export type SubjectRow = {
  id: string;
  user_id: string;
  name: string;
  color: string;
  progress: number;
  details: string | null;
  created_at: string;
};

export type TaskRow = {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: "Alta" | "Media" | "Baja";
  type: "Tarea" | "Examen" | "Proyecto";
  completed: boolean;
  created_at: string;
};

export type PlannerEventRow = {
  id: string;
  user_id: string;
  title: string;
  subject: string | null;
  subject_id: string | null;
  topic: string;
  scheduled_date: string; // YYYY-MM-DD
  starts_at: string;
  duration_minutes: number;
  completed: boolean;
  created_at: string;
};

export type StudySessionRow = {
  id: string;
  user_id: string;
  subject: string | null;
  subject_id: string | null;
  minutes_studied: number;
  studied_at: string;
  created_at: string;
};

export type ExerciseResultRow = {
  id: string;
  user_id: string;
  exercise_id: string;
  answer: string | null;
  result: boolean;
  completed_at: string;
};

export const getSubjects = cache(async (): Promise<SubjectRow[]> => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subjects")
    .select("id, user_id, name, color, progress, details, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as SubjectRow[];
});

export const getTasks = cache(async (): Promise<TaskRow[]> => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("id, user_id, subject_id, title, description, due_date, priority, type, completed, created_at")
    .eq("user_id", user.id)
    .order("due_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as TaskRow[];
});

export const getPlannerEvents = cache(async (): Promise<PlannerEventRow[]> => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("planner_events")
<<<<<<< HEAD
    .select("id, user_id, title, subject, subject_id, topic, scheduled_date, starts_at, duration_minutes, completed, created_at")
=======
    .select("id, user_id, title, subject, subject_id, starts_at, duration_minutes, completed, created_at")
>>>>>>> feat/mejora-asignaturas-progreso
    .eq("user_id", user.id)
    .order("scheduled_date", { ascending: true })
    .order("starts_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as PlannerEventRow[];
});

export const getStudySessions = cache(async (): Promise<StudySessionRow[]> => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("study_sessions")
    .select("id, user_id, subject, subject_id, minutes_studied, studied_at, created_at")
    .eq("user_id", user.id)
    .order("studied_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as StudySessionRow[];
});

export const getExerciseResults = cache(async (): Promise<ExerciseResultRow[]> => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("exercise_results")
    .select("id, user_id, exercise_id, answer, result, completed_at")
    .eq("user_id", user.id)
    .order("completed_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ExerciseResultRow[];
});

/**
 * Resumen real por subject_id, derivado de tareas y sesiones del usuario.
 * Las tres lecturas ya filtran por `user_id` y usan el cliente del usuario,
 * por lo que respetan RLS owner-only sin service role.
 */
export const getSubjectProgressSummaries = cache(
  async (): Promise<Record<string, SubjectProgressSummary>> => {
    const [subjects, tasks, events] = await Promise.all([
      getSubjects(),
      getTasks(),
      getPlannerEvents(),
    ]);
    return buildSubjectProgressSummaries(subjects, tasks, events);
  }
);
