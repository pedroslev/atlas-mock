"use client";

// Ver un tablero de sistema: se mira, se filtra, se marca como favorito y se descarga.
// Wallboard, usar como base, compartir y editar quedan para la Fase 2 (rama ATLAS-1585-reporteria-completa).

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { BotonFavorito } from "@/components/reporteria/boton-favorito";
import { useAviso, useMontado, useSegundos } from "@/components/reporteria/comunes";
import { useAbrirInteraccion, useVolverAlPunto } from "@/components/reporteria/interaccion-vista";
import { NoEsta } from "@/components/reporteria/no-esta";
import { TableroDibujado } from "@/components/reporteria/tablero-dibujado";
import { aCsv, filasDeWidget, TiempoBadge } from "@/components/reporteria/widget-vista";
import { bajarBlob, excelDe, imagenDe } from "@/lib/mock-descargas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useT } from "@/lib/i18n";
import {
  bajarArchivo, indicadorDe, MITROL, puedeVer, SIN_FILTROS, tiempoDe, useReporteria,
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
  const abrirInteraccion = useAbrirInteraccion();
  const { avisar, nodo } = useAviso();
  const hayVivo = tablero.widgets.some((w) => indicadorDe(w.indicador).vivo);
  const seg = useSegundos(hayVivo);
  // Los filtros de la pestaña: la descarga usa los que estén puestos.
  const [filtros, ponerFiltros] = useState<Filtros>(() => filtrosDe(tablero.id));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        backHref="/reporteria"
        title={<span className="inline-flex items-center gap-2">{tablero.nombre}<BotonFavorito tablero={tablero} activo={favorito} /></span>}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {tablero.descripcion && <span>{tablero.descripcion}</span>}
            {tablero.duenio === MITROL && <Badge variant="outline">{t("reporteria.sistema")}</Badge>}
            <TiempoBadge tiempo={tiempoDe(tablero)} />
          </span>
        }
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="outline" disabled={tablero.widgets.length === 0}>{t("reporteria.acc.descargar")}<ChevronDown /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-max">
                <DropdownMenuItem onSelect={() => bajarArchivo(`${tablero.nombre}.csv`, tablero.widgets.map((w) => `${w.titulo}\r\n${aCsv(filasDeWidget(w, filtros, seg, t))}`).join("\r\n\r\n"))}>{t("reporteria.acc.csv")}</DropdownMenuItem>
                {/* Una hoja por gráfico. */}
                <DropdownMenuItem onSelect={() => bajarBlob(`${tablero.nombre}.xlsx`, excelDe(tablero.widgets.map((w) => ({ nombre: w.titulo || t(`reporteria.ind.${w.indicador}`), filas: filasDeWidget(w, filtros, seg, t) }))))}>{t("reporteria.acc.excel")}</DropdownMenuItem>
                {/* MOCK: usa la impresión del navegador. REAL: descarga el PDF. */}
                <DropdownMenuItem onSelect={() => setTimeout(() => window.print(), 200)}>{t("reporteria.acc.pdf")}</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => {
                  const tab = document.querySelector<HTMLElement>("[data-testid=tablero-dibujado]");
                  if (tab) imagenDe(tab).then((b) => bajarBlob(`${tablero.nombre}.png`, b), () => avisar(t("reporteria.ss.sinImagen")));
                }}>{t("reporteria.acc.imagen")}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />

      <TableroDibujado
        tablero={tablero}
          filtros={filtros}
          setFiltros={(f) => {
            window.sessionStorage.setItem(claveFiltros(tablero.id), JSON.stringify(f));
            ponerFiltros(f);
          }}
          seg={seg}
          abrir={abrirInteraccion}
          avisar={avisar}
        />

      {nodo}
    </div>
  );
}
