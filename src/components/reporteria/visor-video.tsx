"use client";

// Visor de todas las fuentes de video de una interacción: cámaras, pantallas compartidas y
// monitores del agente. Lo usan igual la interacción en curso y la terminada (ATLAS-1585).
//
// Sigue lo definido para el reproductor y el Supervisor Web (WMP-127): un video principal y los
// demás al costado, fijar, acercar y ocultar los secundarios.
// MOCK: las imágenes son dibujos.
// REAL: cada fuente es un video propio y todas se mueven con un solo reloj.

import { useEffect, useRef, useState } from "react";
import { GalleryThumbnails, Maximize, Minus, Pin, Plus, ZoomIn } from "lucide-react";
import { ConAtajo, type AtajoMonitoreo } from "@/components/reporteria/atajos";
import { PantallaCliente } from "@/components/pad-mock/video-panel";
import { EnPausa, VaRapido, type Mantener } from "@/components/reporteria/mantener";
import { preferencias, recordar } from "@/components/reporteria/preferencias";
import { Rol } from "@/components/reporteria/rol";
import { PantallaSimulada } from "@/components/reporteria/pantalla-simulada";
import { Button } from "@/components/ui/button";
import { useT, type TranslateFn } from "@/lib/i18n";
import type { Fuente } from "@/lib/mock-interacciones";
import { cn } from "@/lib/utils";

export type Nombres = { cliente: string; agente: string };

export const nombreFuente = (t: TranslateFn, f: Fuente, n: Nombres) =>
  f.tipo === "monitor" ? t("reporteria.fuente.monitor", { n: f.n ?? 1, nombre: n.agente }) : t(`reporteria.fuente.${f.tipo}.${f.de}`, { nombre: n[f.de] });

const activa = (f: Fuente, seg: number) => seg >= (f.desde ?? 0) && seg < (f.hasta ?? Infinity);
const PRIORIDAD = { compartida: 0, camara: 1, monitor: 2 };

export function Imagen({ fuente: f, nombres, chica }: { fuente: Fuente; nombres: Nombres; chica?: boolean }) {
  if (f.tipo === "compartida") return <PantallaCliente chica={chica} />;
  if (f.tipo === "monitor") return <div className="absolute inset-0"><PantallaSimulada lleno otra={f.n === 2} /></div>;
  const iniciales = nombres[f.de].split(" ").slice(0, 2).map((p) => p[0]).join("");
  return (
    <div className={cn("absolute inset-0 flex items-center justify-center bg-gradient-to-br", f.de === "cliente" ? "from-slate-600 to-slate-900" : "from-sky-800 to-slate-900")}>
      <span className={cn("flex items-center justify-center rounded-full bg-white/15 font-semibold text-white", chica ? "size-9 text-xs" : "size-24 text-3xl")}>{iniciales}</span>
    </div>
  );
}

/** Qué video se eligió y cómo se lo mira, para dejarlo igual al volver. */
export type Encuadre = { fijada: string | null; ocultos: boolean; zoom: number | null; left: number; top: number };

/** Qué se ve y cómo. Vive fuera del visor para que siga igual al pasar por el cuadro flotante. */
export function useVisor(fuentes: Fuente[], seg: number, inicial?: Encuadre) {
  const [fijada, setFijada] = useState<string | null>(inicial?.fijada ?? null);
  const [ocultos, setOcultos] = useState(inicial?.ocultos ?? preferencias().ocultos);
  const [preferida, setPreferida] = useState(preferencias().video);
  const [zoom, setZoom] = useState<number | null>(inicial?.zoom ?? null);
  /** Qué parte se mira con el acercamiento. */
  const lugarRef = useRef({ left: inicial?.left ?? 0, top: inicial?.top ?? 0 });
  const visibles = fuentes.filter((f) => activa(f, seg));
  // Sin nada fijado: la pantalla que se comparte, después la cámara del cliente y después el monitor 1.
  // Lo elegido acá; si ya no está, lo que la persona prefiere; y si prefiere un monitor que este agente no tiene, el primero.
  const elegida = visibles.find((f) => f.id === fijada) ?? visibles.find((f) => f.id === preferida) ?? (preferida?.startsWith("monitor") ? visibles.find((f) => f.tipo === "monitor") : undefined);
  const principal: Fuente | undefined = elegida ?? [...visibles].sort((a, b) => PRIORIDAD[a.tipo] - PRIORIDAD[b.tipo])[0];
  return {
    principal,
    demas: visibles.filter((f) => f.id !== principal?.id),
    fijada: elegida?.id ?? null,
    elegir: (id: string | null) => {
      setFijada(id);
      setZoom(null);
      // Una pantalla compartida es de este momento: elegirla no cambia lo que prefiere.
      if (fuentes.find((f) => f.id === id)?.tipo === "compartida") return;
      setPreferida(id);
      recordar({ video: id });
    },
    ocultos,
    setOcultos: (v: boolean) => {
      setOcultos(v);
      recordar({ ocultos: v });
    },
    zoom,
    setZoom,
    lugarRef,
  };
}
export type Visor = ReturnType<typeof useVisor>;

