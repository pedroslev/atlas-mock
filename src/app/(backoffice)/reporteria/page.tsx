"use client";

// Biblioteca de Reportería (ATLAS-1585): tableros y widgets guardados que el usuario puede usar.

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Lock, Plus, Users } from "lucide-react";
import type { MRT_ColumnDef } from "material-react-table";
import { MitrolTable } from "@/components/data-table/mitrol-table";
import { RowActions, type RowAction } from "@/components/data-table/row-actions";
import { PageHeader } from "@/components/layout/page-header";
import { BotonFavorito } from "@/components/reporteria/boton-favorito";
import { CompartirDialog } from "@/components/reporteria/compartir-dialog";
import { useAviso } from "@/components/reporteria/comunes";
import { WallboardDialog } from "@/components/reporteria/wallboard-dialog";
import { aCsv, filasDeWidget, TiempoBadge } from "@/components/reporteria/widget-vista";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/lib/i18n";
import {
  bajarArchivo, eliminarTablero, eliminarWidget, esMio, guardarTablero, indicadorDe, nombreDuenio, puedeVer, SIN_FILTROS, tiempoDe, useReporteria,
  type Tablero,
} from "@/lib/mock-reporteria";

// Las mismas palabras que la columna «Visibilidad».
const VISTAS = ["todos", "favoritos", "privado", "compartido", "publico"] as const;
type Vista = (typeof VISTAS)[number];
const ICONO_VIS = { privado: Lock, compartido: Users, publico: Globe };
const fechaCorta = (iso: string) => iso.split("-").reverse().join("/");

