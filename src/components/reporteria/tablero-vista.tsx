"use client";

// Ver un tablero. Quien no es el dueño no lo puede cambiar: lo usa como base y trabaja sobre su copia.

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Copy, Info, MonitorPlay, Pencil, Share2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { BotonFavorito } from "@/components/reporteria/boton-favorito";
import { CompartirDialog } from "@/components/reporteria/compartir-dialog";
import { useAviso, useMontado, useSegundos } from "@/components/reporteria/comunes";
import { FiltrosDeDetalle } from "@/components/reporteria/detalle-interacciones";
import { useAbrirInteraccion, useVolverAlPunto } from "@/components/reporteria/interaccion-vista";
import { NoEsta } from "@/components/reporteria/no-esta";
import { WallboardDialog } from "@/components/reporteria/wallboard-dialog";
import { aCsv, CLASE_ANCHO, filasDeWidget, TiempoBadge, WidgetVista } from "@/components/reporteria/widget-vista";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/lib/i18n";
import { gruposTrabajo } from "@/lib/mock-data";
import {
  bajarArchivo, esMio, guardarTablero, guardarWidget, indicadorDe, MIS_CAMPANIAS, MITROL, nombreDuenio, puedeVer, SIN_FILTROS, tiempoDe, useReporteria,
  type Filtros, type Tablero,
} from "@/lib/mock-reporteria";

export function TableroVista({ id }: { id: string }) {
  const t = useT();
  const montado = useMontado();
  const { tableros, favoritos } = useReporteria();
  const tablero = tableros.find((x) => x.id === id);
  if (!montado) return null;
  if (!tablero || !puedeVer(tablero)) return <NoEsta texto={t("reporteria.tablero.noEsta")} />;
  return <Contenido key={id} tablero={tablero} favorito={favoritos.includes(id)} />;
}

/** Los filtros de cada tablero, en la pestaña: al volver de una interacción está como se lo dejó. */
const claveFiltros = (id: string) => `atlas-mock-reporteria-filtros-${id}`;
function filtrosDe(id: string): Filtros {
  try {
    return { ...SIN_FILTROS, ...JSON.parse(window.sessionStorage.getItem(claveFiltros(id)) ?? "{}") };
  } catch {
    return SIN_FILTROS;
  }
}

