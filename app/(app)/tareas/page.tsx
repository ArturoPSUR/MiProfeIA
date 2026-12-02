import type { Metadata } from "next";
import { PageHeading } from "@/components/ui";
import { getSubjects, getTasks } from "@/lib/db";
import { TasksClient } from "./tasks-client";

export const metadata: Metadata = {
  title: "Tareas y exámenes",
  description: "Gestiona tus tareas, exámenes y proyectos.",
};

export default async function TareasPage() {
  const [tasks, subjects] = await Promise.all([getTasks(), getSubjects()]);
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Tareas"
        title="Tareas y exámenes"
        description="Guarda tus entregas y exámenes en tu cuenta. Los cambios se mantienen al volver a entrar."
      />
      <TasksClient tasks={tasks} subjects={subjects} />
    </div>
  );
}
