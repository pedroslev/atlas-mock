import { TableroVista } from "@/components/reporteria/tablero-vista";

export default async function TableroPage({ params }: { params: Promise<{ id: string }> }) {
  return <TableroVista id={(await params).id} />;
}
