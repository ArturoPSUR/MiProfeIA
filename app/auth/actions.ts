"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizeDisplayName } from "@/lib/profile";

export type AuthState = {
  error?: string;
  success?: string;
};

function formatAuthError(prefix: string, error: { code?: string; message?: string; status?: number; name?: string }) {
  const code = error.code ?? "unknown_code";
  const status = typeof error.status === "number" ? error.status : "no_status";
  const message = error.message ?? "Sin mensaje";
  console.error(`[auth] ${prefix}`, { code, message, status, name: error.name ?? "AuthError" });
  return `${prefix} [code=${code} status=${status}] ${message}`;
}

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  try {
    const email = getString(formData, "email");
    const password = getString(formData, "password");
    const next = getString(formData, "next") || "/dashboard";

    if (!email || !password) return { error: "Introduce tu correo y contraseña." };

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: formatAuthError("No se ha podido iniciar sesión.", error) };
    }

    revalidatePath("/", "layout");
    redirect(next.startsWith("/") ? next : "/dashboard");
  } catch (e) {
    const err = e as { code?: string; message?: string; status?: number; name?: string; digest?: string };
    // Next.js redirect throws; rethrow it
    if (typeof err?.digest === "string" && err.digest.startsWith("NEXT_REDIRECT")) throw e;
    return { error: formatAuthError("No se ha podido iniciar sesión.", err) };
  }
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  try {
    const email = getString(formData, "email");
    const password = getString(formData, "password");
    const displayName = normalizeDisplayName(getString(formData, "displayName"));
    const next = getString(formData, "next") || "/dashboard";

    if (!email || !password) return { error: "Introduce un correo y una contraseña." };
    if (password.length < 6) return { error: "La contraseña debe tener al menos 6 caracteres." };

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
      },
    });

  if (error) {
    return { error: formatAuthError("No se ha podido crear la cuenta.", error) };
  }

  console.info("[auth] signUp success", {
    hasSession: Boolean(data.session),
    hasUser: Boolean(data.user),
    identities: data.user?.identities?.length ?? 0,
  });

  // Supabase can return an obfuscated user with empty identities when email already exists.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    console.warn("[auth] signUp returned empty identities; email may already be registered");
    return { error: "No se ha podido crear la cuenta. [code=email_already_registered status=409] Ya existe una cuenta con este correo o el registro está protegido." };
  }

  // If email confirmation is disabled, session may exist.
  if (data.session) {
    revalidatePath("/", "layout");
    redirect(next.startsWith("/") ? next : "/dashboard");
  }

  return {
    success:
      "Cuenta creada. Revisa tu correo para confirmar la cuenta si la confirmación está activada, o inicia sesión.",
  };
  } catch (e) {
    const err = e as { code?: string; message?: string; status?: number; name?: string; digest?: string };
    if (typeof err?.digest === "string" && err.digest.startsWith("NEXT_REDIRECT")) throw e;
    return { error: formatAuthError("No se ha podido crear la cuenta.", err) };
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/auth");
}
