"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";

export async function saveExerciseResult(exerciseId: string, answer: string, result: boolean) {
  const user = await requireUser();
  const supabase = await createClient();
  await supabase.from("exercise_results").insert({
    user_id: user.id,
    exercise_id: exerciseId,
    answer,
    result,
  });
  revalidatePath("/progreso");
  revalidatePath("/dashboard");
}
