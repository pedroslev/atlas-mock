"use client";

// Un tablero de Superset embebido en Olimpo (ATLAS-1585, opción 2).
// No se ve como un recuadro: sin borde ni fondo propio, los gráficos quedan sobre el fondo de Olimpo
// (Superset deja ajustar el estilo de cada tablero). Olimpo pone el encabezado, la Biblioteca, los favoritos, compartir y el wallboard. Adentro, el
// tablero es de Superset: sus filtros, sus gráficos y sus tablas, en vivo o históricos.
// MOCK: imita el aspecto de un tablero de Superset 6 con sus filtros nativos. Lo dibuja el mock.
// REAL: lo dibuja Superset embebido. Los links de sus tablas (Ver detalle, Monitorear, Notificar,
// Cerrar sesión) le avisan a Olimpo qué abrir, y Olimpo lo abre en la misma pestaña. Antes de
// ejecutar una acción, Olimpo vuelve a controlar que la persona supervise a ese agente.

import { useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight, Eye, MonitorPlay, MoreVertical, Search } from "lucide-react";
import { AccionesAgente, type AbrirInteraccion } from "@/components/reporteria/acciones-agente";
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
import { atencionDe, enAuxiliar, lineaDeTiempo, TIPOS, tiposPorCampania, UMBRAL_INTERACCION } from "@/lib/mock-tableros-sistema";
import { cn } from "@/lib/utils";

/** Los colores de Superset, no los de Olimpo: así se ve un tablero embebido. */
const COLOR_TIPO: Record<(typeof TIPOS)[number], string> = { exitoso: "#5AC189", noExitoso: "#FF7F44", noEfectivo: "#A1A6BD", neutro: "#E0E0E0" };
const CAMPO = "h-8 w-full rounded border border-[#D9D9D9] bg-white px-2 text-sm text-[#323232] outline-none focus:border-[#20A7C9]";
/** El ancho que cuenta es el de la ventana embebida, más angosta que la pantalla. */
const ANCHO_EMBEBIDO: Record<Widget["ancho"], string> = { 1: "col-span-2 md:col-span-1", 2: "col-span-2", 4: "col-span-2 md:col-span-full" };
/** Superset vuelve a pedir los datos de un tablero en vivo cada tantos segundos. */
const REFRESCO = 10;

