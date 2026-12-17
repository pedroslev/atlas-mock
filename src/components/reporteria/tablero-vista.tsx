"use client";

// Ver un tablero. Quien no es el dueño no lo puede cambiar: lo usa como base y trabaja sobre su copia.

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Copy, MonitorPlay, Pencil, Share2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { BotonFavorito } from "@/components/reporteria/boton-favorito";
import { CompartirDialog } from "@/components/reporteria/compartir-dialog";
import { useAviso, useMontado, useSegundos } from "@/components/reporteria/comunes";
import { useAbrirInteraccion, useVolverAlPunto } from "@/components/reporteria/interaccion-vista";
import { NoEsta } from "@/components/reporteria/no-esta";
import { TableroEmbebido } from "@/components/reporteria/superset-de-prueba";
import { WallboardDialog } from "@/components/reporteria/wallboard-dialog";
import { aCsv, filasDeWidget, TiempoBadge } from "@/components/reporteria/widget-vista";
import { bajarBlob, excelDe, imagenDe } from "@/lib/mock-descargas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useT } from "@/lib/i18n";
import {
  bajarArchivo, esMio, guardarTablero, indicadorDe, MITROL, nombreDuenio, puedeVer, SIN_FILTROS, tiempoDe, useReporteria,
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
  useVolverAlPunto();
  const [compartir, setCompartir] = useState(false);
  const [wallboard, setWallboard] = useState(false);
  const abrirInteraccion = useAbrirInteraccion();
  const { avisar, nodo } = useAviso();
  const mio = esMio(tablero);
  const hayVivo = tablero.widgets.some((w) => indicadorDe(w.indicador).vivo);
  const seg = useSegundos(hayVivo);
  // Los filtros los maneja el tablero de Superset; la descarga usa los que tenga puestos.
  const filtros = () => filtrosDe(tablero.id);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        backHref="/reporteria"
        title={<span className="inline-flex items-center gap-2">{tablero.nombre}<BotonFavorito tablero={tablero} activo={favorito} /></span>}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {tablero.descripcion && <span>{tablero.descripcion}</span>}
            {tablero.duenio === MITROL ? <Badge variant="outline">{t("reporteria.sistema")}</Badge> : !mio && <span>{t("reporteria.tablero.de", { autor: nombreDuenio(tablero.duenio) })}</span>}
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
                <DropdownMenuItem onSelect={() => bajarArchivo(`${tablero.nombre}.csv`, tablero.widgets.map((w) => `${w.titulo}\r\n${aCsv(filasDeWidget(w, filtros(), seg, t))}`).join("\r\n\r\n"))}>{t("reporteria.acc.csv")}</DropdownMenuItem>
                {/* Una hoja por gráfico. */}
                <DropdownMenuItem onSelect={() => bajarBlob(`${tablero.nombre}.xlsx`, excelDe(tablero.widgets.map((w) => ({ nombre: w.titulo || t(`reporteria.ind.${w.indicador}`), filas: filasDeWidget(w, filtros(), seg, t) }))))}>{t("reporteria.acc.excel")}</DropdownMenuItem>
                {/* MOCK: usa la impresión del navegador. REAL: descarga el PDF. */}
                <DropdownMenuItem onSelect={() => setTimeout(() => window.print(), 200)}>{t("reporteria.acc.pdf")}</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => {
                  const tab = document.querySelector<HTMLIFrameElement>("[data-testid=superset-embebido] iframe")?.contentDocument?.querySelector<HTMLElement>("[data-testid=superset]");
                  if (tab) imagenDe(tab).then((b) => bajarBlob(`${tablero.nombre}.png`, b), () => avisar(t("reporteria.ss.sinImagen")));
                }}>{t("reporteria.acc.imagen")}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {mio && <Button variant="outline" onClick={() => setCompartir(true)}><Share2 />{t("reporteria.acc.compartir")}</Button>}
            <Button variant={mio ? "outline" : "default"} asChild><Link href={`/reporteria/tableros/nuevo?base=${tablero.id}`}><Copy />{t("reporteria.acc.base")}</Link></Button>
            {mio && <Button asChild><Link href={`/reporteria/tableros/${tablero.id}/editar`}><Pencil />{t("reporteria.acc.editar")}</Link></Button>}
          </div>
        }
      />

      {/* El tablero es de Superset, embebido con su librería: Olimpo pone todo lo de arriba (ATLAS-1585, opción 2). */}
      <TableroEmbebido tableroId={tablero.id} abrir={abrirInteraccion} avisar={avisar} />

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