export function VisorVideo({ visor, nombres, aviso, mantener, rapida, pausado }: { visor: Visor; nombres: Nombres; /** Arriba a la derecha del video en grande. */ aviso?: React.ReactNode; mantener: Mantener; rapida: number | null; pausado: boolean }) {
  const t = useT();
  const lienzo = useRef<HTMLDivElement>(null);
  const arrastre = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const { principal, demas, fijada, elegir, ocultos, zoom, setZoom, lugarRef } = visor;
  useEffect(() => {
    lienzo.current?.scrollTo(lugarRef.current);
  }, [lugarRef]);
  if (!principal) return null;
  const nombre = (f: Fuente) => nombreFuente(t, f, nombres);

  return (
    <div role="group" aria-label={t("reporteria.visor.titulo")}>
      {/* Tan grande como entre sin desplazar la pantalla: `--resto` es lo que ocupa todo lo demás. */}
      <div className={cn("mx-auto flex flex-col gap-2", demas.length > 0 && !ocultos ? "max-w-[max(28rem,calc((100dvh-var(--resto))*1.42))]" : "max-w-[max(28rem,calc((100dvh-var(--resto))*1.777))]")}>
        {/* Con acercamiento, arrastrar mueve la imagen: ahí el 2x queda en el botón de adelantar. */}
        <div {...(zoom ? {} : { ...mantener.eventos, onClick: mantener.onClick })} className="group relative aspect-video overflow-hidden rounded-lg bg-slate-900 select-none" data-testid="video-principal" data-fuente={principal.id}>
          <div
            ref={lienzo}
            className={cn("absolute inset-0 overflow-hidden", zoom && zoom > 100 && "cursor-grab active:cursor-grabbing")}
            onScroll={(e) => {
              lugarRef.current = { left: e.currentTarget.scrollLeft, top: e.currentTarget.scrollTop };
            }}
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
          <span className="pointer-events-none absolute bottom-2 left-2 max-w-[70%] rounded-md bg-black/65 px-2 py-1 text-xs text-white"><Rol quien={principal.de} claro>{nombre(principal)}</Rol></span>
          {fijada && (
            <button type="button" onClick={() => elegir(null)} title={t("reporteria.visor.autoAyuda")} data-testid="visor-auto" className="absolute top-2 left-2 flex items-center gap-1.5 rounded-md bg-black/65 px-2 py-1 text-xs text-white hover:bg-black/85">
              <Pin className="size-3.5" />{t("reporteria.visor.auto")}
            </button>
          )}
          <VaRapido x={rapida} />
          {pausado && <EnPausa />}
          {aviso && <div className="absolute top-2 right-2 max-w-[65%]">{aviso}</div>}
          {/* Al 100 % no hay acercamiento: al llegar ahí se apaga. */}
          {zoom !== null && (
            <div className="absolute right-2 bottom-2 flex items-center gap-1 rounded-md bg-black/65 px-1 text-xs text-white">
              <BotonVideo etiqueta={t("reporteria.visor.zoomMenos")} onClick={() => setZoom(zoom > 150 ? zoom - 50 : null)}><Minus /></BotonVideo>
              <span className="w-10 text-center tabular-nums" data-testid="zoom">{zoom} %</span>
              <BotonVideo etiqueta={t("reporteria.visor.zoomMas")} disabled={zoom >= 400} onClick={() => setZoom(zoom + 50)}><Plus /></BotonVideo>
              <button type="button" className="rounded px-2 py-1 hover:bg-white/20" onClick={() => setZoom(null)}>{t("reporteria.visor.zoomReset")}</button>
            </div>
          )}
        </div>
        {demas.length > 0 && !ocultos && (
          // Debajo, para que el principal use todo el ancho. Entran cuatro; con más, la tira se desplaza.
          <ul className="flex gap-2 overflow-x-auto" data-testid="videos-secundarios">
            {demas.map((f) => (
              <li key={f.id} className="relative aspect-video w-[calc((100%-1.5rem)/4)] min-w-28 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                <Imagen fuente={f} nombres={nombres} chica />
                <button type="button" onClick={() => elegir(f.id)} title={t("reporteria.visor.poner", { nombre: nombre(f) })} aria-label={t("reporteria.visor.poner", { nombre: nombre(f) })} data-testid={`fuente-${f.id}`} className="absolute inset-0 outline-none hover:ring-2 hover:ring-primary hover:ring-inset focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset" />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/65 px-1.5 py-0.5 text-[0.65rem] text-white"><Rol quien={f.de} claro className="w-full">{nombre(f)}</Rol></span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** Los botones del video. Van en la misma fila que los de reproducción. */
export function ControlesVisor({ visor: v, pantallaCompleta }: { visor: Visor; pantallaCompleta: () => void }) {
  const t = useT();
  return (
    <div className="flex items-center">
      {v.principal && <Control atajo="acercar" etiqueta={t(v.zoom === null ? "reporteria.visor.zoom" : "reporteria.visor.zoomSalir")} activo={v.zoom !== null} onClick={() => v.setZoom(v.zoom === null ? 200 : null)}><ZoomIn /></Control>}
      {v.demas.length > 0 && <Control atajo="ocultar" etiqueta={t(v.ocultos ? "reporteria.visor.mostrar" : "reporteria.visor.ocultar")} activo={v.ocultos} onClick={() => v.setOcultos(!v.ocultos)}><GalleryThumbnails /></Control>}
      {v.principal && <Control atajo="pantallaCompleta" etiqueta={t("reporteria.visor.completa")} onClick={pantallaCompleta}><Maximize /></Control>}
    </div>
  );
}

function Control({ atajo, etiqueta, activo, onClick, children }: { atajo: AtajoMonitoreo; etiqueta: string; activo?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <ConAtajo atajo={atajo} texto={etiqueta}>
      <Button variant={activo ? "default" : "ghost"} size="icon-sm" aria-label={etiqueta} aria-pressed={activo} onClick={onClick}>{children}</Button>
    </ConAtajo>
  );
}

function BotonVideo({ etiqueta, disabled, onClick, children }: { etiqueta: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-label={etiqueta} disabled={disabled} onClick={onClick} className="rounded p-1 hover:bg-white/20 disabled:opacity-40 [&_svg]:size-4">{children}</button>;
}