export function SupersetEmbebido({ tablero, filtros, setFiltros, seg, abrir, avisar }: {
  tablero: Tablero; filtros: Filtros; setFiltros: (f: Filtros) => void; seg: number; abrir: AbrirInteraccion; avisar: (texto: string) => void;
}) {
  const t = useT();
  const hayVivo = tablero.widgets.some((w) => indicadorDe(w.indicador).vivo);
  const segDatos = Math.floor(seg / REFRESCO) * REFRESCO;
  return (
    <div className="flex min-h-96 flex-col gap-4 text-[#323232]" data-testid="superset" style={{ fontFamily: "Inter, var(--font-sans), sans-serif" }}>
      <BarraDeFiltros tablero={tablero} filtros={filtros} setFiltros={setFiltros} />
      <div className="flex min-w-0 flex-col gap-3">
        {hayVivo && (
          <p className="self-end text-xs text-[#666666]" data-testid="ss-refresco">
            {t("reporteria.ss.refresco", { n: REFRESCO, hace: seg - segDatos })}
          </p>
        )}
        {tablero.widgets.length === 0 && <p className="py-10 text-center text-sm text-[#666666]">{t("reporteria.tablero.vacio")}</p>}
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

// --- Filtros nativos ---------------------------------------------------------

// Qué filtros tiene cada tablero: los de sus gráficos. Las sesiones son del agente, no de una campaña.
const DE_SESIONES = ["conectados", "tiempoConectado", "desconexiones", "lineaTiempo", "jornadas"];
const DE_RESULTADOS = ["exito", "clasificadas", "sinClasificar", "tiposPorCampania", "exitoPorAgente", "clasificaciones"];

/** Los filtros nativos de Superset, en una fila arriba del tablero. */
function BarraDeFiltros({ tablero, filtros, setFiltros }: { tablero: Tablero; filtros: Filtros; setFiltros: (f: Filtros) => void }) {
  const t = useT();
  const [mas, setMas] = useState(false);
  // Como en Superset: se eligen y se aplican juntos.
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
    <div className="relative flex flex-wrap items-end gap-3 rounded border border-[#E0E0E0] bg-white px-4 py-3" role="group" aria-label={t("reporteria.ss.filtros")} data-testid="ss-filtros">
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
        <button type="button" onClick={() => setMas(!mas)} aria-expanded={mas} className="h-8 rounded px-2 text-sm text-[#20A7C9] hover:bg-[#F0F0F0]" data-testid="ss-mas">
          {enMas ? t("reporteria.detalle.masN", { n: enMas }) : t("reporteria.detalle.mas")}
        </button>
      )}
      <div className="ml-auto flex items-center gap-2">
        <button type="button" onClick={() => setBorrador({ ...borrador, campania: "", grupo: "", detalle: SIN_DETALLE })} className="h-8 rounded px-3 text-sm text-[#20A7C9] hover:bg-[#F0F0F0]">{t("reporteria.ss.borrar")}</button>
        <button type="button" disabled={!cambio} onClick={() => setFiltros(borrador)} className="h-8 rounded bg-[#20A7C9] px-3 text-sm font-medium text-white hover:bg-[#1A85A0] disabled:bg-[#B2B2B2]" data-testid="ss-aplicar">{t("reporteria.ss.aplicar")}</button>
      </div>
      {mas && (
        <div className="absolute top-full left-0 z-20 mt-1 grid w-full max-w-2xl grid-cols-2 gap-3 rounded border border-[#E0E0E0] bg-white p-4 shadow-md sm:grid-cols-3" data-testid="ss-mas-panel">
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
      <span className="text-xs font-semibold text-[#666666]">{rotulo}</span>
      {children}
    </label>
  );
}

// La flecha del navegador queda pegada al borde: va una propia, con su margen, como en Superset.
const DESPLEGABLE = cn(CAMPO, "appearance-none truncate pr-8");
function ConFlecha({ children }: { children: ReactNode }) {
  return (
    <span className="relative block">
      {children}
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-[#B2B2B2]" />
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
    <section ref={caja} aria-label={titulo} className={cn("flex min-w-0 flex-col gap-3 rounded border border-[#E0E0E0] bg-white p-4", ANCHO_EMBEBIDO[w.ancho])} data-testid={`widget-${w.id}`}>
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-sm font-semibold">{titulo}</h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" data-sin-foto className="-mt-0.5 -mr-1 rounded p-0.5 text-[#666666] hover:bg-[#F0F0F0]" aria-label={t("reporteria.widget.menu", { nombre: titulo })}><MoreVertical className="size-4" /></button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-max">
            {grafico && <DropdownMenuItem onSelect={() => setComoTabla((v) => !v)}>{t(comoTabla ? "reporteria.widget.verGrafico" : "reporteria.widget.verTabla")}</DropdownMenuItem>}
            {/* Como el menú «Descargar» de un gráfico de Superset. */}
            <DropdownMenuItem onSelect={() => bajarArchivo(`${titulo}.csv`, aCsv(filasDeWidget(w, f, seg, t)))}>{t("reporteria.ss.exportar")}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => bajarBlob(`${titulo}.xlsx`, excelDe([{ nombre: titulo, filas: filasDeWidget(w, f, seg, t) }]))}>{t("reporteria.ss.excel")}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => caja.current && imagenDe(caja.current).then((b) => bajarBlob(`${titulo}.png`, b), () => avisar(t("reporteria.ss.sinImagen")))}>{t("reporteria.ss.imagen")}</DropdownMenuItem>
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
        <p className="text-xs text-[#666666]">{motivos || (vivo ? t("reporteria.ss.ahora") : f.dias === 1 ? t("reporteria.ss.hoy") : t("reporteria.widget.dias", { n: f.dias }))}</p>
      </div>
    );
  }
  if (w.forma === "linea") return <Linea puntos={puntos} porcentaje={unidad === "porcentaje"} />;
  return <Barras puntos={puntos} formato={(v) => formatear(v, unidad)} />;
}

