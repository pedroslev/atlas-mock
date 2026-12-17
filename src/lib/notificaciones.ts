// Notificaciones (ATLAS-1711): una sola bandeja por usuario, la misma en
// Olimpo y en Hermes. En esta etapa las escribe un supervisor; las alertas
// automáticas se suman después sobre la misma bandeja.
//
// MOCK: la bandeja se guarda en localStorage, así que dos pestañas del mismo
// navegador (una en Olimpo y otra en Hermes) ven lo mismo en el momento. El
// usuario es siempre Marina Acosta, en los dos aplicativos.
// REAL: la bandeja es del usuario y vive en el backend; cada aplicativo abierto
// recibe las nuevas en el momento, y leer o confirmar en uno se ve en el otro.

import { useSyncExternalStore } from "react";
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

/** Hasta cuándo avisa. Cuenta desde que sale, no desde que se escribe. */
export type Vigencia = "hoy" | "24h" | "7d" | "fecha" | "nunca";
export const VIGENCIAS: Vigencia[] = ["hoy", "24h", "7d", "fecha", "nunca"];
/** La que viene elegida según la criticidad; se puede cambiar en cada envío. */
export const VIGENCIA_SUGERIDA: Record<Criticidad, Vigencia> = {
  informativa: "7d",
  importante: "7d",
  critica: "24h",
};

export const MAX_ASUNTO = 100;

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
  /** Cuándo sale. Si todavía no llegó, está programada y solo la ve quien la envía. */
  enviada: string;
  /** Desde cuándo deja de avisar. Sin fecha, no vence. */
  vence?: string;
  /** Lo elegido en la vigencia, para volver a mostrarlo al editar una programada. */
  vigencia?: Vigencia;
  destino: { tipo: TipoDestino; nombres: string[]; ids?: string[] };
  // La lista de personas se resuelve al enviar: quien entra después al grupo o
  // a la campaña no la recibe.
  // `recordar`: cuándo vuelve a aparecer, si la persona pidió que se la recuerden.
  destinatarios: { usuarioId: string; leida?: string; confirmada?: string; recordar?: string }[];
  /** Una programada que a su hora no salió: quien la escribió perdió el permiso o ya no supervisa a nadie de los elegidos. */
  noSalio?: "permiso" | "nadie";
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
  // MOCK: una programada que no salió, para ver cómo queda en Enviadas.
  // REAL: `argos-worker` la marca a su hora con el motivo.
  {
    id: "nt-7",
    remitenteId: "ag-1",
    asunto: "Capacitación del viernes",
    html: "<p>El viernes a las 10 hay capacitación del producto nuevo.</p>",
    criticidad: "informativa",
    adjuntos: [],
    pideConfirmacion: false,
    enviada: "2026-12-15T09:00:00-03:00",
    vigencia: "7d",
    destino: { tipo: "campanias", nombres: ["Retención"], ids: ["cmp-retencion"] },
    destinatarios: [],
    noSalio: "nadie",
  },
  {
    id: "nt-6",
    remitenteId: "ag-1",
    asunto: "Horario de enero",
    html: "<p>Desde hoy la campaña atiende de <b>8 a 20</b>. Revisen su turno.</p>",
    criticidad: "importante",
    adjuntos: [],
    pideConfirmacion: true,
    enviada: "2027-01-04T08:00:00-03:00",
    vence: "2027-01-11T08:00:00-03:00",
    vigencia: "7d",
    destino: { tipo: "grupos", nombres: ["Ventas"], ids: ["wg-ventas"] },
    destinatarios: [
      { usuarioId: "ag-2" },
      { usuarioId: "ag-15" },
      { usuarioId: "ag-16" },
      { usuarioId: "ag-17" },
      { usuarioId: "ag-18" },
    ],
  },
  {
    id: "nt-5",
    remitenteId: "ag-3",
    asunto: "Caída del sistema de pagos",
    html: "<p>El sistema de pagos <b>no está respondiendo</b> desde las 16:40.</p><ul><li>No tomen promesas de pago con tarjeta.</li><li>Ofrezcan transferencia.</li></ul><p>Avisamos cuando se normalice.</p>",
    criticidad: "critica",
    adjuntos: [],
    pideConfirmacion: true,
    enviada: "2026-12-11T16:48:00-03:00",
    vence: "2026-12-11T23:59:00-03:00",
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
    enviada: "2026-12-10T09:15:00-03:00",
    vence: "2026-12-11T18:00:00-03:00",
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
    enviada: "2026-12-09T17:05:00-03:00",
    destino: { tipo: "todos", nombres: [] },
    destinatarios: [{ usuarioId: "ag-1" }, { usuarioId: "ag-2", leida: "2026-12-09T17:30:00-03:00" }],
  },
];

