// MOCK: crea el workflow en el catálogo de localStorage y abre su primer borrador.
// REAL: POST a la API de workflows de olimpo-api (nombre único por tenant).

import { NuevoWorkflowForm } from "./nuevo-flujo-form";
import type { CanalWorkflow } from "@/lib/mock-workflows";

// `?canal=` llega desde el atajo «Crear workflow» de la cuenta: el canal ya
// viene elegido (el de la cuenta).
export default async function NuevoWorkflowPage({
  searchParams,
}: {
  searchParams: Promise<{ canal?: string }>;
}) {
  const { canal } = await searchParams;
  return <NuevoWorkflowForm canalInicial={canal as CanalWorkflow | undefined} />;
}
