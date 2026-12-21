import { InteraccionPagina } from "@/components/reporteria/interaccion-vista";

// La misma interacción que se abre en ventana desde los tableros, con dirección propia para
// abrirla en otra pestaña o pasarle el link a alguien.
export default async function InteraccionPage({ params }: { params: Promise<{ id: string }> }) {
  return <InteraccionPagina id={(await params).id} />;
}
