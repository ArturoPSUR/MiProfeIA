import type { Metadata } from "next";
import { PageHeading } from "@/components/ui";
import { getPlannerEvents } from "@/lib/db";
import { PlannerClient } from "./planner-client";

export const metadata: Metadata = {
  title: "Planificador",
  description: "Planifica tus sesiones de estudio.",
};

export default async function PlanificadorPage() {
  const events = await getPlannerEvents();
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Planificador"
        title="Planificador de estudio"
        description="Crea sesiones de estudio y mantenlas guardadas en tu cuenta."
      />
      <PlannerClient events={events} />
    </div>
  );
}
