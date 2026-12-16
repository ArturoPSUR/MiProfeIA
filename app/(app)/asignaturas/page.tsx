import type { Metadata } from "next";
import { PageHeading } from "@/components/ui";
import { getSubjectProgressSummaries, getSubjects } from "@/lib/db";
import { SubjectsClient } from "./subjects-client";

export const metadata: Metadata = {
  title: "Asignaturas",
  description: "Gestiona tus asignaturas y su progreso.",
};

export default async function AsignaturasPage() {
  const [subjects, summaries] = await Promise.all([
    getSubjects(),
    getSubjectProgressSummaries(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Asignaturas"
        title="Tus asignaturas"
        description="Crea y gestiona las asignaturas de tu cuenta. Solo tú puedes ver y modificar estos datos."
      />
      <SubjectsClient subjects={subjects} summaries={summaries} />
    </div>
  );
}
