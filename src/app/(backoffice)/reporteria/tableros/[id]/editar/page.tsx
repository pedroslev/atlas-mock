import { TableroEditor } from "@/components/reporteria/tablero-editor";

export default async function EditarTableroPage({ params }: { params: Promise<{ id: string }> }) {
  return <TableroEditor id={(await params).id} />;
}
