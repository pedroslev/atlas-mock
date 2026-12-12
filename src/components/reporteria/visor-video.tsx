"use client";

// Visor de todas las fuentes de video de una interacción: cámaras, pantallas compartidas y
// monitores del agente. Lo usan igual la interacción en curso y la terminada (ATLAS-1585).
//
// Sigue lo definido para el reproductor y el Supervisor Web (WMP-127): un video principal y los
// demás al costado, fijar, acercar y ocultar los secundarios.
// MOCK: las imágenes son dibujos y la ventana flotante es un recuadro de la página.
// REAL: cada fuente es un video propio y todas se mueven con un solo reloj. La ventana flotante es
// la del navegador (Picture in Picture).

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Columns2, Maximize, Minus, PictureInPicture2, Pin, Plus, Square, X, ZoomIn } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { PantallaCliente } from "@/components/pad-mock/video-panel";
import { PantallaSimulada } from "@/components/reporteria/pantalla-simulada";
import { Button } from "@/components/ui/button";
import { useT, type TranslateFn } from "@/lib/i18n";
import type { Fuente } from "@/lib/mock-interacciones";
import { cn } from "@/lib/utils";

type Nombres = { cliente: string; agente: string };

export const nombreFuente = (t: TranslateFn, f: Fuente, n: Nombres) =>
  f.tipo === "monitor" ? t("reporteria.fuente.monitor", { n: f.n ?? 1, nombre: n.agente }) : t(`reporteria.fuente.${f.tipo}.${f.de}`, { nombre: n[f.de] });

const activa = (f: Fuente, seg: number) => seg >= (f.desde ?? 0) && seg < (f.hasta ?? Infinity);
const PRIORIDAD = { compartida: 0, camara: 1, monitor: 2 };

function Imagen({ fuente: f, nombres, chica }: { fuente: Fuente; nombres: Nombres; chica?: boolean }) {
  if (f.tipo === "compartida") return <PantallaCliente chica={chica} />;
  if (f.tipo === "monitor") return <div className="absolute inset-0"><PantallaSimulada lleno otra={f.n === 2} /></div>;
  const iniciales = nombres[f.de].split(" ").slice(0, 2).map((p) => p[0]).join("");
  return (
    <div className={cn("absolute inset-0 flex items-center justify-center bg-gradient-to-br", f.de === "cliente" ? "from-slate-600 to-slate-900" : "from-sky-800 to-slate-900")}>
      <span className={cn("flex items-center justify-center rounded-full bg-white/15 font-semibold text-white", chica ? "size-9 text-xs" : "size-24 text-3xl")}>{iniciales}</span>
    </div>
  );
}