export default function ReporteriaPage() {
  const t = useT();
  const router = useRouter();
  const { tableros, guardados, favoritos } = useReporteria();
  const { avisar, nodo } = useAviso();
  const [vista, setVista] = useState<Vista>("todos");
  const [compartir, setCompartir] = useState<Tablero | null>(null);
  const [wallboard, setWallboard] = useState<string | null>(null);

  const visibles = useMemo(() => {
    return tableros
      .filter(puedeVer)
      .filter((x) =>
        vista === "favoritos" ? favoritos.includes(x.id)
        : vista === "todos" ? true
        : x.visibilidad === vista
      )
      .sort((a, b) => Number(favoritos.includes(b.id)) - Number(favoritos.includes(a.id)) || a.nombre.localeCompare(b.nombre));
  }, [tableros, favoritos, vista]);

  const widgets = guardados.filter((g) => esMio(g) || g.visibilidad === "publico");
  const autor = (id: string) => (esMio({ duenio: id }) ? t("reporteria.yo") : nombreDuenio(id));

  const columnasTableros = useMemo<MRT_ColumnDef<Tablero>[]>(() => [
    {
      id: "favorito", header: t("reporteria.vista.favoritos"), size: 40, minSize: 40, enableSorting: false, enableColumnFilter: false,
      accessorFn: (x) => favoritos.includes(x.id),
      Header: () => <span className="sr-only">{t("reporteria.vista.favoritos")}</span>,
      Cell: ({ row }) => <BotonFavorito tablero={row.original} activo={favoritos.includes(row.original.id)} />,
    },
    {
      id: "tablero", header: t("reporteria.col.tablero"), accessorFn: (x) => x.nombre, size: 320,
      Cell: ({ row }) => {
        const x = row.original;
        return (
          <span className="flex flex-col whitespace-normal">
            <span className="flex items-center gap-2">
              <Link href={`/reporteria/tableros/${x.id}`} className="font-medium hover:underline">{x.nombre}</Link>
              {x.nuevo && <Badge>{t("reporteria.nuevoBadge")}</Badge>}
            </span>
            <span className="text-xs text-muted-foreground">{[x.descripcion, x.base && t("reporteria.basadoEn", { nombre: x.base.nombre })].filter(Boolean).join(" · ")}</span>
          </span>
        );
      },
    },
    { id: "autor", header: t("reporteria.col.autor"), accessorFn: (x) => autor(x.duenio), filterVariant: "select", size: 140 },
    { id: "datos", header: t("reporteria.col.datos"), accessorFn: (x) => t(`reporteria.tiempo.${tiempoDe(x)}`), filterVariant: "select", size: 170, Cell: ({ row }) => <TiempoBadge tiempo={tiempoDe(row.original)} /> },
    {
      id: "visibilidad", header: t("reporteria.col.visibilidad"), accessorFn: (x) => t(`reporteria.vis.${x.visibilidad}`), filterVariant: "select", size: 130,
      Cell: ({ row }) => {
        const Icono = ICONO_VIS[row.original.visibilidad];
        return <span className="inline-flex items-center gap-1.5"><Icono className="size-4 text-muted-foreground" />{t(`reporteria.vis.${row.original.visibilidad}`)}</span>;
      },
    },
    { id: "modificado", header: t("reporteria.col.modificado"), accessorFn: (x) => x.modificado, size: 130, Cell: ({ row }) => <span className="tabular-nums">{fechaCorta(row.original.modificado)}</span> },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- autor solo depende de t
  ], [t, favoritos]);
  const columnasWidgets = useMemo<MRT_ColumnDef<(typeof widgets)[number]>[]>(() => [
    { id: "widget", header: t("reporteria.col.widget"), accessorFn: (g) => g.widget.titulo, Cell: ({ cell }) => <span className="font-medium">{cell.getValue<string>()}</span> },
    { id: "forma", header: t("reporteria.col.forma"), accessorFn: (g) => t(`reporteria.forma.${g.widget.forma}`), filterVariant: "select" },
    { id: "datos", header: t("reporteria.col.datos"), accessorFn: (g) => t(indicadorDe(g.widget.indicador).vivo ? "reporteria.tiempo.vivo" : "reporteria.tiempo.historico"), filterVariant: "select", Cell: ({ row }) => <TiempoBadge tiempo={indicadorDe(row.original.widget.indicador).vivo ? "vivo" : "historico"} /> },
    { id: "autor", header: t("reporteria.col.autor"), accessorFn: (g) => autor(g.duenio), filterVariant: "select" },
    { id: "visibilidad", header: t("reporteria.col.visibilidad"), accessorFn: (g) => t(`reporteria.vis.${g.visibilidad}`), filterVariant: "select" },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- autor solo depende de t
  ], [t]);

  function acciones(x: Tablero): RowAction[] {
    const base = `/reporteria/tableros/${x.id}`;
    const usarComoBase: RowAction = { label: t("reporteria.acc.base"), onSelect: () => router.push(`/reporteria/tableros/nuevo?base=${x.id}`) };
    const comunes: RowAction[] = [
      { label: t("reporteria.acc.wallboard"), disabled: x.widgets.length === 0, onSelect: () => setWallboard(x.id) },
      {
        label: `${t("reporteria.acc.descargar")} · ${t("reporteria.acc.csv")}`,
        disabled: x.widgets.length === 0,
        onSelect: () => bajarArchivo(`${x.nombre}.csv`, x.widgets.map((w) => `${w.titulo}\r\n${aCsv(filasDeWidget(w, SIN_FILTROS, 0, t))}`).join("\r\n\r\n")),
      },
    ];
    if (!esMio(x)) return [{ label: t("reporteria.acc.abrir"), onSelect: () => router.push(base) }, usarComoBase, ...comunes];
    return [
      { label: t("reporteria.acc.abrir"), onSelect: () => router.push(base) },
      { label: t("reporteria.acc.editar"), onSelect: () => router.push(`${base}/editar`) },
      usarComoBase,
      { label: t("reporteria.acc.compartir"), onSelect: () => setCompartir(x) },
      ...comunes,
      {
        label: t("reporteria.acc.eliminar"), destructive: true, separatorBefore: true,
        confirmTitle: t("reporteria.eliminarTitulo", { nombre: x.nombre }), confirmDescription: t("reporteria.eliminarDesc"),
        onSelect: () => eliminarTablero(x.id),
      },
    ];
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <PageHeader
        title={t("reporteria.titulo")}
        description={t("reporteria.descripcion")}
        actions={<Button asChild><Link href="/reporteria/tableros/nuevo"><Plus />{t("reporteria.nuevo")}</Link></Button>}
      />
      {/* Con poco alto, la tabla no se achica: se desplaza la página. */}
      <Tabs defaultValue="tableros" className="flex-1 gap-4">
        <TabsList>
          <TabsTrigger value="tableros">{t("reporteria.tabs.tableros")}</TabsTrigger>
          <TabsTrigger value="widgets">{t("reporteria.tabs.widgets")}</TabsTrigger>
        </TabsList>

        <TabsContent value="tableros" className="flex min-h-96 flex-1 flex-col gap-4">
          <div className="flex flex-wrap gap-1">
            {VISTAS.map((v) => (
              <Button key={v} size="sm" variant={vista === v ? "default" : "ghost"} aria-pressed={vista === v} onClick={() => setVista(v)} data-testid={`vista-${v}`}>
                {t(`reporteria.vista.${v}`)}
              </Button>
            ))}
          </div>
          {/* La tabla estándar de Olimpo: búsqueda, filtros por columna y orden. */}
          <MitrolTable
            columns={columnasTableros}
            data={visibles}
            options={{
              enableRowActions: true,
              positionActionsColumn: "last",
              initialState: { density: "compact", showGlobalFilter: true, pagination: { pageIndex: 0, pageSize: 25 } },
              renderRowActions: ({ row }) => <RowActions actions={acciones(row.original)} />,
              localization: { noRecordsToDisplay: t(vista === "favoritos" || vista === "privado" ? `reporteria.vacio.${vista}` : "reporteria.vacio.todos") },
              muiTableBodyRowProps: ({ row }) => ({ "data-testid": `fila-${row.original.id}` } as object),
            }}
          />
        </TabsContent>

        <TabsContent value="widgets" className="flex min-h-96 flex-1 flex-col">
          <MitrolTable
            columns={columnasWidgets}
            data={widgets}
            options={{
              enableRowActions: true,
              positionActionsColumn: "last",
              initialState: { density: "compact", showGlobalFilter: true, pagination: { pageIndex: 0, pageSize: 25 } },
              renderRowActions: ({ row }) => {
                const g = row.original;
                return esMio(g) ? <RowActions actions={[{ label: t("reporteria.acc.eliminar"), destructive: true, confirmTitle: t("reporteria.eliminarTitulo", { nombre: g.widget.titulo }), confirmDescription: t("reporteria.eliminarWidgetDesc"), onSelect: () => eliminarWidget(g.id) }]} /> : null;
              },
            }}
          />
        </TabsContent>
      </Tabs>

      <CompartirDialog
        tablero={compartir}
        onClose={() => setCompartir(null)}
        onGuardar={(x) => {
          guardarTablero(x);
          setCompartir(null);
          avisar(t("reporteria.compartir.guardado", { nombre: x.nombre }));
        }}
      />
      <WallboardDialog tableroId={wallboard} onClose={() => setWallboard(null)} />
      {nodo}
    </div>
  );
}
