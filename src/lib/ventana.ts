// Una interacción abierta con «Abrir en otra pestaña»: se ve sola, sin el menú ni la barra de Olimpo.
// La dirección es la de siempre, para que el link que se comparta abra la interacción dentro de Olimpo.
// La marca queda en la pestaña (sobrevive a una recarga) y no pasa a otras.

import { useSyncExternalStore } from "react";

const CLAVE = "atlas-mock-ventana";
export const ABRIR_EN_VENTANA = "/ventana/reporteria/interacciones/";

export const marcarVentana = () => window.sessionStorage.setItem(CLAVE, "1");
export const enVentana = () =>
  typeof window !== "undefined" && window.sessionStorage.getItem(CLAVE) === "1" && window.location.pathname.startsWith("/reporteria/interacciones/");

const nada = () => () => {};
export const useEnVentana = () => useSyncExternalStore(nada, enVentana, () => false);

/** Ctrl+clic (Cmd+clic en Mac), Mayús+clic o clic con la ruedita: como en cualquier link, va en otra pestaña. */
export const esAparte = (e: { ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; button: number }) => e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1;
export const abrirAparte = (id: string) => window.open(`${ABRIR_EN_VENTANA}${id}`, "_blank", "noopener");
