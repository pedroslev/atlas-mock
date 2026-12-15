"use client";

// Detalle de interacciones terminadas: la tabla y sus filtros (ATLAS-1585). Es un widget más: está
// en el tablero de sistema «Interacciones» y en cualquiera que se arme con él.
// MOCK: filtra los datos de ejemplo en el navegador.
// REAL: los filtros y la tabla los resuelve la herramienta de tableros. Tocar una fila abre la
// interacción en Olimpo, con el botón del principio de la fila.

import { useState } from "react";
import { ChevronLeft, ChevronRight, CirclePlay, MessageSquareText, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useT } from "@/lib/i18n";
import { getGrupoTrabajo } from "@/lib/mock-data";
import { CLASIFICACIONES_USADAS, interacciones, nombreAgente, nombreCampania } from "@/lib/mock-interacciones";
import { MIS_CAMPANIAS, reloj, SIN_DETALLE, type Filtros, type FiltrosDetalle } from "@/lib/mock-reporteria";

export const COLUMNAS_DETALLE = ["inicio", "cliente", "contacto", "canal", "campania", "agente", "clasificacion", "duracion"] as const;
const POR_PAGINA = 10;

const mias = interacciones.filter((i) => i.fase === "terminada" && MIS_CAMPANIAS.some((c) => c.id === i.campaniaId));
const AGENTES = [...new Set(mias.map((i) => i.agenteId))].map((id) => ({ id, nombre: nombreAgente(id) })).sort((a, b) => a.nombre.localeCompare(b.nombre));

export function interaccionesFiltradas(f: Filtros) {
  const d = f.detalle;
  const limite = new Date();
  limite.setHours(0, 0, 0, 0);
  limite.setDate(limite.getDate() - (f.dias - 1));
  const q = d.buscar.trim().toLowerCase();
  return mias
    .filter(
      (i) =>
        new Date(i.inicio) >= limite &&
        (!f.campania || i.campaniaId === f.campania) &&
        (!f.grupo || getGrupoTrabajo(f.grupo)?.usuarioIds.includes(i.agenteId)) &&
        (!q || `${i.cliente} ${i.contacto}`.toLowerCase().includes(q)) &&
        (!d.id || i.id.includes(d.id.trim().toLowerCase())) &&
        (!d.agente || i.agenteId === d.agente) &&
        (!d.canal || i.canal === d.canal) &&
        (!d.clasificacion || i.clasificacion === d.clasificacion) &&
        (!d.sentido || i.sentido === d.sentido) &&
        (!d.pantalla || i.conPantalla === (d.pantalla === "si")) &&
        (!d.desde || i.duracion >= Number(d.desde) * 60) &&
        (!d.hasta || i.duracion <= Number(d.hasta) * 60)
    )
    .sort((a, b) => b.inicio.localeCompare(a.inicio));
}

/** La última página vista con unos filtros, para volver a ella desde una interacción. */
const recordada = { filtros: "", pagina: 0 };

