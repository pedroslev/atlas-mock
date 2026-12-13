"use client";

// Biblioteca de Reportería (ATLAS-1585): tableros y widgets guardados que el usuario puede usar.

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Lock, Plus, Search, Users } from "lucide-react";
import { RowActions, type RowAction } from "@/components/data-table/row-actions";
import { PageHeader } from "@/components/layout/page-header";
import { BotonFavorito } from "@/components/reporteria/boton-favorito";
import { CompartirDialog } from "@/components/reporteria/compartir-dialog";
import { useAviso } from "@/components/reporteria/comunes";
import { WallboardDialog } from "@/components/reporteria/wallboard-dialog";
import { aCsv, filasDeWidget, TiempoBadge } from "@/components/reporteria/widget-vista";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/lib/i18n";
import {
  bajarArchivo, eliminarTablero, eliminarWidget, esMio, guardarTablero, indicadorDe, MITROL, nombreDuenio, puedeVer, SIN_FILTROS, tiempoDe, useReporteria,
  type Tablero,
} from "@/lib/mock-reporteria";

const VISTAS = ["todos", "favoritos", "mios", "otros", "mitrol"] as const;
type Vista = (typeof VISTAS)[number];
const ICONO_VIS = { privado: Lock, compartido: Users, publico: Globe };
const fechaCorta = (iso: string) => iso.split("-").reverse().join("/");

export default function ReporteriaPage() {
  const t = useT();
  const router = useRouter();
  const { tableros, guardados, favoritos } = useReporteria();
  const { avisar, nodo } = useAviso();
  const [vista, setVista] = useState<Vista>("todos");
  const [buscar, setBuscar] = useState("");
  const [compartir, setCompartir] = useState<Tablero | null>(null);
  const [wallboard, setWallboard] = useState<string | null>(null);

  const visibles = useMemo(() => {
    const q = buscar.trim().toLowerCase();
    return tableros
      .filter(puedeVer)
      .filter((x) =>
        vista === "favoritos" ? favoritos.includes(x.id)
        : vista === "mios" ? esMio(x)
        : vista === "otros" ? !esMio(x) && x.duenio !== MITROL
        : vista === "mitrol" ? x.duenio === MITROL
        : true
      )
      .filter((x) => !q || `${x.nombre} ${nombreDuenio(x.duenio)}`.toLowerCase().includes(q))
      .sort((a, b) => Number(favoritos.includes(b.id)) - Number(favoritos.includes(a.id)) || a.nombre.localeCompare(b.nombre));
  }, [tableros, favoritos, vista, buscar]);

  const widgets = guardados.filter((g) => esMio(g) || g.visibilidad === "publico");
  const autor = (id: string) => (esMio({ duenio: id }) ? t("reporteria.yo") : nombreDuenio(id));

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
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("reporteria.titulo")}
        description={t("reporteria.descripcion")}
        actions={<Button asChild><Link href="/reporteria/tableros/nuevo"><Plus />{t("reporteria.nuevo")}</Link></Button>}
      />
      <Tabs defaultValue="tableros" className="gap-4">
        <TabsList>
          <TabsTrigger value="tableros">{t("reporteria.tabs.tableros")}</TabsTrigger>
          <TabsTrigger value="widgets">{t("reporteria.tabs.widgets")}</TabsTrigger>
        </TabsList>

        <TabsContent value="tableros" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1">
              {VISTAS.map((v) => (
                <Button key={v} size="sm" variant={vista === v ? "default" : "ghost"} aria-pressed={vista === v} onClick={() => setVista(v)} data-testid={`vista-${v}`}>
                  {t(`reporteria.vista.${v}`)}
                </Button>
              ))}
            </div>
            <InputGroup className="w-full sm:w-72">
              <InputGroupAddon><Search /></InputGroupAddon>
              <InputGroupInput type="search" value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder={t("reporteria.buscar")} aria-label={t("reporteria.buscar")} />
            </InputGroup>
          </div>
          <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"><span className="sr-only">{t("reporteria.vista.favoritos")}</span></TableHead>
                  <TableHead>{t("reporteria.col.tablero")}</TableHead>
                  <TableHead>{t("reporteria.col.autor")}</TableHead>
                  <TableHead>{t("reporteria.col.datos")}</TableHead>
                  <TableHead>{t("reporteria.col.visibilidad")}</TableHead>
                  <TableHead>{t("reporteria.col.modificado")}</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibles.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="py-10 text-center whitespace-normal text-muted-foreground">
                    {t(!buscar && (vista === "favoritos" || vista === "mios") ? `reporteria.vacio.${vista}` : "reporteria.vacio.todos")}
                  </TableCell></TableRow>
                )}
                {visibles.map((x) => {
                  const Icono = ICONO_VIS[x.visibilidad];
                  return (
                    <TableRow key={x.id} data-testid={`fila-${x.id}`}>
                      <TableCell><BotonFavorito tablero={x} activo={favoritos.includes(x.id)} /></TableCell>
                      <TableCell className="whitespace-normal">
                        <span className="flex flex-col">
                          <span className="flex items-center gap-2">
                            <Link href={`/reporteria/tableros/${x.id}`} className="font-medium hover:underline">{x.nombre}</Link>
                            {x.nuevo && <Badge>{t("reporteria.nuevoBadge")}</Badge>}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {[x.descripcion, x.base && t("reporteria.basadoEn", { nombre: x.base.nombre })].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                      </TableCell>
                      <TableCell>{autor(x.duenio)}</TableCell>
                      <TableCell><TiempoBadge tiempo={tiempoDe(x)} /></TableCell>
                      <TableCell><span className="inline-flex items-center gap-1.5"><Icono className="size-4 text-muted-foreground" />{t(`reporteria.vis.${x.visibilidad}`)}</span></TableCell>
                      <TableCell className="tabular-nums">{fechaCorta(x.modificado)}</TableCell>
                      <TableCell><RowActions actions={acciones(x)} /></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="widgets">
          <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
            <Table>
              <TableHeader>
                <TableRow>
                  {["widget", "forma", "datos", "autor", "visibilidad"].map((c) => <TableHead key={c}>{t(`reporteria.col.${c}`)}</TableHead>)}
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {widgets.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell className="font-medium">{g.widget.titulo}</TableCell>
                    <TableCell>{t(`reporteria.forma.${g.widget.forma}`)}</TableCell>
                    <TableCell><TiempoBadge tiempo={indicadorDe(g.widget.indicador).vivo ? "vivo" : "historico"} /></TableCell>
                    <TableCell>{autor(g.duenio)}</TableCell>
                    <TableCell>{t(`reporteria.vis.${g.visibilidad}`)}</TableCell>
                    <TableCell>
                      {esMio(g) && <RowActions actions={[{ label: t("reporteria.acc.eliminar"), destructive: true, confirmTitle: t("reporteria.eliminarTitulo", { nombre: g.widget.titulo }), confirmDescription: t("reporteria.eliminarWidgetDesc"), onSelect: () => eliminarWidget(g.id) }]} />}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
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
