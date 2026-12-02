import type { Metadata } from "next";
import { PageHeading, SectionCard } from "@/components/ui";
import { requireUser, getCurrentProfile } from "@/lib/supabase/auth";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = {
  title: "Ajustes",
  description: "Gestiona tu perfil y cuenta de MiProfeIA.",
};

export default async function AjustesPage() {
  const user = await requireUser();
  const profile = await getCurrentProfile();

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Ajustes"
        title="Tu perfil"
        description="Gestiona el nombre que se muestra en MiProfeIA. Tus datos son privados y solo tú puedes acceder a ellos."
      />
      <SectionCard title="Información de la cuenta" description="El nombre para mostrar se usa en el dashboard y el menú.">
        <ProfileForm displayName={profile?.display_name ?? "Usuario"} email={user.email ?? ""} />
      </SectionCard>
    </div>
  );
}
