// Notificaciones (ATLAS-1711): una sola bandeja por usuario, la misma en
// Olimpo y en Hermes. En esta etapa las escribe un supervisor; las alertas
// automáticas se suman después sobre la misma bandeja.
//
// MOCK: la bandeja se guarda en localStorage, así que dos pestañas del mismo
// navegador (una en Olimpo y otra en Hermes) ven lo mismo en el momento. El
// usuario es siempre Marina Acosta, en los dos aplicativos.
// REAL: la bandeja es del usuario y vive en el backend; cada aplicativo abierto
// recibe las nuevas en el momento, y leer o confirmar en uno se ve en el otro.

import { createMockStore } from "@/lib/mock-store";
import { agentes, campanias, gruposTrabajo } from "@/lib/mock-data";

export type Criticidad = "informativa" | "importante" | "critica";
/** De menor a mayor, en el orden en que se ofrecen al enviar. */
export const CRITICIDADES: Criticidad[] = ["informativa", "importante", "critica"];

/**
 * Segundos que queda en pantalla el aviso flotante. Las críticas no tienen
 * tiempo: quedan hasta que se confirma la lectura.
 */
export const SEGUNDOS_EN_PANTALLA = { informativa: 6, importante: 10 };

/** Opciones de "Recordar luego", en minutos. Las críticas no lo ofrecen. */
export const MINUTOS_RECORDAR = [5, 15, 30, 60];

export const MAX_ASUNTO = 100;
export const MAX_MENSAJE = 4096;

export type TipoDestino = "personas" | "grupos" | "campanias" | "todos";

export type AdjuntoNotificacion = {
  nombre: string;
  /** Ya formateado, ej. "1,2 MB". */
  tamano: string;
  esImagen: boolean;
  esAudio?: boolean;
  /** MOCK: solo los archivos chicos se guardan; el resto muestra nombre y tamaño. */
  url?: string;
};

export type Notificacion = {
  id: string;
  remitenteId: string;
  asunto: string;
  /** Mensaje en HTML; siempre se muestra saneado. */
  html: string;
  criticidad: Criticidad;
  adjuntos: AdjuntoNotificacion[];
  pideConfirmacion: boolean;
  porMail: boolean;
  enviada: string;
  destino: { tipo: TipoDestino; nombres: string[] };
  // La lista de personas se resuelve al enviar: quien entra después al grupo o
  // a la campaña no la recibe.
  // `recordar`: cuándo vuelve a aparecer, si la persona pidió que se la recuerden.
  destinatarios: { usuarioId: string; leida?: string; confirmada?: string; recordar?: string }[];
};

export const USUARIO_ACTUAL_ID = "ag-1";

export function nombreDe(usuarioId: string) {
  return agentes.find((a) => a.id === usuarioId)?.nombre ?? usuarioId;
}

// MOCK: se puede elegir a cualquier usuario, grupo o campaña del tenant.
// REAL: solo a quienes supervisa quien envía (ATLAS-1620) y con el permiso
// Notificar; olimpo-api vuelve a validar los dos al recibir el envío.
export function resolverDestinatarios(tipo: TipoDestino, ids: string[]): string[] {
  const habilitados = agentes.filter((a) => a.habilitado).map((a) => a.id);
  if (tipo === "todos") return habilitados.filter((id) => id !== USUARIO_ACTUAL_ID);
  let elegidos = ids;
  if (tipo === "grupos") elegidos = gruposTrabajo.filter((g) => ids.includes(g.id)).flatMap((g) => g.usuarioIds);
  if (tipo === "campanias") elegidos = campanias.filter((c) => ids.includes(c.id)).flatMap((c) => c.usuariosAsignados);
  // Cada persona una sola vez, y solo las habilitadas.
  return habilitados.filter((id) => elegidos.includes(id));
}

