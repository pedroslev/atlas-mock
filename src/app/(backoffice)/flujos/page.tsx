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
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { infoCanal } from "@/components/cuentas/tipos";
import { NombreDialog } from "@/components/workflow/dialogos-catalogo";
import { useT } from "@/lib/i18n";
import { usuarioActual } from "@/lib/mock-claves-api";
import { type Cuenta } from "@/lib/mock-data";
import {
  borrarWorkflow,
  crearBorrador,
  cuentasDe,
  duplicarWorkflow,
  nombreRepetido,
  nombreUsuario,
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
          <Link href={`/cuentas/${c.id}`}>{c.nombre}</Link>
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
              <Link key={c.id} href={`/cuentas/${c.id}`} className="hover:underline">
                {c.nombre}
              </Link>
            ))}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

/** Estado: publicado (vN) / sin publicar, y «N borradores». */
function EstadoWorkflow({ wf }: { wf: WorkflowCatalogo }) {
  const t = useT();
  const v = publicada(wf);
  return (
    <div className="flex flex-wrap gap-1">
      {v ? (
        <Badge className="bg-success/15 text-success">{t("workflows.estado.publicado", { n: v.numero })}</Badge>
      ) : (
        <Badge variant="secondary">{t("workflows.estado.sinPublicar")}</Badge>
      )}
      {wf.borradores.length > 0 && (
        <Badge variant="outline">{t("workflows.estado.borradores", { n: wf.borradores.length })}</Badge>
      )}
    </div>
  );
}

// Catálogo de workflows del tenant: se crean y editan acá, y cada cuenta elige
// uno (de su canal, con versión publicada).
export default function WorkflowsPage() {
  const t = useT();
  const router = useRouter();
  const workflows = useWorkflows();
  const [duplicando, setDuplicando] = useState<WorkflowCatalogo | null>(null);
  // Workflow con cuentas que se intentó borrar: se avisa y no se borra.
  const [bloqueado, setBloqueado] = useState<WorkflowCatalogo | null>(null);

  // «Editar» abre el último borrador propio o crea uno desde la versión publicada.
  function editar(wf: WorkflowCatalogo) {
    const propio = wf.borradores.filter((b) => b.duenoId === usuarioActual.id).at(-1);
    const id = propio?.id ?? crearBorrador(wf.id);
    if (id) router.push(`/flujos/${wf.id}/borradores/${id}`);
  }

  const columns = useMemo<MRT_ColumnDef<WorkflowCatalogo>[]>(
    () => [
      {
        accessorKey: "nombre",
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
        header: t("workflows.col.canal"),
        accessorFn: (wf) => t(infoCanal(wf.canal).tKey),
        filterVariant: "select",
        Cell: ({ cell }) => <span className="text-muted-foreground">{cell.getValue<string>()}</span>,
      },
      {
        id: "estado",
        header: t("common.comunes.estado"),
        accessorFn: (wf) => (publicada(wf) ? "publicado" : "sin-publicar"),
        enableColumnFilter: false,
        Cell: ({ row }) => <EstadoWorkflow wf={row.original} />,
      },
      {
        id: "cuentas",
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
        header: t("workflows.col.creadoPor"),
        accessorFn: (wf) => nombreUsuario(wf.creadoPor),
        Cell: ({ cell }) => <span className="text-muted-foreground">{cell.getValue<string>()}</span>,
      },
    ],
    [t, workflows],
  );

  const cuentasBloqueo = bloqueado ? cuentasDe(bloqueado.id) : [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("common.nav.workflows")}
        description={t("workflows.descripcion")}
        actions={
          <Button asChild data-testid="nuevo-flujo">
            <Link href="/flujos/nuevo">
              <Plus />
              {t("workflows.nuevo")}
            </Link>
          </Button>
        }
      />

      <MitrolTable
        columns={columns}
        data={workflows}
        options={{
          getRowId: (wf) => wf.id,
          columnFilterDisplayMode: "popover",
          enableRowActions: true,
          renderRowActions: ({ row }) => {
            const wf = row.original;
            const asignado = cuentasDe(wf.id).length > 0;
            return (
              <RowActions
                actions={[
                  { label: t("workflows.accion.ver"), href: `/flujos/${wf.id}` },
                  { label: t("common.acciones.editar"), onSelect: () => editar(wf) },
                  { label: t("common.acciones.duplicar"), onSelect: () => setDuplicando(wf) },
                  {
                    label: t("common.acciones.eliminar"),
                    separatorBefore: true,
                    // Con cuentas no se borra: en vez de confirmar, avisa por qué.
                    destructive: !asignado,
                    onSelect: asignado ? () => setBloqueado(wf) : () => borrarWorkflow(wf.id),
                    confirmDescription: t("workflows.eliminar.descripcion"),
                  },
                ]}
              />
            );
          },
        }}
      />

      <NombreDialog
        open={duplicando !== null}
        onOpenChange={(abre) => !abre && setDuplicando(null)}
        titulo={t("workflows.duplicar.titulo")}
        descripcion={t("workflows.duplicar.descripcion")}
        inicial={duplicando?.nombre ?? ""}
        accion={t("common.acciones.duplicar")}
        repetido={(nombre) => nombreRepetido(nombre)}
        onConfirmar={(nombre) => {
          if (duplicando) duplicarWorkflow(duplicando.id, nombre);
          setDuplicando(null);
        }}
      />

      <AlertDialog open={bloqueado !== null} onOpenChange={(abre) => !abre && setBloqueado(null)}>
        <AlertDialogContent data-testid="eliminar-bloqueado">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("workflows.eliminar.bloqueado.titulo")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("workflows.eliminar.bloqueado.descripcion", { n: cuentasBloqueo.length })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ul className="flex flex-col gap-1 text-sm">
            {cuentasBloqueo.map((c) => (
              <li key={c.id}>
                <Link href={`/cuentas/${c.id}`} className="hover:underline">
                  {c.nombre}
                </Link>
              </li>
            ))}
          </ul>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.acciones.cerrar")}</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
