import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Dónde se dibujan menús y avisos flotantes. Con un elemento en pantalla completa el navegador solo
 * muestra lo que está adentro: van ahí. Si no, donde siempre (undefined = document.body).
 */
export function contenedorFlotante(): HTMLElement | undefined {
  if (typeof document === "undefined") return undefined;
  const e = document.fullscreenElement;
  return e instanceof HTMLElement && e !== document.documentElement ? e : undefined;
}