function Barras({ puntos, formato }: { puntos: Punto[]; formato: (v: number) => string }) {
  const max = Math.max(1, ...puntos.map((p) => p.valor));
  return (
    <ul className="flex flex-col gap-2 text-xs">
      {puntos.map((p) => (
        <li key={p.clave} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-3" title={`${p.clave}: ${formato(p.valor)}`}>
          <span className="truncate">{p.clave}</span>
          <span className="h-4 bg-[#F0F0F0]"><span className="block h-full bg-[#20A7C9]" style={{ width: `${(p.valor / max) * 100}%` }} /></span>
          <span className="min-w-12 text-right tabular-nums">{formato(p.valor)}</span>
        </li>
      ))}
    </ul>
  );
}

function Linea({ puntos, porcentaje }: { puntos: Punto[]; porcentaje: boolean }) {
  const ancho = 520;
  const alto = 180;
  const m = { izq: 34, der: 8, arriba: 8, abajo: 22 };
  const tope = porcentaje ? 100 : Math.max(1, ...puntos.map((p) => p.valor));
  const x = (i: number) => m.izq + (i * (ancho - m.izq - m.der)) / Math.max(1, puntos.length - 1);
  const y = (v: number) => alto - m.abajo - (v / tope) * (alto - m.arriba - m.abajo);
  const cada = Math.ceil(puntos.length / 7);
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} className="h-auto w-full" role="img" aria-label={puntos.map((p) => `${p.clave.slice(8, 10)}/${p.clave.slice(5, 7)}: ${p.valor}${porcentaje ? " %" : ""}`).join(", ")}>
      {[0, 0.5, 1].map((k) => (
        <g key={k}>
          <line x1={m.izq} x2={ancho - m.der} y1={y(tope * k)} y2={y(tope * k)} stroke="#E0E0E0" />
          <text x={m.izq - 6} y={y(tope * k) + 4} textAnchor="end" fontSize="11" fill="#666666">{Math.round(tope * k)}{porcentaje ? "%" : ""}</text>
        </g>
      ))}
      <polyline fill="none" stroke="#20A7C9" strokeWidth="2" points={puntos.map((p, i) => `${x(i)},${y(p.valor)}`).join(" ")} />
      {puntos.map((p, i) => <circle key={p.clave} cx={x(i)} cy={y(p.valor)} r="3" fill="#20A7C9"><title>{`${p.clave.slice(8, 10)}/${p.clave.slice(5, 7)}: ${p.valor}${porcentaje ? " %" : ""}`}</title></circle>)}
      {puntos.map((p, i) => (i % cada === 0 || i === puntos.length - 1 ? <text key={`t${p.clave}`} x={x(i)} y={alto - 6} textAnchor="middle" fontSize="11" fill="#666666">{p.clave.slice(8, 10)}/{p.clave.slice(5, 7)}</text> : null))}
    </svg>
  );
}

