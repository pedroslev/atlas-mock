"use client";

// Ir más rápido mientras se mantiene apretado, y volver a como estaba al soltar (ATLAS-1585).

import { useEffect, useRef } from "react";
import { FastForward, Play } from "lucide-react";

/** Menos que esto es un clic. */
const MS = 350;

export function useMantener(acelerar: (v: boolean) => void, habilitado: boolean, alClic?: () => void) {
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  const largo = useRef(false);
  const soltar = () => {
    if (espera.current) clearTimeout(espera.current);
    espera.current = null;
    if (largo.current) acelerar(false);
  };
  useEffect(() => () => {
    if (espera.current) clearTimeout(espera.current);
  }, []);
  return {
    /** Sobre el video o el indicador de audio: un clic pausa o sigue, como en cualquier reproductor. */
    onClick: alClic && ((e: React.MouseEvent<HTMLElement>) => {
      if (!largo.current && !(e.target as Element).closest("button")) alClic();
    }),
    /** El clic que sigue a soltar no cuenta como clic. */
    fueLargo: () => largo.current,
    eventos: {
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        largo.current = false;
        // Los botones que están sobre el video hacen lo suyo.
        const boton = (e.target as Element).closest("button");
        if (!habilitado || e.button !== 0 || (boton && boton !== e.currentTarget)) return;
        espera.current = setTimeout(() => {
          largo.current = true;
          acelerar(true);
        }, MS);
      },
      onPointerUp: soltar,
      onPointerLeave: soltar,
      onPointerCancel: soltar,
      // En el celular, mantener apretado abre el menú del navegador.
      onContextMenu: (e: React.MouseEvent) => largo.current && e.preventDefault(),
    },
  };
}
export type Mantener = ReturnType<typeof useMantener>;

export function VaRapido({ x }: { x: number | null }) {
  if (!x) return null;
  return <span role="status" className="pointer-events-none absolute top-2 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/65 px-3 py-1 text-sm font-medium text-white" data-testid="va-rapido">{x}x<FastForward className="size-4" /></span>;
}

/** En pausa, lo dice sobre el video. */
export function EnPausa() {
  return <span aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 z-10 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white" data-testid="en-pausa"><Play className="ml-0.5 size-7 fill-current" /></span>;
}
