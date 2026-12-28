import { ErroresPanel } from "./errores-panel";

// Errores de Zeus (ATLAS-1864). ?region=&tenant=&codigo= se leen en el server
// y bajan como filtros iniciales (así llega el link "Ver errores" del cliente).
export default async function ErroresPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string; tenant?: string; codigo?: string }>;
}) {
  const { region, tenant, codigo } = await searchParams;
  return <ErroresPanel region={region} tenant={tenant} codigo={codigo} />;
}
