"use client";

import type { ReactNode } from "react";
import { useEnVentana } from "@/lib/ventana";

/** Lo de Olimpo que no va en una interacción abierta en otra pestaña: el menú y la barra de arriba. */
export function FueraDeVentana({ children }: { children: ReactNode }) {
  return useEnVentana() ? null : children;
}
