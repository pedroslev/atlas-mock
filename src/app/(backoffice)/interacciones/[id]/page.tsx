import { InteraccionVista } from "@/components/reporteria/interaccion-vista";

export default async function InteraccionPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ accion?: string }> }) {
  return <InteraccionVista id={(await params).id} accion={(await searchParams).accion} />;
}
