"use client";

import { useState, type ReactNode } from "react";
import { History, MoreVertical } from "lucide-react";
import { AccionesAgente, type AbrirInteraccion } from "@/components/reporteria/acciones-agente";
import { COLUMNAS_DETALLE, interaccionesFiltradas, TablaDetalle } from "@/components/reporteria/detalle-interacciones";
import { Barras, Linea } from "@/components/reporteria/graficos";
import { ICONO_CANAL, PuntoEnVivo } from "@/components/reporteria/comunes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useT, type TranslateFn } from "@/lib/i18n";
import { nombreAgente, nombreCampania, type Interaccion } from "@/lib/mock-interacciones";
import { getGrupoTrabajo } from "@/lib/mock-data";
import {
  agentesEnVivo, bajarArchivo, celda, formatear, indicadorDe, reloj, serieDe,
  type EstadoAgente, type FilaAgente, type Filtros, type Widget,
} from "@/lib/mock-reporteria";
import { atencionDe, exitoPorAgente, jornadasDe, lineaDeTiempo, rankingDeClasificaciones, TIPOS, tiposPorCampania } from "@/lib/mock-tableros-sistema";
import { cn } from "@/lib/utils";

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/** Las que se ven como tabla en Olimpo: el editor y el wallboard. En el tablero las dibuja Superset. */
export const TABLA_PROPIA = ["jornadas", "lineaTiempo", "exitoPorAgente", "tiposPorCampania"];

export const CLASE_ANCHO: Record<Widget["ancho"], string> = {
  1: "col-span-2 lg:col-span-1",
  2: "col-span-2",
  4: "col-span-2 lg:col-span-4",
};

const COLOR_ESTADO: Record<EstadoAgente, string> = {
  disponible: "bg-success",
  conectado: "bg-info",
  administrativo: "bg-warning",
  pausa: "bg-muted-foreground",
};

const rotuloDe = (t: TranslateFn, w: Widget) => (clave: string) =>
  clave === "" ? t("reporteria.widget.total") : w.corte === "estado" ? t(`reporteria.estado.${clave}`) : clave;

/** Los datos de un widget como filas de planilla. Sale lo mismo que se ve: mismos filtros y alcance. */
export function filasDeWidget(w: Widget, f: Filtros, seg: number, t: TranslateFn): (string | number)[][] {
  if (w.indicador === "detalle") {
    return [
      ["ID", ...COLUMNAS_DETALLE.map((c) => t(`reporteria.tabla.${c}`))],
      ...interaccionesFiltradas(f).map((i) => [i.id, i.inicio.replace("T", " "), i.cliente, i.contacto, t(`reporteria.int.canal.${i.canal}`), nombreCampania(i.campaniaId), nombreAgente(i.agenteId), i.clasificacion ?? "", reloj(i.duracion)]),
    ];
  }
  if (w.indicador === "jornadas") {
    return [
      [t("reporteria.tabla.agente"), t("reporteria.sesion.fecha"), t("reporteria.sesion.primero"), t("reporteria.sesion.ultimo"), t("reporteria.sesion.conectado"), t("reporteria.sesion.sesiones"), t("reporteria.sesion.desconexiones")],
      ...jornadasDe(f).map((j) => [j.agente, j.fecha, j.primero, j.ultimo ?? t("reporteria.sesion.abierta"), reloj(j.segundos), j.sesiones, j.desconexiones]),
    ];
  }
  if (w.indicador === "lineaTiempo") {
    return [
      [t("reporteria.tabla.agente"), t("reporteria.sesion.inicio"), t("reporteria.sesion.fin"), t("reporteria.sesion.motivo")],
      ...lineaDeTiempo(f).flatMap((x) => x.tramos.map((tr) => [x.agente, hhmm(tr.desde), tr.hasta === null ? t("reporteria.sesion.abierta") : hhmm(tr.hasta), tr.fin ? t(`reporteria.sesion.motivo.${tr.fin}`) : ""])),
    ];
  }
  if (w.indicador === "exitoPorAgente") {
    return [
      [t("reporteria.tabla.agente"), t("reporteria.res.clasificadas"), t("reporteria.res.exito"), t("reporteria.res.sinClasificar")],
      ...exitoPorAgente(f).map((x) => [x.agente, x.clasificadas, `${x.exito} %`, x.sinClasificar]),
    ];
  }
  if (w.indicador === "clasificaciones" && w.forma === "tabla") {
    return [
      [t("reporteria.tabla.clasificacion"), t("reporteria.res.tipo"), t("reporteria.res.cantidad"), t("reporteria.res.porcentaje")],
      ...rankingDeClasificaciones(f).map((c) => [c.nombre, t(`reporteria.res.tipo.${c.tipo}`), c.cantidad, `${c.porcentaje} %`]),
    ];
  }
  if (w.indicador === "tiposPorCampania") {
    return [[t("reporteria.tabla.campania"), ...TIPOS.map((x) => t(`reporteria.res.tipo.${x}`))], ...tiposPorCampania(f).map((x) => [x.clave, ...x.tipos])];
  }
  if (w.forma === "tabla") {
    // Primero lo que pide atención.
    const filas = [...agentesEnVivo(seg, f)].sort((x, y) => Number(!atencionDe(x)) - Number(!atencionDe(y)) || y.segundos - x.segundos);
    if (w.indicador === "enCurso") {
      return [
        ["cliente", "canal", "agente", "tiempo", "campania"].map((c) => t(`reporteria.tabla.${c}`)),
        ...filas.flatMap((a) => a.enCurso.map((i) => ({ a, i }))).sort((x, y) => y.i.duracion - x.i.duracion).map(({ a, i }) => [i.cliente, t(`reporteria.int.canal.${i.canal}`), a.nombre, reloj(i.duracion + seg), nombreCampania(i.campaniaId)]),
      ];
    }
    return [
      ["agente", "estado", "tiempo", "atendiendo", "campania", "grupo"].map((c) => t(`reporteria.tabla.${c}`)),
      ...filas.map((a) => [a.nombre, t(`reporteria.estado.${a.estado}`), reloj(a.segundos), a.enCurso.length, nombreCampania(a.campaniaId), getGrupoTrabajo(a.grupoId)?.nombre ?? ""]),
    ];
  }
  const rotulo = rotuloDe(t, w);
  const { unidad } = indicadorDe(w.indicador);
  return [
    [t(`reporteria.corte.${w.corte}`), t(`reporteria.ind.${w.indicador}`)],
    ...serieDe(w, f, seg).map((p) => [rotulo(p.clave), unidad === "tiempo" ? reloj(p.valor) : p.valor]),
  ];
}
export const aCsv = (filas: (string | number)[][]) => filas.map((x) => x.map(celda).join(";")).join("\r\n");