const store = createMockStore<Notificacion[]>("atlas-mock-notificaciones-7", SEED);
export const leerNotificaciones = store.read;
export const suscribirNotificaciones = store.subscribe;
export const notificacionesDelServidor = store.serverSnapshot;

// Permiso Notificar: con él se ven el envío y Enviadas, en Olimpo y en Hermes.
// MOCK: un interruptor en el inicio de Hermes, para ver las dos formas.
// REAL: sale del grupo de trabajo del usuario (ATLAS-1620).
const permisoNotificar = createMockStore<boolean>("atlas-mock-permiso-notificar", true);
export const cambiarPermisoNotificar = permisoNotificar.write;
export function usePuedeNotificar() {
  return useSyncExternalStore(permisoNotificar.subscribe, permisoNotificar.read, permisoNotificar.serverSnapshot);
}

// Con Hermes abierto, los avisos (en pantalla y del navegador) salen solo en
// Hermes: Olimpo actualiza la campana y el panel.
// MOCK: cada pestaña de Hermes late cada 2 s en localStorage.
// REAL: olimpo-api mira si el usuario tiene sesión de agente en Valkey.
const CLAVE_HERMES = "atlas-mock-hermes-abierto";
/** Anota que Hermes está abierto mientras dure; devuelve con qué dejar de anotarlo. */
export function latirHermes() {
  const latir = () => window.localStorage.setItem(CLAVE_HERMES, String(Date.now()));
  const salir = () => window.localStorage.removeItem(CLAVE_HERMES);
  latir();
  const reloj = setInterval(latir, 2000);
  window.addEventListener("pagehide", salir);
  return () => {
    clearInterval(reloj);
    window.removeEventListener("pagehide", salir);
    salir();
  };
}
// Chrome frena a un latido por minuto las pestañas de fondo: el margen lo cubre.
// Al cerrar Hermes la clave se borra en el momento.
export function hermesAbierto() {
  return Date.now() - Number(window.localStorage.getItem(CLAVE_HERMES) ?? 0) < 90_000;
}

/** Todavía no salió: solo la ve quien la envía, en Enviadas. */
export function estaProgramada(n: Notificacion, ahora = Date.now()) {
  return !n.noSalio && Date.parse(n.enviada) > ahora;
}

/** Ya no avisa; en el panel se ve solo con el filtro «Vencidas». */
export function estaVencida(n: Notificacion, ahora = Date.now()) {
  return !!n.vence && Date.parse(n.vence) <= ahora;
}

/** Si entre los dos momentos salió o venció alguna. */
export function huboCambioDeHora(todas: Notificacion[], desde: number, hasta: number) {
  return todas.some((n) =>
    [n.enviada, n.vence].some((f) => f && Date.parse(f) > desde && Date.parse(f) <= hasta)
  );
}

