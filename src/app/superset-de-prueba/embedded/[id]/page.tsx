import { SupersetDePrueba } from "@/components/reporteria/superset-de-prueba";

// MOCK: hace de servidor de Superset para la librería @superset-ui/embedded-sdk (ATLAS-1585).
// REAL: no existe; la librería apunta al Superset de Atlas.
export default async function SupersetDePruebaPage({ params }: { params: Promise<{ id: string }> }) {
  return <SupersetDePrueba id={(await params).id} />;
}
