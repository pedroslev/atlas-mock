"use client";

// Ir más rápido mientras se mantiene apretado, y volver a como estaba al soltar (ATLAS-1585).

import { useEffect, useRef } from "react";
import { FastForward } from "lucide-react";

/** Menos que esto es un clic. */
const MS = 350;

export function useMantener(acelerar: (v: boolean) => void, habilitado: boolean) {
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
