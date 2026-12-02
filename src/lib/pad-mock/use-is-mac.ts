"use client";

import { useSyncExternalStore } from "react";

// La plataforma no cambia durante la sesión: no hay nada a qué suscribirse.
const subscribeNoop = () => () => {};

// Copia chica del useIsMac real (pad-state.tsx) — se duplica a propósito
// para no acoplar este mock al PadStateProvider del pad real.
// useSyncExternalStore en vez de useState+useEffect: lo que se monta después
// de la carga lee navigator en el primer render y sale con el atajo correcto
// (⌘ vs Ctrl), sin un render intermedio que cambie el ancho de los Kbd. En el
// server (y en la hidratación) devuelve false.
export function useIsMac(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || ""),
    () => false,
  );
}