/** Cuándo vence una notificación que sale en `salida`. */
export function calcularVencimiento(vigencia: Vigencia, salida: Date, fecha: string): string | undefined {
  if (vigencia === "nunca") return undefined;
  if (vigencia === "fecha") return new Date(fecha).toISOString();
  const vence = new Date(salida);
  if (vigencia === "hoy") vence.setHours(23, 59, 59, 0);
  else vence.setDate(vence.getDate() + (vigencia === "24h" ? 1 : 7));
  return vence.toISOString();
}

/** Las que le llegaron al usuario actual. Las programadas todavía no. */
export function recibidas(todas: Notificacion[], ahora = Date.now()) {
  return todas.filter(
    (n) => !estaProgramada(n, ahora) && !n.noSalio && n.destinatarios.some((d) => d.usuarioId === USUARIO_ACTUAL_ID)
  );
}

export function estadoPropio(n: Notificacion) {
  return n.destinatarios.find((d) => d.usuarioId === USUARIO_ACTUAL_ID);
}

// Ingresar a Atlas es iniciar sesión o volver a abrirlo. Recargar o pasar de
// Olimpo a Hermes no lo es.
// MOCK: cuenta como ingreso cada pestaña nueva y entrar después de cerrar sesión.
// REAL: lo sabe la sesión del usuario, una sola vez aunque abra varias pestañas.
const CLAVE_INGRESO = "atlas-mock-notificaciones-ingreso";
export function esIngreso() {
  const nuevo = !window.sessionStorage.getItem(CLAVE_INGRESO);
  window.sessionStorage.setItem(CLAVE_INGRESO, "1");
  return nuevo;
}
export function olvidarIngreso() {
  window.sessionStorage.removeItem(CLAVE_INGRESO);
}

// MOCK: solo la guarda en la bandeja del navegador.
// REAL: `argos-worker` valida, la guarda y la entrega a cada aplicativo
// abierto. Los adjuntos se suben al almacenamiento del tenant.
//
// MOCK: una programada guarda las personas al escribirla y aparece cuando el
// navegador llega a la hora.
// REAL: la despacha el backend a su hora, aunque quien la escribió no esté
// conectado, y recién ahí resuelve a qué personas les llega.
export function enviarNotificacion(n: Omit<Notificacion, "id" | "remitenteId">) {
  const nueva: Notificacion = {
    ...n,
    // Una crítica siempre pide confirmación: es lo que la saca de la pantalla.
    pideConfirmacion: n.pideConfirmacion || n.criticidad === "critica",
    id: `nt-${Date.now()}`,
    remitenteId: USUARIO_ACTUAL_ID,
  };
  store.write([nueva, ...store.read()]);
}

/**
 * Guarda los cambios de una programada, o la manda ya si se cambió a «Ahora».
 * Devuelve false si mientras tanto salió o se canceló: ahí ya no se edita.
 */
// REAL: lo controla el backend al guardar, en el mismo paso que la despacha.
export function editarProgramada(id: string, cambios: Omit<Notificacion, "id" | "remitenteId">) {
  if (!store.read().some((n) => n.id === id && estaProgramada(n))) return false;
  store.write(
    store.read().map((n) =>
      n.id === id
        ? { ...n, ...cambios, pideConfirmacion: cambios.pideConfirmacion || cambios.criticidad === "critica" }
        : n
    )
  );
  return true;
}

/** Cancela una programada antes de que salga: no le llega a nadie. */
export function cancelarProgramada(id: string) {
  store.write(store.read().filter((n) => n.id !== id || !estaProgramada(n)));
}

function marcar(ids: string[], campo: "leida" | "confirmada") {
  const ahora = new Date().toISOString();
  store.write(
    store.read().map((n) =>
      ids.includes(n.id)
        ? {
            ...n,
            destinatarios: n.destinatarios.map((d) =>
              // Abrirla o confirmarla cancela el recordatorio, aunque ya se hubiera leído.
              d.usuarioId === USUARIO_ACTUAL_ID && (!d[campo] || d.recordar)
                ? { ...d, [campo]: d[campo] ?? ahora, recordar: undefined }
                : d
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