/** Una barra por campaña con los cuatro tipos de clasificación: se comparan de un vistazo. */
function Apiladas({ f, t }: { f: Filtros; t: TranslateFn }) {
  const filas = tiposPorCampania(f);
  return (
    <div className="flex flex-col gap-3 text-xs">
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {TIPOS.map((x) => <li key={x} className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full" style={{ background: COLOR_TIPO[x] }} />{t(`reporteria.res.tipo.${x}`)}</li>)}
      </ul>
      <ul className="flex flex-col gap-2.5">
        {filas.map((x) => {
          const total = x.tipos.reduce((a, b) => a + b, 0) || 1;
          return (
            <li key={x.clave} className="grid grid-cols-[minmax(0,2fr)_minmax(0,4fr)] items-center gap-3">
              <span className="truncate">{x.clave}</span>
              <span className="flex h-5 overflow-hidden">
                {x.tipos.map((v, k) => v > 0 && (
                  <span key={TIPOS[k]} className="flex h-full items-center justify-center text-[0.65rem] text-[#323232]" style={{ width: `${(v / total) * 100}%`, background: COLOR_TIPO[TIPOS[k]] }} title={`${t(`reporteria.res.tipo.${TIPOS[k]}`)}: ${v} (${Math.round((v / total) * 100)} %)`}>
                    {v / total >= 0.12 ? `${Math.round((v / total) * 100)}%` : ""}
                  </span>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Hoy: cuándo estuvo conectado cada agente. Se ve de un golpe quién llegó tarde, quién se fue antes y a quién se le cortó. */
function LineaDeTiempo({ f, t }: { f: Filtros; t: TranslateFn }) {
  const filas = lineaDeTiempo(f);
  const ahora = new Date().getHours() * 60 + new Date().getMinutes();
  const desde = 7 * 60;
  const hasta = Math.min(24 * 60, Math.max(20 * 60, Math.ceil((ahora + 30) / 60) * 60));
  const pct = (m: number) => `${((Math.min(Math.max(m, desde), hasta) - desde) / (hasta - desde)) * 100}%`;
  const horas = Array.from({ length: (hasta - desde) / 60 + 1 }, (_x, k) => desde + k * 60);
  return (
    <div className="flex flex-col gap-2 text-xs">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[#666666]">
        <li className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2.5 w-4 bg-[#20A7C9]" />{t("reporteria.ss.conectado")}</li>
        <li className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-[#E04355]" />{t("reporteria.sesion.motivo.desconexion")}</li>
        <li className="inline-flex items-center gap-1.5"><span aria-hidden className="h-3 w-px bg-[#E04355]" />{t("reporteria.ss.ahora")}</li>
      </ul>
      <div className="grid grid-cols-[9rem_minmax(0,1fr)] gap-x-3 gap-y-1.5">
        <span />
        <div className="relative h-4 text-[#666666]">
          {horas.map((h, k) => k % 2 === 0 && <span key={h} className="absolute -translate-x-1/2 tabular-nums" style={{ left: pct(h) }}>{String(h / 60).padStart(2, "0")}h</span>)}
        </div>
        {filas.map((x) => (
          <FilaDeTiempo key={x.agente} agente={x.agente} tramos={x.tramos} pct={pct} ahora={ahora} t={t} />
        ))}
      </div>
    </div>
  );
}

function FilaDeTiempo({ agente, tramos, pct, ahora, t }: { agente: string; tramos: ReturnType<typeof lineaDeTiempo>[number]["tramos"]; pct: (m: number) => string; ahora: number; t: TranslateFn }) {
  const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  return (
    <>
      <span className="truncate py-0.5">{agente}</span>
      <div className="relative h-5 bg-[repeating-linear-gradient(90deg,#F7F7F7_0,#F7F7F7_1px,transparent_1px,transparent_calc(100%/13))]" data-testid="ss-fila-tiempo">
        {tramos.map((tr) => {
          const fin = tr.hasta ?? ahora;
          const texto = `${hhmm(tr.desde)} a ${tr.hasta === null ? t("reporteria.sesion.abierta").toLowerCase() : hhmm(tr.hasta)}${tr.fin ? ` · ${t(`reporteria.sesion.motivo.${tr.fin}`)}` : ""}`;
          return (
            <span key={tr.desde} className="absolute inset-y-0.5 bg-[#20A7C9]" style={{ left: pct(tr.desde), width: `calc(${pct(fin)} - ${pct(tr.desde)})` }} title={texto}>
              {tr.fin === "desconexion" && <span aria-label={t("reporteria.sesion.motivo.desconexion")} className="absolute top-1/2 -right-1 size-2.5 -translate-y-1/2 rounded-full bg-[#E04355] ring-2 ring-white" />}
            </span>
          );
        })}
        <span aria-hidden className="absolute inset-y-0 w-px bg-[#E04355]" style={{ left: pct(ahora) }} />
      </div>
    </>
  );
}

// --- Tablas ------------------------------------------------------------------

type Celda = string | number;
type Fila = { valores: Celda[]; antes?: ReactNode; despues?: ReactNode; alerta?: number[]; clave?: string };

/** Una tabla de Superset: buscador, cantidad, orden por columna y páginas. */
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
        <span className="text-[#666666]">{t("reporteria.ss.registros", { n: vistas.length })}</span>
        <label className="flex h-7 items-center gap-1.5 rounded border border-[#D9D9D9] px-2 focus-within:border-[#20A7C9]">
          <Search aria-hidden className="size-3.5 text-[#666666]" />
          <input value={buscar} onChange={(e) => { setBuscar(e.target.value); setPagina(0); }} placeholder={t("reporteria.ss.buscar")} aria-label={t("reporteria.ss.buscar")} className="w-32 bg-transparent outline-none" />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[#E0E0E0] text-left">
              {antes !== undefined && <th className="px-2 py-2 font-semibold"><span className="sr-only">{antes}</span></th>}
              {cabecera.map((c, k) => {
                const Icono = orden?.col === k ? (orden.asc ? ArrowUp : ArrowDown) : ArrowUpDown;
                const numerica = typeof filas[0]?.valores[k] === "number";
                return (
                  <th key={c} className={cn("px-2 py-2 font-semibold whitespace-nowrap", numerica && "text-right")} aria-sort={orden?.col === k ? (orden.asc ? "ascending" : "descending") : undefined}>
                    <button type="button" onClick={() => setOrden(orden?.col === k ? { col: k, asc: !orden.asc } : { col: k, asc: true })} className="inline-flex items-center gap-1 hover:text-[#20A7C9]">
                      {c}<Icono aria-hidden className={cn("size-3", orden?.col !== k && "text-[#B2B2B2]")} />
                    </button>
                  </th>
                );
              })}
              {despues !== undefined && <th className="px-2 py-2 text-right font-semibold">{despues}</th>}
            </tr>
          </thead>
          <tbody>
            {vistas.slice(p * POR_PAGINA, (p + 1) * POR_PAGINA).map((x, n) => (
              <tr key={x.clave ?? n} className="border-b border-[#F0F0F0] hover:bg-[#F7F7F7]">
                {antes !== undefined && <td className="px-2 py-1.5 whitespace-nowrap">{x.antes}</td>}
                {x.valores.map((v, k) => (
                  <td key={k} className={cn("px-2 py-1.5 whitespace-nowrap tabular-nums", typeof v === "number" && "text-right", x.alerta?.includes(k) && "font-semibold text-[#E04355]")}>{v}</td>
                ))}
                {despues !== undefined && <td className="px-2 py-1.5 text-right whitespace-nowrap">{x.despues}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {paginas > 1 && (
        <div className="flex items-center justify-end gap-1">
          <button type="button" disabled={p === 0} onClick={() => setPagina(p - 1)} className="rounded p-1 hover:bg-[#F0F0F0] disabled:text-[#B2B2B2]" aria-label={t("reporteria.detalle.anterior")}><ChevronLeft className="size-3.5" /></button>
          {Array.from({ length: paginas }, (_x, k) => (
            <button key={k} type="button" onClick={() => setPagina(k)} aria-current={k === p || undefined} className={cn("min-w-6 rounded px-1.5 py-0.5", k === p ? "bg-[#20A7C9] text-white" : "hover:bg-[#F0F0F0]")}>{k + 1}</button>
          ))}
          <button type="button" disabled={p === paginas - 1} onClick={() => setPagina(p + 1)} className="rounded p-1 hover:bg-[#F0F0F0] disabled:text-[#B2B2B2]" aria-label={t("reporteria.detalle.siguiente")}><ChevronRight className="size-3.5" /></button>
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
    <a href={`${ABRIR_EN_VENTANA}${id}`} onClick={ir} onAuxClick={(e) => e.button === 1 && ir(e)} title={titulo} aria-label={titulo} className="inline-flex rounded p-1 text-[#1A85A0] hover:bg-[#E6F6FA] [&_svg]:size-4" data-testid={testid}>{children}</a>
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

/** Los agentes, primero los que piden atención. Las acciones abren Olimpo. */
function TablaDeAgentes({ f, seg, abrir, avisar, t }: { f: Filtros; seg: number; abrir: AbrirInteraccion; avisar: (texto: string) => void; t: TranslateFn }) {
  const agentes = [...agentesEnVivo(seg, f)].sort((x, y) => Number(!atencionDe(x)) - Number(!atencionDe(y)) || y.segundos - x.segundos);
  const filas = agentes.map((a): Fila => ({
    clave: a.id,
    // En auxiliar se ve el motivo, que ya dice que es un auxiliar.
    valores: [a.nombre, t(`reporteria.estado.${a.estado}`), reloj(a.segundos), a.enCurso.length, nombreCampania(a.campaniaId)],
    alerta: atencionDe(a) === "auxiliar" ? [1, 2] : [],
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