/**
 * Un widget. Sin `avisar` no tiene menú ni acciones: así se usa en el editor, en la vista previa y
 * en el modo wallboard.
 */
export function WidgetVista({
  widget: w, filtros: f, seg, avisar, abrir, onGuardar, controles, className,
}: {
  widget: Widget;
  filtros: Filtros;
  seg: number;
  avisar?: (texto: string) => void;
  /** Abre la pantalla de una interacción. */
  abrir?: AbrirInteraccion;
  onGuardar?: (w: Widget) => void;
  controles?: ReactNode;
  className?: string;
}) {
  const t = useT();
  const [comoTabla, setComoTabla] = useState(false);
  const ind = indicadorDe(w.indicador);
  const graficable = w.forma === "linea" || w.forma === "barras";
  const titulo = w.titulo || t(`reporteria.ind.${w.indicador}`);

  return (
    <section aria-label={titulo} data-testid={`widget-${w.id}`} className={cn("flex min-w-0 flex-col gap-3 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10", className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-sm leading-snug font-medium">{titulo}</h2>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {ind.vivo ? (
              <>
                <PuntoEnVivo />
                <span className="tabular-nums">{t("reporteria.widget.hora", { hora: new Date().toLocaleTimeString("es-AR", { hour12: false }) })}</span>
              </>
            ) : (
              <>
                <History aria-hidden className="size-3" />
                {t("reporteria.widget.dias", { n: f.dias })}
              </>
            )}
          </p>
        </div>
        {controles}
        {avisar && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="-mt-1 -mr-1 print:hidden" aria-label={t("reporteria.widget.menu", { nombre: titulo })}>
                <MoreVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-max">
              {graficable && (
                <DropdownMenuItem onSelect={() => setComoTabla((v) => !v)}>
                  {t(comoTabla ? "reporteria.widget.verGrafico" : "reporteria.widget.verTabla")}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={() => bajarArchivo(`${titulo}.csv`, aCsv(filasDeWidget(w, f, seg, t)))}>
                {t("reporteria.acc.descargar")} · {t("reporteria.acc.csv")}
              </DropdownMenuItem>
              {onGuardar && <DropdownMenuItem onSelect={() => onGuardar(w)}>{t("reporteria.widget.guardar")}</DropdownMenuItem>}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <Cuerpo w={w} f={f} seg={seg} t={t} avisar={avisar} abrir={abrir} comoTabla={comoTabla} />
    </section>
  );
}

/** Cuántas interacciones tiene el agente en curso, por canal. */
function Atendiendo({ enCurso }: { enCurso: Interaccion[] }) {
  const t = useT();
  const canales = [...new Set(enCurso.map((i) => i.canal))];
  return (
    <span className="inline-flex items-center gap-3">
      {canales.map((c) => {
        const Icono = ICONO_CANAL[c];
        const n = enCurso.filter((i) => i.canal === c).length;
        const texto = `${t(`reporteria.int.canal.${c}`)}: ${n}`;
        return <span key={c} role="img" aria-label={texto} title={texto} className="inline-flex items-center gap-1 tabular-nums"><Icono className="size-4 text-muted-foreground" />{n}</span>;
      })}
    </span>
  );
}

function Cuerpo({ w, f, seg, t, avisar, abrir, comoTabla }: { w: Widget; f: Filtros; seg: number; t: TranslateFn; avisar?: (texto: string) => void; abrir?: AbrirInteraccion; comoTabla: boolean }) {
  const { unidad } = indicadorDe(w.indicador);
  const rotulo = rotuloDe(t, w);
  const vacio = <p className="py-6 text-center text-sm text-muted-foreground">{t("reporteria.widget.sinDatos")}</p>;

  // key: al cambiar un filtro se vuelve a la primera página.
  if (w.indicador === "detalle") return <TablaDetalle key={JSON.stringify(f)} filtros={f} onAbrir={abrir} />;

  if (TABLA_PROPIA.includes(w.indicador) || (w.indicador === "clasificaciones" && w.forma === "tabla")) {
    const [cab, ...filas] = filasDeWidget(w, f, seg, t);
    if (filas.length === 0) return vacio;
    const numerica = (k: number) => k > 0 && typeof filas[0]?.[k] === "number";
    return (
      <Table>
        <TableHeader><TableRow>{cab.map((c, k) => <TableHead key={k} className={cn(numerica(k) && "text-right")}>{c}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {filas.map((fila, n) => (
            <TableRow key={n}>{fila.map((c, k) => <TableCell key={k} className={cn("tabular-nums", k === 0 && "font-medium", numerica(k) && "text-right", k === fila.length - 1 && numerica(k) && "font-medium")}>{c}</TableCell>)}</TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  if (w.forma === "tabla") {
    const soloEnCurso = w.indicador === "enCurso";
    // Una fila por agente o, en las interacciones en curso, una por interacción.
    const filas = agentesEnVivo(seg, f).flatMap((a): { a: FilaAgente; int?: Interaccion }[] => (soloEnCurso ? a.enCurso.map((int) => ({ a, int })) : [{ a }]));
    if (filas.length === 0) return vacio;
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("reporteria.tabla.agente")}</TableHead>
            {soloEnCurso ? (
              <>
                <TableHead>{t("reporteria.tabla.canal")}</TableHead>
                <TableHead>{t("reporteria.tabla.cliente")}</TableHead>
              </>
            ) : (
              <>
                <TableHead>{t("reporteria.tabla.estado")}</TableHead>
                <TableHead>{t("reporteria.tabla.atendiendo")}</TableHead>
              </>
            )}
            <TableHead>{t("reporteria.tabla.tiempo")}</TableHead>
            <TableHead>{t("reporteria.tabla.campania")}</TableHead>
            <TableHead>{t("reporteria.tabla.grupo")}</TableHead>
            {avisar && abrir && <TableHead className="w-28 text-right">{t("reporteria.tabla.acciones")}</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filas.map(({ a, int }) => {
            return (
              <TableRow key={int?.id ?? a.id}>
                <TableCell className="font-medium">{a.nombre}</TableCell>
                {int ? (
                  <>
                    <TableCell>{t(`reporteria.int.canal.${int.canal}`)}</TableCell>
                    {/* Se abre con Monitorear, en Acciones: el nombre no es un link, como en los históricos. */}
                    <TableCell>{int.cliente}</TableCell>
                  </>
                ) : (
                  <>
                    <TableCell>
                      <span className="inline-flex items-center gap-2">
                        <span aria-hidden className={cn("size-2 rounded-full", COLOR_ESTADO[a.estado])} />
                        {t(`reporteria.estado.${a.estado}`)}
                      </span>
                    </TableCell>
                    <TableCell><Atendiendo enCurso={a.enCurso} /></TableCell>
                  </>
                )}
                <TableCell className="tabular-nums">{reloj(int ? int.duracion + seg : a.segundos)}</TableCell>
                <TableCell>{nombreCampania(int?.campaniaId ?? a.campaniaId)}</TableCell>
                <TableCell>{getGrupoTrabajo(a.grupoId)?.nombre}</TableCell>
                {avisar && abrir && <TableCell className="text-right"><AccionesAgente agente={a} interaccionId={int?.id} avisar={avisar} abrir={abrir} /></TableCell>}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  }

  const puntos = serieDe(w, f, seg);
  if (puntos.length === 0) return vacio;
  if (w.forma === "numero") return <p className="text-3xl font-semibold tabular-nums">{formatear(puntos[0].valor, unidad)}</p>;
  if (comoTabla) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t(`reporteria.corte.${w.corte}`)}</TableHead>
            <TableHead className="text-right">{t("reporteria.tabla.valor")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {puntos.map((p) => (
            <TableRow key={p.clave}>
              <TableCell>{rotulo(p.clave)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatear(p.valor, unidad)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }
  return w.forma === "linea" ? <Linea puntos={puntos} unidad={unidad} nombre={w.titulo} /> : <Barras puntos={puntos} unidad={unidad} rotulo={rotulo} />;
}

export function TiempoBadge({ tiempo }: { tiempo: "vivo" | "historico" | "ambos" | "vacio" }) {
  const t = useT();
  return (
    <Badge variant="outline">
      {(tiempo === "vivo" || tiempo === "ambos") && <PuntoEnVivo className="motion-safe:animate-none" />}
      {(tiempo === "historico" || tiempo === "ambos") && <History aria-hidden className="text-muted-foreground" />}
      {t(`reporteria.tiempo.${tiempo}`)}
    </Badge>
  );
}
