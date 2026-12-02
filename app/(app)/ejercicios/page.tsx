import type { Metadata } from "next";
import { PageHeading, SectionCard } from "@/components/ui";
import { ejercicios } from "@/lib/demo";
import { EjerciciosInteractivos } from "./practice-client";

export const metadata: Metadata = {
  title: "Ejercicios",
  description: "Practica con ejercicios de demostración y recibe feedback inmediato.",
};

export default function EjerciciosPage() {
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Ejercicios"
        title="Practica lo aprendido"
        description="Ejercicios de demostración para reforzar conceptos clave. Responde, comprueba tu resultado y guardamos tu intento en tu cuenta."
      />

      <SectionCard
        title="Ejercicios interactivos"
        description="Selecciona una respuesta y pulsa «Comprobar respuesta» para ver el feedback."
      >
        <EjerciciosInteractivos ejercicios={ejercicios} />
      </SectionCard>
    </div>
  );
}
