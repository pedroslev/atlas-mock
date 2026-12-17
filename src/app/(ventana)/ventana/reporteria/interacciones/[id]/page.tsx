import { InteraccionPagina } from "@/components/reporteria/interaccion-vista";

// El monitoreo o el detalle abiertos en otra pestaña, a pantalla completa.
export default async function InteraccionVentanaPage({ params }: { params: Promise<{ id: string }> }) {
  return <InteraccionPagina id={(await params).id} />;
}
