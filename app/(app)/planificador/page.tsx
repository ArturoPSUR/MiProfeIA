import type { Metadata } from "next";
import { PageHeading } from "@/components/ui";
import { getPlannerEvents, getSubjects } from "@/lib/db";
import { PlannerClient } from "./planner-client";

export const metadata: Metadata = {
  title: "Planificador",
  description: "Planifica tus sesiones de estudio por asignatura.",
};

export default async function PlanificadorPage() {
  const [events, subjects] = await Promise.all([getPlannerEvents(), getSubjects()]);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Planificador"
        title="Planificador de estudio"
        description="Planifica sesiones por asignatura, define el tema, la fecha y márcalas como completadas."
      />
      <PlannerClient events={events} subjects={subjects} />
    </div>
  );
}
