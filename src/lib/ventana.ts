// Una interacción abierta con «Abrir en otra pestaña»: se ve sola, sin el menú ni la barra de Olimpo.
// La dirección es la de siempre, para que el link que se comparta abra la interacción dentro de Olimpo.
// La marca queda en la pestaña (sobrevive a una recarga) y no pasa a otras.

const CLAVE = "atlas-mock-ventana";
export const ABRIR_EN_VENTANA = "/ventana/reporteria/interacciones/";

export const marcarVentana = () => window.sessionStorage.setItem(CLAVE, "1");
export const enVentana = () =>
  typeof window !== "undefined" && window.sessionStorage.getItem(CLAVE) === "1" && esDeMonitoreo(window.location.pathname);

/** Monitorear a un agente que no atiende nada: se lo mira igual, por su pantalla. */
const DE_AGENTE = "agente-";
export const esDeAgente = (id: string) => id.startsWith(DE_AGENTE);
export const sesionDeAgente = (agenteId: string) => `${DE_AGENTE}${agenteId}`;
export const agenteDeSesion = (id: string) => id.slice(DE_AGENTE.length);
/** La dirección de una interacción o del monitoreo de un agente. */
export const direccionDe = (id: string) => (esDeAgente(id) ? `/reporteria/agentes/${agenteDeSesion(id)}` : `/reporteria/interacciones/${id}`);
export const esDeMonitoreo = (ruta: string) => ruta.startsWith("/reporteria/interacciones/") || ruta.startsWith("/reporteria/agentes/");

/** Ctrl+clic (Cmd+clic en Mac), Mayús+clic o clic con la ruedita: como en cualquier link, va en otra pestaña. */
export const esAparte = (e: { ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; button: number }) => e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1;
export const abrirAparte = (id: string) => window.open(`${ABRIR_EN_VENTANA}${id}`, "_blank", "noopener");