export function TablaDetalle({ filtros, onAbrir }: { filtros: Filtros; onAbrir?: (id: string) => void }) {
  const t = useT();
  const filas = interaccionesFiltradas(filtros);
  const clave = JSON.stringify(filtros);
  const [pagina, ponerPagina] = useState(recordada.filtros === clave ? recordada.pagina : 0);
  function setPagina(n: number) {
    Object.assign(recordada, { filtros: clave, pagina: n });
    ponerPagina(n);
  }
  const paginas = Math.ceil(filas.length / POR_PAGINA);
  if (filas.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">{t("reporteria.widget.sinDatos")}</p>;
  const desde = Math.min(pagina, paginas - 1) * POR_PAGINA;
  return (
    <div className="flex flex-col gap-3">
      <Table>
        <TableHeader><TableRow>{onAbrir && <TableHead className="w-10"><span className="sr-only">{t("reporteria.detalle.abrir")}</span></TableHead>}{COLUMNAS_DETALLE.map((c) => <TableHead key={c}>{t(`reporteria.tabla.${c}`)}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {filas.slice(desde, desde + POR_PAGINA).map((i) => (
            <TableRow key={i.id}>
              {onAbrir && (
                <TableCell className="py-1">
                  {/* Abre la interacción: el reproductor o, en un chat, la conversación. */}
                  <Button variant="ghost" size="icon-sm" onClick={() => onAbrir(i.id)} aria-label={t(i.canal === "chat" ? "reporteria.detalle.abrirChat" : "reporteria.detalle.abrirGrabacion", { cliente: i.cliente })} title={t(i.canal === "chat" ? "reporteria.detalle.abrirChat" : "reporteria.detalle.abrirGrabacion", { cliente: i.cliente })} data-testid={`abrir-${i.id}`}>
                    {i.canal === "chat" ? <MessageSquareText /> : <CirclePlay />}
                  </Button>
                </TableCell>
              )}
              <TableCell className="tabular-nums">{i.inicio.slice(8, 10)}/{i.inicio.slice(5, 7)} {i.inicio.slice(11, 16)}</TableCell>
              <TableCell className="font-medium">{i.cliente}</TableCell>
              <TableCell className="tabular-nums">{i.contacto}</TableCell>
              <TableCell>{t(`reporteria.int.canal.${i.canal}`)}</TableCell>
              <TableCell>{nombreCampania(i.campaniaId)}</TableCell>
              <TableCell>{nombreAgente(i.agenteId)}</TableCell>
              <TableCell>{i.clasificacion}</TableCell>
              <TableCell className="tabular-nums">{reloj(i.duracion)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {onAbrir && (
        <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground print:hidden">
          <span className="tabular-nums" data-testid="detalle-cuenta">{t("reporteria.detalle.pagina", { desde: desde + 1, hasta: Math.min(desde + POR_PAGINA, filas.length), total: filas.length })}</span>
          <Button variant="ghost" size="icon-sm" disabled={desde === 0} onClick={() => setPagina(desde / POR_PAGINA - 1)} aria-label={t("reporteria.detalle.anterior")}><ChevronLeft /></Button>
          <Button variant="ghost" size="icon-sm" disabled={desde + POR_PAGINA >= filas.length} onClick={() => setPagina(desde / POR_PAGINA + 1)} aria-label={t("reporteria.detalle.siguiente")}><ChevronRight /></Button>
        </div>
      )}
    </div>
  );
}

export function FiltrosDeDetalle({ valor: d, onChange }: { valor: FiltrosDetalle; onChange: (d: FiltrosDetalle) => void }) {
  const t = useT();
  const poner = (clave: keyof FiltrosDetalle) => (v: string) => onChange({ ...d, [clave]: v });
  const enPanel = [d.sentido, d.pantalla, d.id, d.desde, d.hasta].filter(Boolean).length;
  const hay = Object.values(d).some(Boolean);
  const canales = ["llamada", "webcall", "videollamada", "chat"].map((c) => ({ id: c, nombre: t(`reporteria.int.canal.${c}`) }));
  const sentidos = ["entrante", "saliente"].map((c) => ({ id: c, nombre: t(`reporteria.int.sentido.${c}`) }));

  return (
    <>
      <InputGroup className="w-full sm:w-60">
        <InputGroupAddon><Search /></InputGroupAddon>
        <InputGroupInput type="search" value={d.buscar} onChange={(e) => poner("buscar")(e.target.value)} placeholder={t("reporteria.detalle.buscar")} aria-label={t("reporteria.detalle.buscar")} data-testid="detalle-buscar" />
      </InputGroup>
      <Lista aria={t("reporteria.tabla.agente")} todos={t("reporteria.detalle.agentes")} valor={d.agente} onChange={poner("agente")} opciones={AGENTES} />
      <Lista aria={t("reporteria.tabla.canal")} todos={t("reporteria.detalle.canales")} valor={d.canal} onChange={poner("canal")} opciones={canales} />
      <Lista aria={t("reporteria.tabla.clasificacion")} todos={t("reporteria.detalle.clasificaciones")} valor={d.clasificacion} onChange={poner("clasificacion")} opciones={CLASIFICACIONES_USADAS.map((c) => ({ id: c, nombre: c }))} />
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" data-testid="detalle-mas"><SlidersHorizontal />{enPanel ? t("reporteria.detalle.masN", { n: enPanel }) : t("reporteria.detalle.mas")}</Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="flex w-80 flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="fd-id">{t("reporteria.detalle.id")}</Label>
            <Input id="fd-id" value={d.id} onChange={(e) => poner("id")(e.target.value)} placeholder="int-0990" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="fd-sentido">{t("reporteria.detalle.sentido")}</Label>
            <Lista id="fd-sentido" ancho todos={t("reporteria.detalle.cualquiera")} valor={d.sentido} onChange={poner("sentido")} opciones={sentidos} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="fd-pantalla">{t("reporteria.detalle.pantalla")}</Label>
            <Lista id="fd-pantalla" ancho todos={t("reporteria.detalle.cualquiera")} valor={d.pantalla} onChange={poner("pantalla")} opciones={[{ id: "si", nombre: t("reporteria.detalle.si") }, { id: "no", nombre: t("reporteria.detalle.no") }]} />
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">{t("reporteria.detalle.duracion")}</legend>
            <div className="flex items-center gap-2">
              <Input type="number" min={0} value={d.desde} onChange={(e) => poner("desde")(e.target.value)} placeholder={t("reporteria.detalle.desde")} aria-label={t("reporteria.detalle.desde")} />
              <Input type="number" min={0} value={d.hasta} onChange={(e) => poner("hasta")(e.target.value)} placeholder={t("reporteria.detalle.hasta")} aria-label={t("reporteria.detalle.hasta")} />
            </div>
          </fieldset>
        </PopoverContent>
      </Popover>
      {hay && <Button variant="ghost" onClick={() => onChange(SIN_DETALLE)} data-testid="detalle-limpiar">{t("reporteria.detalle.limpiar")}</Button>}
    </>
  );
}

function Lista({ id, aria, ancho, todos, valor, onChange, opciones }: { id?: string; aria?: string; ancho?: boolean; todos: string; valor: string; onChange: (v: string) => void; opciones: { id: string; nombre: string }[] }) {
  return (
    <Select value={valor || "todos"} onValueChange={(v) => onChange(v === "todos" ? "" : v)}>
      <SelectTrigger id={id} aria-label={aria} className={ancho ? "w-full" : undefined}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="todos">{todos}</SelectItem>
        {opciones.map((o) => <SelectItem key={o.id} value={o.id}>{o.nombre}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
