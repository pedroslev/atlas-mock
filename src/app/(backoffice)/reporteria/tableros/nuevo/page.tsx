import { TableroEditor } from "@/components/reporteria/tablero-editor";

export default async function NuevoTableroPage({ searchParams }: { searchParams: Promise<{ base?: string }> }) {
  return <TableroEditor baseId={(await searchParams).base} />;
}
