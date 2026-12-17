"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { enVentana } from "@/lib/ventana";

const nada = () => () => {};
const useEnVentana = () => useSyncExternalStore(nada, enVentana, () => false);

/** Lo de Olimpo que no va en una interacción abierta en otra pestaña: el menú y la barra de arriba. */
export function FueraDeVentana({ children }: { children: ReactNode }) {
  return useEnVentana() ? null : children;
}
