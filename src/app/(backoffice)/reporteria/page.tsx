"use client";

// Biblioteca de Reportería (ATLAS-1585). En esta etapa solo están los tableros de sistema, que arma
// y mantiene Mitrol: se miran, se marcan como favoritos y se descargan. Crear, editar, compartir, usar
// como base, el modo wallboard y los widgets guardados quedan para la Fase 2
// (rama ATLAS-1585-reporteria-completa del mock).

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MRT_ColumnDef } from "material-react-table";
import { MitrolTable } from "@/components/data-table/mitrol-table";
import { RowActions, type RowAction } from "@/components/data-table/row-actions";
import { PageHeader } from "@/components/layout/page-header";
import { BotonFavorito } from "@/components/reporteria/boton-favorito";
import { aCsv, filasDeWidget, TiempoBadge } from "@/components/reporteria/widget-vista";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/lib/i18n";
import { bajarArchivo, puedeVer, SIN_FILTROS, tiempoDe, useReporteria, type Tablero } from "@/lib/mock-reporteria";

export default function ReporteriaPage() {
  const t = useT();
  const router = useRouter();
  const { tableros, favoritos } = useReporteria();

  // Se filtra desde la tabla, como en el resto de Olimpo. Los favoritos van primero, en su orden.
  const visibles = useMemo(
    () =>
      tableros
        .filter(puedeVer)
        .sort((a, b) => {
          const fa = favoritos.indexOf(a.id);
          const fb = favoritos.indexOf(b.id);
          return (fa < 0 ? Infinity : fa) - (fb < 0 ? Infinity : fb) || a.nombre.localeCompare(b.nombre);
        }),
    [tableros, favoritos]
  );

  const columnas = useMemo<MRT_ColumnDef<Tablero>[]>(() => [
    {
      id: "favorito", header: t("reporteria.vista.favoritos"), size: 40, minSize: 40, enableSorting: false, enableColumnFilter: false,
      accessorFn: (x) => favoritos.includes(x.id),
      Header: () => <span className="sr-only">{t("reporteria.vista.favoritos")}</span>,
      Cell: ({ row }) => <BotonFavorito tablero={row.original} activo={favoritos.includes(row.original.id)} />,
    },
    {
      id: "tablero", header: t("reporteria.col.tablero"), accessorFn: (x) => x.nombre, size: 240,
      Cell: ({ row }) => {
        const x = row.original;
        return (
          <span className="flex min-w-0 items-center gap-2">
            <Link href={`/reporteria/tableros/${x.id}`} className="truncate font-medium hover:underline">{x.nombre}</Link>
            {x.nuevo && <Badge variant="outline">{t("reporteria.nuevoBadge")}</Badge>}
          </span>
        );
      },
    },
    { id: "descripcion", header: t("reporteria.col.descripcion"), accessorFn: (x) => x.descripcion, size: 460, Cell: ({ cell }) => <span className="block truncate text-muted-foreground" title={cell.getValue<string>()}>{cell.getValue<string>()}</span> },
    { id: "datos", header: t("reporteria.col.datos"), accessorFn: (x) => t(`reporteria.tiempo.${tiempoDe(x)}`), filterVariant: "select", size: 170, Cell: ({ row }) => <TiempoBadge tiempo={tiempoDe(row.original)} /> },
  ], [t, favoritos]);

  function acciones(x: Tablero): RowAction[] {
    return [
      { label: t("reporteria.acc.abrir"), onSelect: () => router.push(`/reporteria/tableros/${x.id}`) },
      {
        label: `${t("reporteria.acc.descargar")} · ${t("reporteria.acc.csv")}`,
        onSelect: () => bajarArchivo(`${x.nombre}.csv`, x.widgets.map((w) => `${w.titulo}\r\n${aCsv(filasDeWidget(w, SIN_FILTROS, 0, t))}`).join("\r\n\r\n")),
      },
    ];
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <PageHeader title={t("reporteria.titulo")} description={t("reporteria.descripcion")} />
      {/* Con poco alto, la tabla no se achica: se desplaza la página. */}
      <div className="flex min-h-96 flex-1 flex-col">
        {/* La tabla estándar de Olimpo: búsqueda, filtros por columna y orden. */}
        <MitrolTable
          columns={columnas}
          data={visibles}
          options={{
            enableRowActions: true,
            positionActionsColumn: "last",
            initialState: { density: "compact", showGlobalFilter: true, pagination: { pageIndex: 0, pageSize: 25 } },
            renderRowActions: ({ row }) => <RowActions actions={acciones(row.original)} />,
            localization: { noRecordsToDisplay: t("reporteria.vacio.todos") },
            muiTableBodyRowProps: ({ row }) => ({ "data-testid": `fila-${row.original.id}` } as object),
          }}
        />
      </div>
    </div>
  );
}
