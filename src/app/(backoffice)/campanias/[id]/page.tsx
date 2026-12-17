import Link from "next/link";
import { notFound } from "next/navigation";
import { BotonConfirmar, CamposUnicos } from "@/components/layout/campos-unicos";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { T } from "@/lib/i18n";
import { campanias, getCampania, getProyecto } from "@/lib/mock-data";
import { CampaniaEditor } from "./campania-editor";

export function generateStaticParams() {
  return campanias.map((c) => ({ id: c.id }));
}

export default async function EditarCampaniaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  // ?tab= se lee en el server y baja como prop: así el editor se renderiza
  // completo desde el primer HTML, sin Suspense que lo haga aparecer de golpe.
  const { tab } = await searchParams;
  const campania = getCampania(id);
  if (!campania) notFound();

  const proyecto = getProyecto(campania.proyectoId);

  return (
    <CamposUnicos>
    <div className="flex flex-col gap-6">
      <PageHeader
        title={campania.nombre}
        description={
          <T
            k="campanias.detalle.descripcion"
            vars={{ proyecto: proyecto?.nombre ?? "—" }}
          />
        }
        backHref="/campanias"
        actions={
          <>
            <Button atajo="cancelar" variant="outline" asChild>
              <Link href="/campanias">
                <T k="common.acciones.cancelar" />
              </Link>
            </Button>
            <BotonConfirmar>
              <T k="common.acciones.confirmar" />
            </BotonConfirmar>
          </>
        }
      />

      <CampaniaEditor
        campania={campania}
        nombreProyecto={proyecto?.nombre}
        nombresExistentes={campanias.filter((c) => c.id !== id).map((c) => c.nombre)}
        tab={tab}
      />
    </div>
    </CamposUnicos>
  );
}