export function VisorVideo({ fuentes, seg, nombres }: { fuentes: Fuente[]; seg: number; nombres: Nombres }) {
  const t = useT();
  const visor = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLDivElement>(null);
  const arrastre = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [fijada, setFijada] = useState<string | null>(null);
  const [ocultos, setOcultos] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const [flotante, setFlotante] = useState<string | null>(null);

  const visibles = fuentes.filter((f) => activa(f, seg));
  // Sin nada fijado: la pantalla que se comparte, después la cámara del cliente y después el monitor 1.
  const principal = visibles.find((f) => f.id === fijada) ?? [...visibles].sort((a, b) => PRIORIDAD[a.tipo] - PRIORIDAD[b.tipo])[0];
  const demas = visibles.filter((f) => f.id !== principal?.id);
  const enFlotante = visibles.find((f) => f.id === flotante);
  if (!principal) return null;
  const nombre = (f: Fuente) => nombreFuente(t, f, nombres);

  function elegir(id: string | null) {
    setFijada(id);
    setZoom(null);
  }

  return (
    <div ref={visor} role="group" aria-label={t("reporteria.visor.titulo")} className="flex min-h-0 flex-col gap-2 fullscreen:justify-center fullscreen:bg-background fullscreen:p-4">
      <div className={cn("grid gap-2", demas.length > 0 && !ocultos && "grid-cols-[minmax(0,4fr)_minmax(0,1fr)]")}>
        <div className="group relative aspect-video overflow-hidden rounded-lg bg-slate-900" data-testid="video-principal" data-fuente={principal.id}>
          <div
            ref={lienzo}
            className={cn("absolute inset-0 overflow-hidden", zoom && zoom > 100 && "cursor-grab active:cursor-grabbing")}
            onPointerDown={(e) => {
              if (!zoom) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              arrastre.current = { x: e.clientX, y: e.clientY, left: e.currentTarget.scrollLeft, top: e.currentTarget.scrollTop };
            }}
            onPointerMove={(e) => {
              if (!arrastre.current) return;
              e.currentTarget.scrollLeft = arrastre.current.left - (e.clientX - arrastre.current.x);
              e.currentTarget.scrollTop = arrastre.current.top - (e.clientY - arrastre.current.y);
            }}
            onPointerUp={() => (arrastre.current = null)}
            onPointerCancel={() => (arrastre.current = null)}
          >
            <div className="relative" style={{ width: `${zoom ?? 100}%`, height: `${zoom ?? 100}%` }}><Imagen fuente={principal} nombres={nombres} /></div>
          </div>
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-black/65 px-2 py-1 text-xs text-white">{nombre(principal)}</span>
          {zoom !== null && (
            <div className="absolute right-2 bottom-2 flex items-center gap-1 rounded-md bg-black/65 px-1 text-xs text-white">
              <BotonVideo etiqueta={t("reporteria.visor.zoomMenos")} disabled={zoom <= 100} onClick={() => setZoom(zoom - 50)}><Minus /></BotonVideo>
              <span className="w-10 text-center tabular-nums" data-testid="zoom">{zoom} %</span>
              <BotonVideo etiqueta={t("reporteria.visor.zoomMas")} disabled={zoom >= 400} onClick={() => setZoom(zoom + 50)}><Plus /></BotonVideo>
              <button type="button" className="rounded px-2 py-1 hover:bg-white/20" onClick={() => setZoom(100)}>{t("reporteria.visor.zoomReset")}</button>
            </div>
          )}
        </div>
        {demas.length > 0 && !ocultos && (
          // Entran cuatro a la altura del principal; con más, la tira se desplaza.
          <div className="relative">
          <ul className="absolute inset-0 flex flex-col gap-2 overflow-y-auto" data-testid="videos-secundarios">
            {demas.map((f) => (
              <li key={f.id} className="relative max-h-[32%] min-h-[23%] flex-1 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                <Imagen fuente={f} nombres={nombres} chica />
                <button type="button" onClick={() => elegir(f.id)} title={t("reporteria.visor.poner", { nombre: nombre(f) })} aria-label={t("reporteria.visor.poner", { nombre: nombre(f) })} data-testid={`fuente-${f.id}`} className="absolute inset-0 outline-none hover:ring-2 hover:ring-primary hover:ring-inset focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset" />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-black/65 px-1.5 py-0.5 text-[0.65rem] text-white">{nombre(f)}</span>
              </li>
            ))}
          </ul>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {fijada && visibles.some((f) => f.id === fijada) && (
          <ActionTooltip label={t("reporteria.visor.autoAyuda")}>
            <Button size="sm" variant="outline" onClick={() => elegir(null)} data-testid="visor-auto"><Pin />{t("reporteria.visor.auto")}</Button>
          </ActionTooltip>
        )}
        <span className="flex-1" />
        <Control etiqueta={t(zoom === null ? "reporteria.visor.zoom" : "reporteria.visor.zoomSalir")} activo={zoom !== null} onClick={() => setZoom(zoom === null ? 200 : null)}><ZoomIn /></Control>
        {demas.length > 0 && <Control etiqueta={t(ocultos ? "reporteria.visor.mostrar" : "reporteria.visor.ocultar")} activo={ocultos} onClick={() => setOcultos(!ocultos)}>{ocultos ? <Columns2 /> : <Square />}</Control>}
        <Control etiqueta={t(enFlotante ? "reporteria.visor.flotanteCerrar" : "reporteria.visor.flotante")} activo={!!enFlotante} onClick={() => setFlotante(enFlotante ? null : principal.id)}><PictureInPicture2 /></Control>
        <Control etiqueta={t("reporteria.visor.completa")} onClick={() => (document.fullscreenElement ? document.exitFullscreen() : visor.current?.requestFullscreen().catch(() => {}))}><Maximize /></Control>
      </div>
      {enFlotante &&
        createPortal(
          <div className="pointer-events-auto fixed right-4 bottom-4 z-[60] aspect-video w-72 overflow-hidden rounded-lg bg-slate-900 shadow-lg ring-1 ring-foreground/20" data-testid="ventana-flotante">
            <Imagen fuente={enFlotante} nombres={nombres} chica />
            <span className="absolute bottom-0 left-0 rounded-tr-md bg-black/65 px-2 py-0.5 text-xs text-white">{nombre(enFlotante)}</span>
            <button type="button" onClick={() => setFlotante(null)} aria-label={t("reporteria.visor.flotanteCerrar")} className="absolute top-1 right-1 rounded-md bg-black/65 p-1 text-white hover:bg-black"><X className="size-4" /></button>
          </div>,
          document.body
        )}
    </div>
  );
}

function Control({ etiqueta, activo, onClick, children }: { etiqueta: string; activo?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <ActionTooltip label={etiqueta}>
      <Button variant={activo ? "secondary" : "ghost"} size="icon-sm" aria-label={etiqueta} aria-pressed={activo} onClick={onClick}>{children}</Button>
    </ActionTooltip>
  );
}

function BotonVideo({ etiqueta, disabled, onClick, children }: { etiqueta: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-label={etiqueta} disabled={disabled} onClick={onClick} className="rounded p-1 hover:bg-white/20 disabled:opacity-40 [&_svg]:size-4">{children}</button>;
}
