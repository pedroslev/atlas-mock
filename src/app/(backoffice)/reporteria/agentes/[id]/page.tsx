import { InteraccionPagina } from "@/components/reporteria/interaccion-vista";
import { sesionDeAgente } from "@/lib/ventana";

// Monitorear a un agente que no atiende nada: la misma pantalla de monitoreo, con su pantalla.
// Lo que le ingresa se abre acá mismo.
export default async function MonitoreoAgentePage({ params }: { params: Promise<{ id: string }> }) {
  return <InteraccionPagina id={sesionDeAgente((await params).id)} />;
}
