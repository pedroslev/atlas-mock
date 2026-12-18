"use client";

// MOCK: catálogo de workflows en localStorage (mock-workflows.ts); las cuentas
// que usan cada uno salen de mock-data.
// REAL: API de workflows de olimpo-api (listado por tenant, con el estado de
// publicación y las cuentas asignadas), permiso Workflows.

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { RowActions } from "@/components/data-table/row-actions";
import { MitrolTable, type MRT_ColumnDef } from "@/components/data-table/mitrol-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { infoCanal } from "@/components/cuentas/tipos";
import { EliminarFlujo, LinkCuenta, NombreDialog } from "@/components/workflow/dialogos-catalogo";
import { useT } from "@/lib/i18n";
import { puedeModulo } from "@/lib/mock-claves-api";
import { type Cuenta } from "@/lib/mock-data";
import {
  borrarWorkflow,
  cuentasDe,
  duplicarWorkflow,
  nombreRepetido,
  nombreUsuario,
  nombreVersion,
  publicada,
  useWorkflows,
  type WorkflowCatalogo,
} from "@/lib/mock-workflows";

const fecha = (iso: string) => new Date(iso).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });

// Cuentas que usan un workflow: las dos primeras como chips y el resto en un
// popover, cada una con link a su cuenta.
function CuentasChips({ cuentas }: { cuentas: Cuenta[] }) {
  const t = useT();
  if (cuentas.length === 0) return <span className="text-muted-foreground">{t("workflows.sinCuentas")}</span>;
  return (
    <div className="flex flex-wrap items-center gap-1" data-testid="flujo-cuentas">
      {cuentas.slice(0, 2).map((c) => (
        <Badge key={c.id} variant="outline" asChild>
          <LinkCuenta id={c.id}>{c.nombre}</LinkCuenta>
        </Badge>
      ))}
      {cuentas.length > 2 && (
        <Popover>
          <PopoverTrigger asChild>
            <button type="button" data-testid="flujo-cuentas-mas">
              <Badge variant="secondary">+{cuentas.length - 2}</Badge>
            </button>
          </PopoverTrigger>
          <PopoverContent className="flex w-64 flex-col gap-1 text-sm">
            {cuentas.map((c) => (
              <LinkCuenta key={c.id} id={c.id} className="hover:underline">
                {c.nombre}
              </LinkCuenta>
            ))}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

/** Estado: «Publicado vN» o «Sin publicar». */
function EstadoWorkflow({ wf }: { wf: WorkflowCatalogo }) {
  const t = useT();
  const v = publicada(wf);
  return v ? (
    <Badge className="bg-success/15 text-success">{t("workflows.estado.publicado", { n: nombreVersion(v) })}</Badge>
  ) : (
    <Badge variant="secondary">{t("workflows.estado.sinPublicar")}</Badge>
  );
}

// Catálogo de workflows del tenant: se crean y editan acá, y cada cuenta elige
// uno (de su canal, con versión publicada).
export default function WorkflowsPage() {
  const t = useT();
  const router = useRouter();
  const workflows = useWorkflows();
  const [duplicando, setDuplicando] = useState<WorkflowCatalogo | null>(null);
  // Eliminar: con cuentas avisa y no borra; sin cuentas confirma.
  const [eliminando, setEliminando] = useState<WorkflowCatalogo | null>(null);

  const columns = useMemo<MRT_ColumnDef<WorkflowCatalogo>[]>(
    () => [
      {
        accessorKey: "nombre",
        // Anchos pensados para que todo entre a 1440 sin scroll horizontal.
        size: 220,
        // Un nombre largo baja de renglón en vez de forzar scroll horizontal.
        muiTableBodyCellProps: { sx: { whiteSpace: "normal" } },
        header: t("common.comunes.nombre"),
        Cell: ({ row }) => {
          const Icono = infoCanal(row.original.canal).icon;
          return (
            <Link href={`/flujos/${row.original.id}`} className="flex w-fit items-center gap-2 font-medium hover:underline">
              <Icono className="size-4 text-secondary" />
              {row.original.nombre}
            </Link>
          );
        },
      },
      {
        id: "canal",
        size: 140,
        header: t("workflows.col.canal"),
        accessorFn: (wf) => t(infoCanal(wf.canal).tKey),
        filterVariant: "select",
        Cell: ({ cell }) => <span className="text-muted-foreground">{cell.getValue<string>()}</span>,
      },
      {
        id: "estado",
        size: 120,
        header: t("common.comunes.estado"),
        accessorFn: (wf) => (publicada(wf) ? "publicado" : "sin-publicar"),
        enableColumnFilter: false,
        Cell: ({ row }) => <EstadoWorkflow wf={row.original} />,
      },
      {
        id: "cuentas",
        size: 220,
        header: t("workflows.col.cuentas"),
        accessorFn: (wf) => cuentasDe(wf.id).map((c) => c.nombre).join(", "),
        // Filtro por cuenta: muestra los workflows que usa la cuenta elegida.
        filterVariant: "select",
        filterSelectOptions: workflows.flatMap((wf) => cuentasDe(wf.id).map((c) => c.nombre)),
        filterFn: (row, _id, valor) => cuentasDe(row.original.id).some((c) => c.nombre === valor),
        Cell: ({ row }) => <CuentasChips cuentas={cuentasDe(row.original.id)} />,
      },
      {
        id: "ultimaPublicacion",
        size: 150,
        header: t("workflows.col.ultimaPublicacion"),
        accessorFn: (wf) => publicada(wf)?.publicadaEl ?? "",
        enableColumnFilter: false,
        Cell: ({ row }) => {
          const v = publicada(row.original);
          return v ? (
            <span className="flex flex-col text-sm">
              {fecha(v.publicadaEl)}
              <span className="text-xs text-muted-foreground">{nombreUsuario(v.publicadaPor)}</span>
            </span>
          ) : (
            <span className="text-muted-foreground">—</span>
          );
        },
      },
      {
        id: "creadoPor",
        size: 140,
        header: t("workflows.col.creadoPor"),
        accessorFn: (wf) => nombreUsuario(wf.creadoPor),
        Cell: ({ cell }) => <span className="text-muted-foreground">{cell.getValue<string>()}</span>,
      },
    ],
    [t, workflows],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <PageHeader
        title={t("common.nav.workflows")}
        description={t("workflows.descripcion")}
        actions={
          // Crear un flujo exige Flujos.escritura.
          puedeModulo("Flujos", "escritura") && (
            <Button atajo="nuevo" asChild data-testid="nuevo-flujo">
              <Link href="/flujos/nuevo">
                <Plus />
                {t("workflows.nuevo")}
              </Link>
            </Button>
          )
        }
      />

      <MitrolTable
        columns={columns}
        data={workflows}
        options={{
          getRowId: (wf) => wf.id,
          columnFilterDisplayMode: "popover",
          enableRowActions: true,
          // Click en la fila abre el espacio de trabajo del flujo.
          muiTableBodyRowProps: ({ row }) => ({
            onClick: () => router.push(`/flujos/${row.original.id}`),
            sx: { cursor: "pointer" },
          }),
          renderRowActions: ({ row }) => (
            <RowActions
              actions={[
                { label: t("workflows.accion.abrir"), href: `/flujos/${row.original.id}` },
                // Duplicar con Flujos.escritura; eliminar con Flujos.eliminacion.
                ...(puedeModulo("Flujos", "escritura")
                  ? [{ label: t("common.acciones.duplicar"), onSelect: () => setDuplicando(row.original) }]
                  : []),
                ...(puedeModulo("Flujos", "eliminacion")
                  ? [{ label: t("common.acciones.eliminar"), separatorBefore: true, onSelect: () => setEliminando(row.original) }]
                  : []),
              ]}
            />
          ),
        }}
      />

      <NombreDialog
        open={duplicando !== null}
        onOpenChange={(abre) => !abre && setDuplicando(null)}
        titulo={t("workflows.duplicar.titulo")}
        descripcion={t("workflows.duplicar.descripcion")}
        inicial={duplicando ? t("workflows.copia", { nombre: duplicando.nombre }) : ""}
        accion={t("common.acciones.duplicar")}
        repetido={(nombre) => nombreRepetido(nombre)}
        onConfirmar={(nombre) => {
          if (duplicando) duplicarWorkflow(duplicando.id, nombre);
          setDuplicando(null);
        }}
      />

      <EliminarFlujo
        open={eliminando !== null}
        onOpenChange={(abre) => !abre && setEliminando(null)}
        cuentas={eliminando ? cuentasDe(eliminando.id) : []}
        onEliminar={() => {
          if (eliminando) borrarWorkflow(eliminando.id);
          setEliminando(null);
        }}
      />
    </div>
  );
}
