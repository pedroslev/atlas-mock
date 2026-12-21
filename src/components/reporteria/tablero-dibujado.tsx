"use client";

// Un tablero dibujado por Olimpo (ATLAS-1585): filtros arriba, y números, gráficos y tablas sobre el fondo de Olimpo.
// Los gráficos se dibujan con Apache ECharts.
// MOCK: los datos son de ejemplo.
// REAL: cada widget pide su consulta al catálogo de argos-worker por la BFF.

import { useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight, Eye, MonitorPlay, MoreVertical, Search } from "lucide-react";
import type { EChartsOption } from "echarts";
import { AccionesAgente, type AbrirInteraccion } from "@/components/reporteria/acciones-agente";
import { colorDelTema, GraficoEcharts, imagenDelGrafico } from "@/components/reporteria/grafico-echarts";
import { interaccionesFiltradas } from "@/components/reporteria/detalle-interacciones";
import { aCsv, filasDeWidget } from "@/components/reporteria/widget-vista";
import { bajarBlob, excelDe, imagenDe } from "@/lib/mock-descargas";
import { ABRIR_EN_VENTANA, esAparte } from "@/lib/ventana";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useT, type TranslateFn } from "@/lib/i18n";
import { gruposTrabajo } from "@/lib/mock-data";
import { CLASIFICACIONES_USADAS, interacciones, nombreAgente, nombreCampania } from "@/lib/mock-interacciones";
import {
  agentesEnVivo, bajarArchivo, formatear, indicadorDe, MIS_CAMPANIAS, reloj, serieDe, SIN_DETALLE, SIN_FILTROS,
  type Filtros, type Punto, type Tablero, type Widget,
} from "@/lib/mock-reporteria";
import { enAuxiliar, lineaDeTiempo, TIPOS, tiposPorCampania, UMBRAL_INTERACCION } from "@/lib/mock-tableros-sistema";
import { cn } from "@/lib/utils";

/** El color de cada tipo de clasificación. */
const COLOR_TIPO: Record<(typeof TIPOS)[number], { variable: string; opacidad: number }> = {
  exitoso: { variable: "--success", opacidad: 1 },
  noExitoso: { variable: "--warning", opacidad: 1 },
  noEfectivo: { variable: "--muted-foreground", opacidad: 0.45 },
  neutro: { variable: "--border", opacidad: 1 },
};
const CAMPO = "h-8 w-full rounded border border-input bg-card px-2 text-sm text-foreground outline-none focus:border-primary";
/** Cuántas columnas ocupa cada widget según su ancho. */
const ANCHO: Record<Widget["ancho"], string> = { 1: "col-span-2 md:col-span-1", 2: "col-span-2", 4: "col-span-2 md:col-span-full" };
/** Un tablero en vivo vuelve a pedir sus datos cada tantos segundos. */
const REFRESCO = 10;

