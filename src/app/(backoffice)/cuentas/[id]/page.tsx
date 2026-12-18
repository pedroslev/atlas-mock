import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmarCuenta } from "@/components/cuentas/confirmar-cuenta";
import { T } from "@/lib/i18n";
import { cuentas } from "@/lib/mock-data";
import { CuentaForm } from "@/components/cuentas/cuenta-form";
import { TIPOS_CUENTA } from "@/components/cuentas/tipos";

export function generateStaticParams() {
  return cuentas.map((c) => ({ id: c.id }));
}

// Detalle de cuenta: el tipo es fijo y se muestra como subtítulo.
export default async function EditarCuentaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cuenta = cuentas.find((c) => c.id === id);
  if (!cuenta) notFound();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={cuenta.nombre}
        description={<T k={TIPOS_CUENTA.find((x) => x.value === cuenta.tipo)?.tKey ?? "cuentas.detalle.subtitulo"} />}
        backHref="/cuentas"
        actions={
          <>
            <Button atajo="cancelar" variant="outline" asChild>
              <Link href="/cuentas">
                <T k="common.acciones.cancelar" />
              </Link>
            </Button>
            <ConfirmarCuenta href="/cuentas" />
          </>
        }
      />

      <CuentaForm cuenta={cuenta} />
    </div>
  );
}
