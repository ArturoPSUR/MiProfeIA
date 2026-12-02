import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./server";
import { normalizeDisplayName, DEFAULT_DISPLAY_NAME } from "@/lib/profile";

export type Profile = {
  id: string;
  display_name: string;
};

export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return data.user;
});

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("id", user.id)
    .maybeSingle();

  return {
    id: user.id,
    display_name: normalizeDisplayName(
      data?.display_name ??
        (typeof user.user_metadata?.display_name === "string"
          ? user.user_metadata.display_name
          : DEFAULT_DISPLAY_NAME)
    ),
  };
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");
  return user;
}

export async function requireProfile() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth");
  return profile;
}