export function TableroDibujado({ tablero, filtros, setFiltros, seg, abrir, avisar }: {
  tablero: Tablero; filtros: Filtros; setFiltros: (f: Filtros) => void; seg: number; abrir: AbrirInteraccion; avisar: (texto: string) => void;
}) {
  const t = useT();
  const hayVivo = tablero.widgets.some((w) => indicadorDe(w.indicador).vivo);
  const segDatos = Math.floor(seg / REFRESCO) * REFRESCO;
  return (
    <div className="flex min-h-96 flex-col gap-4 text-foreground" data-testid="tablero-dibujado">
      <BarraDeFiltros tablero={tablero} filtros={filtros} setFiltros={setFiltros} />
      <div className="flex min-w-0 flex-col gap-3">
        {hayVivo && (
          <p className="self-end text-xs text-muted-foreground" data-testid="ss-refresco">
            {t("reporteria.ss.refresco", { n: REFRESCO, hace: seg - segDatos })}
          </p>
        )}
        {tablero.widgets.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">{t("reporteria.tablero.vacio")}</p>}
        {/* Los números de arriba van en una sola fila, sean cuatro o cinco. */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-(--columnas)" style={{ "--columnas": `repeat(${Math.max(4, tablero.widgets.filter((w) => w.forma === "numero").length)}, minmax(0, 1fr))` } as CSSProperties}>
          {tablero.widgets.map((w) => (
            <Grafico key={w.id} w={w} f={filtros} seg={segDatos} abrir={abrir} avisar={avisar} t={t} />
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Filtros ---------------------------------------------------------

// Qué filtros tiene cada tablero: los de sus gráficos. Las sesiones son del agente, no de una campaña.
const DE_SESIONES = ["conectados", "tiempoConectado", "desconexiones", "lineaTiempo", "jornadas"];
const DE_RESULTADOS = ["exito", "clasificadas", "sinClasificar", "tiposPorCampania", "exitoPorAgente", "clasificaciones"];

/** Los filtros del tablero, en una fila arriba. */
function BarraDeFiltros({ tablero, filtros, setFiltros }: { tablero: Tablero; filtros: Filtros; setFiltros: (f: Filtros) => void }) {
  const t = useT();
  const [mas, setMas] = useState(false);
  // Se eligen y se aplican juntos.
  const [borrador, setBorrador] = useState(filtros);
  const ids = tablero.widgets.map((w) => w.indicador);
  const hay = (lista: string[]) => ids.some((x) => lista.includes(x));
  const hayHistorico = tablero.widgets.some((w) => !indicadorDe(w.indicador).vivo);
  const hayDetalle = ids.includes("detalle");
  const conCampania = ids.some((x) => !DE_SESIONES.includes(x));
  const conAgente = hayDetalle || hay(DE_SESIONES) || hay(DE_RESULTADOS);
  const conCanal = hayDetalle || hay(DE_RESULTADOS);
  const cambio = JSON.stringify(borrador) !== JSON.stringify(filtros);
  const d = borrador.detalle;
  const detalle = (clave: keyof Filtros["detalle"]) => (v: string) => setBorrador({ ...borrador, detalle: { ...d, [clave]: v } });
  const agentes = (hayDetalle ? [...new Set(interacciones.filter((i) => i.fase === "terminada").map((i) => i.agenteId))] : agentesEnVivo(0, SIN_FILTROS).map((a) => a.id))
    .map((id) => ({ id, nombre: nombreAgente(id) }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
  const enMas = [d.id, d.sentido, d.pantalla, d.desde, d.hasta].filter(Boolean).length;

  return (
    <div className="relative flex flex-wrap items-end gap-3 rounded border border-border bg-card px-4 py-3" role="group" aria-label={t("reporteria.ss.filtros")} data-testid="ss-filtros">
      {hayHistorico && (
        <Campo rotulo={t("reporteria.filtro.periodo")}>
          <ConFlecha>
            <select className={DESPLEGABLE} value={borrador.dias} onChange={(e) => setBorrador({ ...borrador, dias: Number(e.target.value) })} data-testid="ss-dias">
              {[1, 7, 14, 30].map((n) => <option key={n} value={n}>{n === 1 ? t("reporteria.ss.hoy") : t("reporteria.filtro.dias", { n })}</option>)}
            </select>
          </ConFlecha>
        </Campo>
      )}
      {hayDetalle && (
        <Campo rotulo={t("reporteria.detalle.buscar")}>
          <input className={CAMPO} value={d.buscar} onChange={(e) => detalle("buscar")(e.target.value)} data-testid="ss-buscar" />
        </Campo>
      )}
      {conCampania && (
        <Campo rotulo={t("reporteria.filtro.campaniaAria")}>
          <Lista valor={borrador.campania} onChange={(campania) => setBorrador({ ...borrador, campania })} opciones={MIS_CAMPANIAS} todos={t("reporteria.ss.todas")} />
        </Campo>
      )}
      <Campo rotulo={t("reporteria.filtro.grupoAria")}>
        <Lista valor={borrador.grupo} onChange={(grupo) => setBorrador({ ...borrador, grupo })} opciones={gruposTrabajo.slice(0, 2)} todos={t("reporteria.ss.todos")} />
      </Campo>
      {conAgente && <Campo rotulo={t("reporteria.tabla.agente")}><Lista valor={d.agente} onChange={detalle("agente")} opciones={agentes} todos={t("reporteria.ss.todos")} /></Campo>}
      {conCanal && (
        <Campo rotulo={t("reporteria.tabla.canal")}>
          <Lista valor={d.canal} onChange={detalle("canal")} opciones={["llamada", "webcall", "videollamada", "chat"].map((c) => ({ id: c, nombre: t(`reporteria.int.canal.${c}`) }))} todos={t("reporteria.ss.todos")} />
        </Campo>
      )}
      {hayDetalle && <Campo rotulo={t("reporteria.tabla.clasificacion")}><Lista valor={d.clasificacion} onChange={detalle("clasificacion")} opciones={CLASIFICACIONES_USADAS.map((c) => ({ id: c, nombre: c }))} todas={t("reporteria.ss.todas")} /></Campo>}
      {hayDetalle && (
        <button type="button" onClick={() => setMas(!mas)} aria-expanded={mas} className="h-8 rounded px-2 text-sm text-primary hover:bg-muted" data-testid="ss-mas">
          {enMas ? t("reporteria.detalle.masN", { n: enMas }) : t("reporteria.detalle.mas")}
        </button>
      )}
      <div className="ml-auto flex items-center gap-2">
        <button type="button" onClick={() => setBorrador({ ...borrador, campania: "", grupo: "", detalle: SIN_DETALLE })} className="h-8 rounded px-3 text-sm text-primary hover:bg-muted">{t("reporteria.ss.borrar")}</button>
        <button type="button" disabled={!cambio} onClick={() => setFiltros(borrador)} className="h-8 rounded bg-primary px-3 text-sm font-medium text-white hover:bg-primary/90 disabled:bg-muted-foreground/40" data-testid="ss-aplicar">{t("reporteria.ss.aplicar")}</button>
      </div>
      {mas && (
        <div className="absolute top-full left-0 z-20 mt-1 grid w-full max-w-2xl grid-cols-2 gap-3 rounded border border-border bg-card p-4 shadow-md sm:grid-cols-3" data-testid="ss-mas-panel">
          <Campo rotulo={t("reporteria.detalle.id")}><input className={CAMPO} value={d.id} onChange={(e) => detalle("id")(e.target.value)} placeholder="int-0990" /></Campo>
          <Campo rotulo={t("reporteria.detalle.sentido")}>
            <Lista valor={d.sentido} onChange={detalle("sentido")} opciones={["entrante", "saliente"].map((x) => ({ id: x, nombre: t(`reporteria.int.sentido.${x}`) }))} todos={t("reporteria.detalle.cualquiera")} />
          </Campo>
          <Campo rotulo={t("reporteria.detalle.pantalla")}>
            <Lista valor={d.pantalla} onChange={detalle("pantalla")} opciones={[{ id: "si", nombre: t("reporteria.detalle.si") }, { id: "no", nombre: t("reporteria.detalle.no") }]} todos={t("reporteria.detalle.cualquiera")} />
          </Campo>
          <Campo rotulo={`${t("reporteria.detalle.duracion")}: ${t("reporteria.detalle.desde").toLowerCase()}`}><input type="number" min={0} className={CAMPO} value={d.desde} onChange={(e) => detalle("desde")(e.target.value)} /></Campo>
          <Campo rotulo={`${t("reporteria.detalle.duracion")}: ${t("reporteria.detalle.hasta").toLowerCase()}`}><input type="number" min={0} className={CAMPO} value={d.hasta} onChange={(e) => detalle("hasta")(e.target.value)} /></Campo>
        </div>
      )}
    </div>
  );
}

function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <label className="flex w-44 flex-col gap-1.5">
      <span className="text-xs font-semibold text-muted-foreground">{rotulo}</span>
      {children}
    </label>
  );
}

// La flecha del navegador queda pegada al borde: va una propia, con su margen.
const DESPLEGABLE = cn(CAMPO, "appearance-none truncate pr-8");
function ConFlecha({ children }: { children: ReactNode }) {
  return (
    <span className="relative block">
      {children}
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground/60" />
    </span>
  );
}

function Lista({ valor, onChange, opciones, todos, todas }: { valor: string; onChange: (v: string) => void; opciones: { id: string; nombre: string }[]; todos?: string; todas?: string }) {
  return (
    <ConFlecha>
      <select className={DESPLEGABLE} value={valor} onChange={(e) => onChange(e.target.value)}>
        <option value="">{todos ?? todas}</option>
        {opciones.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}
      </select>
    </ConFlecha>
  );
}

// --- Gráficos ----------------------------------------------------------------

function Grafico({ w, f, seg, abrir, avisar, t }: { w: Widget; f: Filtros; seg: number; abrir: AbrirInteraccion; avisar: (texto: string) => void; t: TranslateFn }) {
  const [comoTabla, setComoTabla] = useState(false);
  const caja = useRef<HTMLElement>(null);
  const titulo = w.titulo || t(`reporteria.ind.${w.indicador}`);
  const grafico = w.forma !== "tabla" && w.forma !== "numero";
  return (
    <section ref={caja} aria-label={titulo} className={cn("flex min-w-0 flex-col gap-3 rounded border border-border bg-card p-4", ANCHO[w.ancho])} data-testid={`widget-${w.id}`}>
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-sm font-semibold">{titulo}</h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" data-sin-foto className="-mt-0.5 -mr-1 rounded p-0.5 text-muted-foreground hover:bg-muted" aria-label={t("reporteria.widget.menu", { nombre: titulo })}><MoreVertical className="size-4" /></button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-max">
            {grafico && <DropdownMenuItem onSelect={() => setComoTabla((v) => !v)}>{t(comoTabla ? "reporteria.widget.verGrafico" : "reporteria.widget.verTabla")}</DropdownMenuItem>}
            {/* El menú «Descargar» de cada gráfico. */}
            <DropdownMenuItem onSelect={() => bajarArchivo(`${titulo}.csv`, aCsv(filasDeWidget(w, f, seg, t)))}>{t("reporteria.ss.exportar")}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => bajarBlob(`${titulo}.xlsx`, excelDe([{ nombre: titulo, filas: filasDeWidget(w, f, seg, t) }]))}>{t("reporteria.ss.excel")}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => {
              if (!caja.current) return;
              // Un gráfico se baja con la imagen que arma ECharts; un número o una tabla, con la foto del widget.
              const png = imagenDelGrafico(caja.current);
              if (png) fetch(png).then((r) => r.blob()).then((b) => bajarBlob(`${titulo}.png`, b));
              else imagenDe(caja.current).then((b) => bajarBlob(`${titulo}.png`, b), () => avisar(t("reporteria.ss.sinImagen")));
            }}>{t("reporteria.ss.imagen")}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {comoTabla ? <TablaDeFilas filas={filasDeWidget(w, f, seg, t)} /> : <Cuerpo w={w} f={f} seg={seg} abrir={abrir} avisar={avisar} t={t} />}
    </section>
  );
}

function Cuerpo({ w, f, seg, abrir, avisar, t }: { w: Widget; f: Filtros; seg: number; abrir: AbrirInteraccion; avisar: (texto: string) => void; t: TranslateFn }) {
  const { unidad, vivo } = indicadorDe(w.indicador);
  if (w.indicador === "detalle") return <TablaDeInteracciones f={f} abrir={abrir} t={t} />;
  if (w.indicador === "agentes") return <TablaDeAgentes f={f} seg={seg} abrir={abrir} avisar={avisar} t={t} />;
  if (w.indicador === "enCurso" && w.forma === "tabla") return <TablaEnCurso f={f} seg={seg} abrir={abrir} t={t} />;
  if (w.forma === "lineaTiempo") return <LineaDeTiempo f={f} t={t} />;
  if (w.forma === "apiladas") return <Apiladas f={f} t={t} />;
  if (w.forma === "tabla") return <TablaDeFilas filas={filasDeWidget(w, f, seg, t)} />;
  const puntos = serieDe(w, f, seg);
  if (w.forma === "numero") {
    // Debajo del número, el período o, en un auxiliar, cuántos hay en cada motivo.
    const filas = w.indicador === "enAuxiliar" ? agentesEnVivo(seg, f).filter((a) => enAuxiliar(a.estado)) : [];
    const motivos = [...new Set(filas.map((a) => a.estado))].map((e) => `${t(`reporteria.estado.${e}`)} ${filas.filter((a) => a.estado === e).length}`).join(" · ");
    return (
      <div className="flex flex-col gap-1">
        <p className="text-[2.5rem] leading-none font-semibold tabular-nums">{formatear(puntos[0]?.valor ?? 0, unidad)}</p>
        <p className="text-xs text-muted-foreground">{motivos || (vivo ? t("reporteria.ss.ahora") : f.dias === 1 ? t("reporteria.ss.hoy") : t("reporteria.widget.dias", { n: f.dias }))}</p>
      </div>
    );
  }
  if (w.forma === "linea") return <Linea puntos={puntos} porcentaje={unidad === "porcentaje"} />;
  return <Barras puntos={puntos} formato={(v) => formatear(v, unidad)} />;
}

function Barras({ puntos, formato }: { puntos: Punto[]; formato: (v: number) => string }) {
  const opcion = useMemo<EChartsOption>(() => ({
    legend: { show: false },
    grid: { left: 24, right: 56, top: 4, bottom: 4, containLabel: true },
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, valueFormatter: (v) => formato(Number(v)) },
    xAxis: { type: "value", show: false },
    yAxis: { type: "category", inverse: true, data: puntos.map((p) => p.clave), axisTick: { show: false } },
    series: [{ type: "bar", data: puntos.map((p) => p.valor), barMaxWidth: 16, label: { show: true, position: "right", formatter: (x) => formato(Number(x.value)) } }],
  }), [puntos, formato]);
  return <GraficoEcharts opcion={opcion} alto={Math.max(120, puntos.length * 28)} etiqueta={puntos.map((p) => `${p.clave}: ${formato(p.valor)}`).join(", ")} />;
}

function Linea({ puntos, porcentaje }: { puntos: Punto[]; porcentaje: boolean }) {
  const dia = (clave: string) => `${clave.slice(8, 10)}/${clave.slice(5, 7)}`;
  const opcion = useMemo<EChartsOption>(() => ({
    legend: { show: false },
    tooltip: { trigger: "axis", valueFormatter: (v) => `${v}${porcentaje ? " %" : ""}` },
    xAxis: { type: "category", boundaryGap: false, data: puntos.map((p) => dia(p.clave)), splitLine: { show: false } },
    yAxis: { type: "value", max: porcentaje ? 100 : undefined, splitNumber: 2, axisLabel: { formatter: porcentaje ? "{value}%" : "{value}" } },
    series: [{ type: "line", data: puntos.map((p) => p.valor), symbolSize: 6, lineStyle: { width: 2 } }],
  }), [puntos, porcentaje]);
  return <GraficoEcharts opcion={opcion} alto={200} etiqueta={puntos.map((p) => `${dia(p.clave)}: ${p.valor}${porcentaje ? " %" : ""}`).join(", ")} />;
}

/** Una barra por campaña con los cuatro tipos de clasificación, en porcentaje: se comparan de un vistazo. */
function Apiladas({ f, t }: { f: Filtros; t: TranslateFn }) {
  const filas = tiposPorCampania(f);
  const opcion = useMemo<EChartsOption>(() => {
    const totales = filas.map((x) => x.tipos.reduce((a, b) => a + b, 0) || 1);
    return {
      grid: { left: 24, right: 16, top: 32, bottom: 4, containLabel: true },
      tooltip: { trigger: "item", formatter: (x) => { const d = x as { seriesName: string; name: string; dataIndex: number; value: number; seriesIndex: number }; return `${d.name}<br/>${d.seriesName}: ${filas[d.dataIndex].tipos[d.seriesIndex]} (${d.value} %)`; } },
      xAxis: { type: "value", max: 100, show: false },
      yAxis: { type: "category", inverse: true, data: filas.map((x) => x.clave), axisTick: { show: false } },
      series: TIPOS.map((tipo, k) => ({
        type: "bar" as const,
        name: t(`reporteria.res.tipo.${tipo}`),
        stack: "total",
        barMaxWidth: 20,
        itemStyle: { color: colorDelTema(COLOR_TIPO[tipo].variable), opacity: COLOR_TIPO[tipo].opacidad },
        label: { show: true, formatter: (x: { value: unknown }) => (Number(x.value) >= 12 ? `${x.value}%` : ""), color: colorDelTema("--foreground"), fontSize: 10 },
        data: filas.map((x, i) => Math.round((x.tipos[k] / totales[i]) * 100)),
      })),
    };
  }, [filas, t]);
  return <GraficoEcharts opcion={opcion} alto={40 + filas.length * 34} etiqueta={filas.map((x) => x.clave).join(", ")} />;
}

/** Hoy: cuándo estuvo conectado cada agente. Se ve de un golpe quién llegó tarde, quién se fue antes y a quién se le cortó. */
function LineaDeTiempo({ f, t }: { f: Filtros; t: TranslateFn }) {
  const filas = lineaDeTiempo(f);
  const ahora = new Date().getHours() * 60 + new Date().getMinutes();
  const desde = 7 * 60;
  const hasta = Math.min(24 * 60, Math.max(20 * 60, Math.ceil((ahora + 30) / 60) * 60));
  const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const opcion = useMemo<EChartsOption>(() => {
    const rojo = colorDelTema("--destructive");
    // Cada tramo es [fila, desde, hasta, texto]; el que sigue abierto termina ahora.
    const tramos = filas.flatMap((x, fila) => x.tramos.map((tr) => [fila, tr.desde, tr.hasta ?? ahora, `${x.agente}: ${hhmm(tr.desde)} a ${tr.hasta === null ? t("reporteria.sesion.abierta").toLowerCase() : hhmm(tr.hasta)}${tr.fin ? ` · ${t(`reporteria.sesion.motivo.${tr.fin}`)}` : ""}`]));
    const cortes = filas.flatMap((x, fila) => x.tramos.filter((tr) => tr.fin === "desconexion" && tr.hasta !== null).map((tr) => [tr.hasta as number, fila]));
    return {
      grid: { left: 24, right: 16, top: 32, bottom: 4, containLabel: true },
      tooltip: { trigger: "item", formatter: (x) => { const d = x as { seriesIndex: number; value: (string | number)[] }; return d.seriesIndex === 0 ? String(d.value[3]) : t("reporteria.sesion.motivo.desconexion"); } },
      xAxis: { type: "value", position: "top", min: desde, max: hasta, interval: 120, axisLabel: { formatter: (m: number) => `${String(m / 60).padStart(2, "0")}h` } },
      yAxis: { type: "category", inverse: true, data: filas.map((x) => x.agente), axisTick: { show: false }, splitLine: { show: false } },
      series: [
        {
          type: "custom",
          name: t("reporteria.ss.conectado"),
          encode: { x: [1, 2], y: 0 },
          data: tramos,
          // Una barra por sesión, del inicio al fin, en la fila del agente.
          renderItem: (_p, api) => {
            const ini = api.coord([api.value(1), api.value(0)]);
            const fin = api.coord([api.value(2), api.value(0)]);
            const alto = (api.size?.([0, 1]) as number[])[1] * 0.6;
            return { type: "rect", shape: { x: ini[0], y: ini[1] - alto / 2, width: Math.max(1, fin[0] - ini[0]), height: alto }, style: { fill: colorDelTema("--primary") } };
          },
        },
        { type: "scatter", name: t("reporteria.sesion.motivo.desconexion"), data: cortes, symbolSize: 10, itemStyle: { color: rojo, borderColor: "#fff", borderWidth: 2 }, z: 3,
          markLine: { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: rojo, type: "solid", width: 1 }, data: [{ xAxis: ahora, name: t("reporteria.ss.ahora") }] } },
      ],
    };
  }, [filas, ahora, desde, hasta, t]);
  return <GraficoEcharts opcion={opcion} alto={48 + filas.length * 26} etiqueta={filas.map((x) => x.agente).join(", ")} />;
}

// --- Tablas ------------------------------------------------------------------

type Celda = string | number;
type Fila = { valores: Celda[]; antes?: ReactNode; despues?: ReactNode; alerta?: number[]; clave?: string };

/** Una tabla: buscador, cantidad, orden por columna y páginas. */
function Tabla({ cabecera, filas, antes, despues, t }: { cabecera: string[]; filas: Fila[]; antes?: string; despues?: string; t: TranslateFn }) {
  const [buscar, setBuscar] = useState("");
  const [orden, setOrden] = useState<{ col: number; asc: boolean } | null>(null);
  const [pagina, setPagina] = useState(0);
  const POR_PAGINA = 10;
  const vistas = useMemo(() => {
    const q = buscar.trim().toLowerCase();
    const xs = filas.filter((x) => !q || x.valores.join(" ").toLowerCase().includes(q));
    if (!orden) return xs;
    return [...xs].sort((a, b) => {
      const [va, vb] = [a.valores[orden.col], b.valores[orden.col]];
      const c = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), "es", { numeric: true });
      return orden.asc ? c : -c;
    });
  }, [filas, buscar, orden]);
  const paginas = Math.max(1, Math.ceil(vistas.length / POR_PAGINA));
  const p = Math.min(pagina, paginas - 1);
  return (
    <div className="flex min-w-0 flex-col gap-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground">{t("reporteria.ss.registros", { n: vistas.length })}</span>
        <label className="flex h-7 items-center gap-1.5 rounded border border-input px-2 focus-within:border-primary">
          <Search aria-hidden className="size-3.5 text-muted-foreground" />
          <input value={buscar} onChange={(e) => { setBuscar(e.target.value); setPagina(0); }} placeholder={t("reporteria.ss.buscar")} aria-label={t("reporteria.ss.buscar")} className="w-32 bg-transparent outline-none" />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-border text-left">
              {antes !== undefined && <th className="px-2 py-2 font-semibold"><span className="sr-only">{antes}</span></th>}
              {cabecera.map((c, k) => {
                const Icono = orden?.col === k ? (orden.asc ? ArrowUp : ArrowDown) : ArrowUpDown;
                const numerica = typeof filas[0]?.valores[k] === "number";
                return (
                  <th key={c} className={cn("px-2 py-2 font-semibold whitespace-nowrap", numerica && "text-right")} aria-sort={orden?.col === k ? (orden.asc ? "ascending" : "descending") : undefined}>
                    <button type="button" onClick={() => setOrden(orden?.col === k ? { col: k, asc: !orden.asc } : { col: k, asc: true })} className="inline-flex items-center gap-1 hover:text-primary">
                      {c}<Icono aria-hidden className={cn("size-3", orden?.col !== k && "text-muted-foreground/60")} />
                    </button>
                  </th>
                );
              })}
              {despues !== undefined && <th className="px-2 py-2 text-right font-semibold">{despues}</th>}
            </tr>
          </thead>
          <tbody>
            {vistas.slice(p * POR_PAGINA, (p + 1) * POR_PAGINA).map((x, n) => (
              <tr key={x.clave ?? n} className="border-b border-border hover:bg-muted/50">
                {antes !== undefined && <td className="px-2 py-1.5 whitespace-nowrap">{x.antes}</td>}
                {x.valores.map((v, k) => (
                  <td key={k} className={cn("px-2 py-1.5 whitespace-nowrap tabular-nums", typeof v === "number" && "text-right", x.alerta?.includes(k) && "font-semibold text-destructive")}>{v}</td>
                ))}
                {despues !== undefined && <td className="px-2 py-1.5 text-right whitespace-nowrap">{x.despues}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {paginas > 1 && (
        <div className="flex items-center justify-end gap-1">
          <button type="button" disabled={p === 0} onClick={() => setPagina(p - 1)} className="rounded p-1 hover:bg-muted disabled:text-muted-foreground/60" aria-label={t("reporteria.detalle.anterior")}><ChevronLeft className="size-3.5" /></button>
          {Array.from({ length: paginas }, (_x, k) => (
            <button key={k} type="button" onClick={() => setPagina(k)} aria-current={k === p || undefined} className={cn("min-w-6 rounded px-1.5 py-0.5", k === p ? "bg-primary text-white" : "hover:bg-muted")}>{k + 1}</button>
          ))}
          <button type="button" disabled={p === paginas - 1} onClick={() => setPagina(p + 1)} className="rounded p-1 hover:bg-muted disabled:text-muted-foreground/60" aria-label={t("reporteria.detalle.siguiente")}><ChevronRight className="size-3.5" /></button>
        </div>
      )}
    </div>
  );
}

const TablaDeFilas = ({ filas }: { filas: Celda[][] }) => {
  const t = useT();
  const [cabecera, ...resto] = filas;
  return <Tabla cabecera={cabecera.map(String)} filas={resto.map((valores) => ({ valores }))} t={t} />;
};

/** Un ícono que es un link de la tabla. El nombre, al pasar el mouse. */
// Un link de verdad: con Ctrl+clic o la ruedita va en otra pestaña, a pantalla completa. Lo abre Olimpo, no el tablero.
const Link = ({ id, abrir, children, titulo, testid }: { id: string; abrir: AbrirInteraccion; children: ReactNode; titulo: string; testid?: string }) => {
  const ir = (e: MouseEvent) => {
    e.preventDefault();
    abrir(id, esAparte(e));
  };
  return (
    <a href={`${ABRIR_EN_VENTANA}${id}`} onClick={ir} onAuxClick={(e) => e.button === 1 && ir(e)} title={titulo} aria-label={titulo} className="inline-flex rounded p-1 text-primary/80 hover:bg-primary/10 [&_svg]:size-4" data-testid={testid}>{children}</a>
  );
};

/** Buscar una interacción: Ver detalle la abre en Olimpo, en la misma pestaña. */
function TablaDeInteracciones({ f, abrir, t }: { f: Filtros; abrir: AbrirInteraccion; t: TranslateFn }) {
  const filas = interaccionesFiltradas(f).map((i): Fila => ({
    clave: i.id,
    antes: <Link id={i.id} abrir={abrir} titulo={t("reporteria.detalle.ver")} testid={`abrir-${i.id}`}><Eye /></Link>,
    valores: [`${i.inicio.slice(8, 10)}/${i.inicio.slice(5, 7)} ${i.inicio.slice(11, 16)}`, i.cliente, t(`reporteria.int.canal.${i.canal}`), nombreCampania(i.campaniaId), nombreAgente(i.agenteId), i.clasificacion ?? "", reloj(i.duracion), i.marcas.length],
  }));
  const cabecera = [t("reporteria.tabla.inicio"), t("reporteria.tabla.cliente"), t("reporteria.tabla.canal"), t("reporteria.tabla.campania"), t("reporteria.tabla.agente"), t("reporteria.tabla.clasificacion"), t("reporteria.tabla.duracion"), t("reporteria.int.marcasCorto")];
  return <Tabla cabecera={cabecera} filas={filas} antes={t("reporteria.detalle.ver")} t={t} />;
}

/** Los agentes, por más tiempo en el estado. Las acciones abren Olimpo. */
function TablaDeAgentes({ f, seg, abrir, avisar, t }: { f: Filtros; seg: number; abrir: AbrirInteraccion; avisar: (texto: string) => void; t: TranslateFn }) {
  const agentes = [...agentesEnVivo(seg, f)].sort((x, y) => y.segundos - x.segundos);
  const filas = agentes.map((a): Fila => ({
    clave: a.id,
    // En auxiliar se ve el motivo, que ya dice que es un auxiliar.
    valores: [a.nombre, t(`reporteria.estado.${a.estado}`), reloj(a.segundos), a.enCurso.length, nombreCampania(a.campaniaId)],
    despues: <AccionesAgente agente={a} avisar={avisar} abrir={abrir} comoLinks />,
  }));
  return <Tabla cabecera={[t("reporteria.tabla.agente"), t("reporteria.tabla.estado"), t("reporteria.ss.enElEstado"), t("reporteria.tabla.atendiendo"), t("reporteria.tabla.campania")]} filas={filas} despues={t("reporteria.tabla.acciones")} t={t} />;
}

/** Las interacciones en curso, de la más larga a la más corta. */
function TablaEnCurso({ f, seg, abrir, t }: { f: Filtros; seg: number; abrir: AbrirInteraccion; t: TranslateFn }) {
  const filas = agentesEnVivo(seg, f)
    .flatMap((a) => a.enCurso.map((i) => ({ a, i })))
    .sort((x, y) => y.i.duracion - x.i.duracion)
    .map(({ a, i }): Fila => ({
      clave: i.id,
      valores: [i.cliente, t(`reporteria.int.canal.${i.canal}`), a.nombre, reloj(i.duracion + seg), nombreCampania(i.campaniaId)],
      alerta: i.duracion + seg >= UMBRAL_INTERACCION ? [3] : [],
      despues: a.yo ? null : <Link id={i.id} abrir={abrir} titulo={t("reporteria.sup.monitorear")} testid={`monitorear-${i.id}`}><MonitorPlay /></Link>,
    }));
  return <Tabla cabecera={[t("reporteria.tabla.cliente"), t("reporteria.tabla.canal"), t("reporteria.tabla.agente"), t("reporteria.tabla.tiempo"), t("reporteria.tabla.campania")]} filas={filas} despues={t("reporteria.tabla.acciones")} t={t} />;
}
