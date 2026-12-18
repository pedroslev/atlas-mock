"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Layers, Pencil, Plus } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { useSupervision } from "@/lib/mock-supervision";
import { PageHeader } from "@/components/layout/page-header";
import { RowActions } from "@/components/data-table/row-actions";
import {
  MitrolTable,
  type MRT_ColumnDef,
} from "@/components/data-table/mitrol-table";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { gruposTrabajo, type GrupoTrabajo } from "@/lib/mock-data";

// Los grupos se agrupan por área (ATLAS-1620), como las campañas por proyecto.
// Sin ningún área creada el listado se ve sin agrupar. Un área sin grupos suma
// una fila vacía para poder llegar a ella.
type Fila = GrupoTrabajo & { areaId: string; vacia?: boolean };

export default function GruposDeTrabajoPage() {
  const t = useT();
  const s = useSupervision();
  const hayAreas = s.areas.length > 0;
  const sinArea = t("supervision.area.sin");

  const filas = useMemo<Fila[]>(() => {
    const deArea = s.areas.flatMap((area) => {
      const grupos = gruposTrabajo.filter((g) => s.areaDeGrupo[g.id] === area.id);
      if (grupos.length > 0) return grupos.map((g) => ({ ...g, areaId: area.id }));
      const vacia: Fila = { ...gruposTrabajo[0], id: `sin-grupos:${area.id}`, nombre: "", descripcion: undefined, usuarioIds: [], estadosAuxiliares: [], areaId: area.id, vacia: true };
      return [vacia];
    });
    const sueltos = gruposTrabajo
      .filter((g) => !s.areas.some((a) => a.id === s.areaDeGrupo[g.id]))
      .map((g) => ({ ...g, areaId: "" }));
    return [...deArea, ...sueltos];
  }, [s]);

  const columns = useMemo<MRT_ColumnDef<Fila>[]>(
    () => [
      ...(hayAreas
        ? [
            {
              id: "area",
              header: t("supervision.area.columna"),
              accessorFn: (g: Fila) => s.areas.find((a) => a.id === g.areaId)?.nombre ?? sinArea,
              GroupedCell: ({ cell }) => {
                const nombre = cell.getValue<string>();
                const area = s.areas.find((a) => a.nombre === nombre);
                return (
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Layers className="size-4 text-secondary" />
                    {area ? t("supervision.area.una", { nombre }) : nombre}
                    {area && (
                      <ActionTooltip label={t("supervision.area.editar")} atajo="ver" fila>
                        <Link
                          href={`/grupos-de-trabajo/areas/${area.id}`}
                          aria-label={t("supervision.area.editarAria", { nombre })}
                          className="flex size-6 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        >
                          <Pencil className="size-3.5" />
                        </Link>
                      </ActionTooltip>
                    )}
                  </span>
                );
              },
            } satisfies MRT_ColumnDef<Fila>,
          ]
        : []),
      {
        accessorKey: "nombre",
        header: t("common.comunes.nombre"),
        Cell: ({ row }) =>
          row.original.vacia ? (
            <span className="text-sm text-muted-foreground">{t("supervision.area.sinGrupos")}</span>
          ) : (
            <Link
              href={`/grupos-de-trabajo/${row.original.id}`}
              className="font-medium hover:underline"
            >
              {row.original.nombre}
            </Link>
          ),
      },
      {
        accessorKey: "descripcion",
        header: t("common.comunes.descripcion"),
        Cell: ({ cell }) => (
          <span className="text-muted-foreground">
            {cell.getValue<string>() ?? "—"}
          </span>
        ),
      },
      {
        id: "usuarios",
        header: t("common.nav.usuarios"),
        accessorFn: (grupo) => grupo.usuarioIds.length,
        Cell: ({ cell, row }) =>
          row.original.vacia ? null : (
            <span className="text-muted-foreground">{cell.getValue<number>()}</span>
          ),
      },
      {
        id: "auxiliares",
        header: t("grupos.col.auxiliares"),
        accessorFn: (grupo) => grupo.estadosAuxiliares.length,
        Cell: ({ cell, row }) =>
          row.original.vacia ? null : (
            <span className="text-muted-foreground">{cell.getValue<number>()}</span>
          ),
      },
    ],
    [t, s, hayAreas, sinArea]
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <PageHeader
        title={t("common.nav.gruposRoles")}
        description={t("grupos.descripcion")}
        actions={
          <>
            <Button atajo="nuevoSecundario" variant="outline" asChild>
              <Link href="/grupos-de-trabajo/areas/nueva">
                <Plus />
                {t("supervision.area.nueva")}
              </Link>
            </Button>
            <Button atajo="nuevo" asChild>
              <Link href="/grupos-de-trabajo/nuevo">
                <Plus />
                {t("grupos.nuevo")}
              </Link>
            </Button>
          </>
        }
      />

      <MitrolTable
        key={hayAreas ? "con-areas" : "sin-areas"}
        columns={columns}
        data={filas}
        options={{
          ...(hayAreas && {
            enableGrouping: true,
            groupedColumnMode: "reorder" as const,
            positionToolbarAlertBanner: "none" as const,
            initialState: { grouping: ["area"], expanded: true },
          }),
          enableRowActions: true,
          renderRowActions: ({ row }) => row.original.vacia ? null : (
            <RowActions
              actions={[
                {
                  label: t("common.acciones.editar"),
                  href: `/grupos-de-trabajo/${row.original.id}`,
                },
                {
                  label: t("grupos.acciones.duplicar"),
                  href: `/grupos-de-trabajo/nuevo?duplicar=${row.original.id}`,
                },
                {
                  label: t("common.acciones.eliminar"),
                  destructive: true,
                  separatorBefore: true,
                },
              ]}
            />
          ),
        }}
      />
    </div>
  );
}