const SEED: Notificacion[] = [
  {
    id: "nt-5",
    remitenteId: "ag-3",
    asunto: "Caída del sistema de pagos",
    html: "<p>El sistema de pagos <b>no está respondiendo</b> desde las 16:40.</p><ul><li>No tomen promesas de pago con tarjeta.</li><li>Ofrezcan transferencia.</li></ul><p>Avisamos cuando se normalice.</p>",
    criticidad: "critica",
    adjuntos: [],
    pideConfirmacion: true,
    porMail: true,
    enviada: "2026-12-11T16:48:00-03:00",
    destino: { tipo: "campanias", nombres: ["Cobranzas"] },
    // Ya confirmada, para que el mock no arranque con una crítica fija en pantalla.
    destinatarios: [
      { usuarioId: "ag-1", leida: "2026-12-11T16:49:00-03:00", confirmada: "2026-12-11T16:49:00-03:00" },
      { usuarioId: "ag-2" },
      { usuarioId: "ag-6", leida: "2026-12-11T16:50:00-03:00" },
    ],
  },
  {
    id: "nt-4",
    remitenteId: "ag-5",
    asunto: "Nuevo speech de apertura",
    html: "<p>Desde el lunes usamos el speech adjunto en <b>todas</b> las llamadas salientes. Cualquier duda, hablenlo conmigo.</p>",
    criticidad: "importante",
    adjuntos: [
      { nombre: "Speech-diciembre.pdf", tamano: "240 KB", esImagen: false },
      { nombre: "Planilla-objeciones.xlsx", tamano: "58 KB", esImagen: false },
    ],
    pideConfirmacion: true,
    porMail: false,
    enviada: "2026-12-11T17:30:00-03:00",
    destino: { tipo: "grupos", nombres: ["Cobranzas"] },
    destinatarios: [{ usuarioId: "ag-1" }, { usuarioId: "ag-2" }, { usuarioId: "ag-7" }],
  },
  {
    id: "nt-3",
    remitenteId: "ag-1",
    asunto: "Cierre de mes",
    html: "<p>Recuerden dejar <b>tipificadas</b> todas las interacciones antes del viernes a las 18.</p>",
    criticidad: "importante",
    adjuntos: [],
    pideConfirmacion: true,
    porMail: true,
    enviada: "2026-12-10T09:15:00-03:00",
    destino: { tipo: "grupos", nombres: ["Ventas"] },
    destinatarios: [
      { usuarioId: "ag-2", leida: "2026-12-10T09:16:00-03:00", confirmada: "2026-12-10T09:17:00-03:00" },
      { usuarioId: "ag-15", leida: "2026-12-10T09:40:00-03:00", confirmada: "2026-12-10T09:40:00-03:00" },
      { usuarioId: "ag-16", leida: "2026-12-10T10:02:00-03:00" },
      { usuarioId: "ag-17" },
      { usuarioId: "ag-18" },
    ],
  },
  {
    id: "nt-2",
    remitenteId: "ag-5",
    asunto: "Capacitación de productos",
    html: "<p>El miércoles a las 15 hay capacitación de productos. El link llega el mismo día.</p>",
    criticidad: "informativa",
    adjuntos: [],
    pideConfirmacion: false,
    porMail: false,
    enviada: "2026-12-09T17:05:00-03:00",
    destino: { tipo: "todos", nombres: [] },
    destinatarios: [{ usuarioId: "ag-1", leida: "2026-12-09T17:30:00-03:00" }, { usuarioId: "ag-2" }],
  },
];

const store = createMockStore<Notificacion[]>("atlas-mock-notificaciones", SEED);
export const leerNotificaciones = store.read;
export const suscribirNotificaciones = store.subscribe;
export const notificacionesDelServidor = store.serverSnapshot;

/** Las que recibió el usuario actual, de la más nueva a la más vieja. */
export function recibidas(todas: Notificacion[]) {
  return todas.filter((n) => n.destinatarios.some((d) => d.usuarioId === USUARIO_ACTUAL_ID));
}

export function estadoPropio(n: Notificacion) {
  return n.destinatarios.find((d) => d.usuarioId === USUARIO_ACTUAL_ID);
}

// MOCK: solo la guarda en la bandeja; `porMail` queda anotado y no sale ningún mail.
// REAL: el backend valida y sanea, la entrega a cada aplicativo abierto y, con
// `porMail`, manda el asunto y el mensaje al email de cada usuario, sin los
// adjuntos. Los adjuntos se suben al almacenamiento del tenant.
export function enviarNotificacion(n: Omit<Notificacion, "id" | "remitenteId" | "enviada">) {
  const nueva: Notificacion = {
    ...n,
    // Una crítica siempre pide confirmación: es lo que la saca de la pantalla.
    pideConfirmacion: n.pideConfirmacion || n.criticidad === "critica",
    id: `nt-${Date.now()}`,
    remitenteId: USUARIO_ACTUAL_ID,
    enviada: new Date().toISOString(),
  };
  store.write([nueva, ...store.read()]);
}

function marcar(ids: string[], campo: "leida" | "confirmada") {
  const ahora = new Date().toISOString();
  store.write(
    store.read().map((n) =>
      ids.includes(n.id)
        ? {
            ...n,
            destinatarios: n.destinatarios.map((d) =>
              // Leerla cancela el recordatorio.
              d.usuarioId === USUARIO_ACTUAL_ID && !d[campo] ? { ...d, [campo]: ahora, recordar: undefined } : d
            ),
          }
        : n
    )
  );
}
/** Programa (o, sin fecha, borra) el recordatorio del usuario actual. */
// MOCK: el recordatorio lo dispara el navegador, así que Atlas tiene que estar
// abierto en alguna pestaña.
// REAL: lo dispara el backend, una vez por usuario, en todos sus aplicativos.
export function recordarLuego(id: string, cuando?: Date) {
  store.write(
    store.read().map((n) =>
      n.id === id
        ? {
            ...n,
            destinatarios: n.destinatarios.map((d) =>
              d.usuarioId === USUARIO_ACTUAL_ID ? { ...d, recordar: cuando?.toISOString() } : d
            ),
          }
        : n
    )
  );
}
export const marcarLeidas = (ids: string[]) => marcar(ids, "leida");
export const confirmarLectura = (id: string) => marcar([id], "confirmada");