function Contenido({ tablero, favorito }: { tablero: Tablero; favorito: boolean }) {
  const t = useT();
  const [filtros, ponerFiltros] = useState<Filtros>(() => filtrosDe(tablero.id));
  function setFiltros(f: Filtros) {
    window.sessionStorage.setItem(claveFiltros(tablero.id), JSON.stringify(f));
    ponerFiltros(f);
  }
  useVolverAlPunto();
  const [compartir, setCompartir] = useState(false);
  const [wallboard, setWallboard] = useState(false);
  const abrirInteraccion = useAbrirInteraccion();
  const { avisar, nodo } = useAviso();
  const mio = esMio(tablero);
  const hayVivo = tablero.widgets.some((w) => indicadorDe(w.indicador).vivo);
  const hayHistorico = tablero.widgets.some((w) => !indicadorDe(w.indicador).vivo);
  const hayDetalle = tablero.widgets.some((w) => w.indicador === "detalle");
  const seg = useSegundos(hayVivo);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        backHref="/reporteria"
        title={<span className="inline-flex items-center gap-2">{tablero.nombre}<BotonFavorito tablero={tablero} activo={favorito} /></span>}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {tablero.descripcion && <span>{tablero.descripcion}</span>}
            {tablero.duenio === MITROL ? <Badge variant="outline">{t("reporteria.vista.mitrol")}</Badge> : !mio && <span>{t("reporteria.tablero.de", { autor: nombreDuenio(tablero.duenio) })}</span>}
            <TiempoBadge tiempo={tiempoDe(tablero)} />
            {tablero.base && <span>{t("reporteria.basadoEn", { nombre: tablero.base.nombre })}</span>}
          </span>
        }
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button variant="outline" disabled={tablero.widgets.length === 0} onClick={() => setWallboard(true)}><MonitorPlay />{t("reporteria.acc.wallboard")}</Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="outline" disabled={tablero.widgets.length === 0}>{t("reporteria.acc.descargar")}<ChevronDown /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-max">
                <DropdownMenuItem onSelect={() => bajarArchivo(`${tablero.nombre}.csv`, tablero.widgets.map((w) => `${w.titulo}\r\n${aCsv(filasDeWidget(w, filtros, seg, t))}`).join("\r\n\r\n"))}>{t("reporteria.acc.csv")}</DropdownMenuItem>
                {/* MOCK: usa la impresión del navegador. REAL: descarga el PDF. */}
                <DropdownMenuItem onSelect={() => setTimeout(() => window.print(), 200)}>{t("reporteria.acc.pdf")}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {mio && <Button variant="outline" onClick={() => setCompartir(true)}><Share2 />{t("reporteria.acc.compartir")}</Button>}
            <Button variant={mio ? "outline" : "default"} asChild><Link href={`/reporteria/tableros/nuevo?base=${tablero.id}`}><Copy />{t("reporteria.acc.base")}</Link></Button>
            {mio && <Button asChild><Link href={`/reporteria/tableros/${tablero.id}/editar`}><Pencil />{t("reporteria.acc.editar")}</Link></Button>}
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {hayHistorico && (
          <Select value={String(filtros.dias)} onValueChange={(v) => setFiltros({ ...filtros, dias: Number(v) })}>
            <SelectTrigger aria-label={t("reporteria.filtro.periodo")} data-testid="filtro-dias"><SelectValue /></SelectTrigger>
            <SelectContent>{[7, 14, 30].map((n) => <SelectItem key={n} value={String(n)}>{t("reporteria.filtro.dias", { n })}</SelectItem>)}</SelectContent>
          </Select>
        )}
        <FiltroLista aria={t("reporteria.filtro.campaniaAria")} todas={t("reporteria.filtro.campania")} valor={filtros.campania} onChange={(campania) => setFiltros({ ...filtros, campania })} opciones={MIS_CAMPANIAS} />
        <FiltroLista aria={t("reporteria.filtro.grupoAria")} todas={t("reporteria.filtro.grupo")} valor={filtros.grupo} onChange={(grupo) => setFiltros({ ...filtros, grupo })} opciones={gruposTrabajo.slice(0, 2)} />
        {hayDetalle && <FiltrosDeDetalle valor={filtros.detalle} onChange={(detalle) => setFiltros({ ...filtros, detalle })} />}
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Info className="size-4 shrink-0" />{t("reporteria.tablero.alcance", { n: MIS_CAMPANIAS.length })}</p>
      </div>

      {tablero.widgets.length === 0 && <p className="py-10 text-center text-muted-foreground">{t("reporteria.tablero.vacio")}</p>}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tablero.widgets.map((w) => (
          <WidgetVista
            key={w.id} widget={w} filtros={filtros} seg={seg} avisar={avisar} abrir={abrirInteraccion} className={CLASE_ANCHO[w.ancho]}
            onGuardar={({ titulo, indicador, forma, corte, ancho }) => {
              guardarWidget({ titulo, indicador, forma, corte, ancho }, "privado");
              avisar(t("reporteria.widget.guardado", { nombre: titulo }));
            }}
          />
        ))}
      </div>

      <CompartirDialog
        tablero={compartir ? tablero : null}
        onClose={() => setCompartir(false)}
        onGuardar={(x) => { guardarTablero(x); setCompartir(false); avisar(t("reporteria.compartir.guardado", { nombre: x.nombre })); }}
      />
      <WallboardDialog tableroId={wallboard ? tablero.id : null} onClose={() => setWallboard(false)} />
      {nodo}
    </div>
  );
}

function FiltroLista({ aria, todas, valor, onChange, opciones }: { aria: string; todas: string; valor: string; onChange: (v: string) => void; opciones: { id: string; nombre: string }[] }) {
  return (
    <Select value={valor || "todas"} onValueChange={(v) => onChange(v === "todas" ? "" : v)}>
      <SelectTrigger aria-label={aria}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="todas">{todas}</SelectItem>
        {opciones.map((o) => <SelectItem key={o.id} value={o.id}>{o.nombre}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
