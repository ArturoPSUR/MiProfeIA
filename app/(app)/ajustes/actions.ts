"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";
import { normalizeDisplayName } from "@/lib/profile";

export type ProfileState = { error?: string; success?: string };

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser();
  const displayName = normalizeDisplayName(String(formData.get("displayName") ?? ""));
  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, display_name: displayName }, { onConflict: "id" });

  if (error) return { error: "No se ha podido guardar el perfil. Inténtalo de nuevo." };

  // also store in user metadata for convenience
  await supabase.auth.updateUser({ data: { display_name: displayName } });

  revalidatePath("/", "layout");
  return { success: "Perfil actualizado correctamente." };
}
