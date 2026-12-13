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

export type MotivoFin = "resuelta" | "atendida" | "cerrada" | "pausada" | "eliminada";

/** A quién o a qué le pasó. */
export type Caso = {
  sobre: string;
  donde?: string;
  hechos: string[];
  inicio: string;
  /** Quién se ocupó de este caso, solo o junto con los demás. */
  atendido?: { usuarioId: string; cuando: string; comentario?: string };
  fin?: string;
  /** Si no dejó de pasar solo: quién lo dio por terminado desde «Ver activas». */
  cerradoPor?: string;
};

/** Desde que avisa hasta que la atienden. Si después aparece un caso nuevo, empieza otra. */
export type Vuelta = {
  inicio: string;
  insistio?: string;
  /** El que salió junto con el aviso, y el de cuando nadie la atendió. */
  mailEnviado?: string;
  mailSinAtender?: string;
  atendida?: { usuarioId: string; cuando: string; comentario?: string };
};

/**
 * Solo en las automáticas (ATLAS-1712): lo que pasó, compartido por todos los
 * que recibieron el aviso. La atiende uno y deja de avisarles a los demás. Hay
 * una sola por alerta: los casos que aparecen mientras sigue activa se suman.
 */
export type Situacion = Vuelta & {
  alertaId: string;
  /** Pasó en un momento (una marca, un corte): termina solo cuando alguien la atiende. */
  instantanea: boolean;
  // Cómo estaba configurada la alerta cuando avisó.
  criticidad: Criticidad;
  insistencia: "no" | "repetir" | "subir";
  minutosInsistir: number;
  minutosMail?: number;
  // Lo que fue pasando.
  casos: Caso[];
  anteriores: Vuelta[];
  fin?: { cuando: string; motivo: MotivoFin };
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
  /** Cuándo sale. Si todavía no llegó, está programada y solo la ve quien la envía. */
  enviada: string;
  /** Desde cuándo deja de avisar. Sin fecha, no vence. */
  vence?: string;
  /** Lo elegido en la vigencia, para volver a mostrarlo al editar una programada. */
  vigencia?: Vigencia;
  situacion?: Situacion;
  destino: { tipo: TipoDestino; nombres: string[]; ids?: string[] };
  // La lista de personas se resuelve al enviar: quien entra después al grupo o
  // a la campaña no la recibe.
  // `recordar`: cuándo vuelve a aparecer, si la persona pidió que se la recuerden.
  // `casosPropios`: es un agente de la campaña o del grupo. Ve y atiende
  // solo los casos de los suyos.
  destinatarios: { usuarioId: string; leida?: string; confirmada?: string; recordar?: string; casosPropios?: string[] }[];
};

export const USUARIO_ACTUAL_ID = "ag-1";
/** Remitente de las automáticas. */
export const ATLAS_ID = "atlas";

export function nombreDe(usuarioId: string) {
  if (usuarioId === ATLAS_ID) return "Atlas";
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

// Las de ejemplo se cuentan desde ahora, para que «hace 4 min» tenga sentido.
const hace = (minutos: number) => new Date(Date.now() - minutos * 60_000).toISOString();
const SUPERVISORES = ["ag-1", "ag-3", "ag-5"];
const automatica = (
  id: string,
  minutos: number,
  asunto: string,
  casos: Caso[],
  criticidad: Criticidad,
  situacion: Pick<Situacion, "alertaId"> & Partial<Situacion>
): Notificacion => ({
  id, remitenteId: ATLAS_ID, asunto, html: textoDeCasos(casos), criticidad, adjuntos: [], pideConfirmacion: false, porMail: false,
  enviada: hace(minutos),
  destino: { tipo: "personas", nombres: [] },
  destinatarios: SUPERVISORES.map((usuarioId) => ({ usuarioId })),
  situacion: {
    instantanea: false, criticidad, insistencia: "no", minutosInsistir: 5, inicio: hace(minutos), anteriores: [], ...situacion,
    casos: situacion.atendida ? casos.map((c) => ({ ...c, atendido: situacion.atendida })) : casos,
  },
});

/** El mensaje: los casos que siguen pasando o, si terminó, los que hubo. */
function textoDeCasos(casos: Caso[]) {
  const seguro = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const siguen = casos.filter((c) => !c.fin);
  const partes = (siguen.length > 0 ? siguen : casos).map(
    (c) => `<b>${seguro(c.sobre)}</b>${c.donde ? ` · ${seguro(c.donde)}` : ""}. ${c.hechos.map(seguro).join(" ")}`
  );
  return partes.length === 1 ? `<p>${partes[0]}</p>` : `<ul>${partes.map((p) => `<li>${p}</li>`).join("")}</ul>`;
}

const ALMUERZO = ["Lleva más de 20 minutos en Almuerzo."];
const SEED: Notificacion[] = [
  automatica("sit-1", 3, "VIP esperando", [
    { sobre: "Llamada de Carla Núñez", donde: "Cobranzas Activa PCP", hechos: ["El cliente tiene la etiqueta VIP.", "Espera en cola hace más de 1 minuto."], inicio: hace(3) },
  ], "importante", { alertaId: "al-6" }),
  automatica("sit-2", 9, "Almuerzo largo en Cobranzas", [
    { sobre: "Julián Ferreyra", donde: "Cobranzas", hechos: ALMUERZO, inicio: hace(9) },
    { sobre: "Valentina Ríos", donde: "Cobranzas", hechos: ALMUERZO, inicio: hace(7) },
  ], "importante", {
    alertaId: "al-1",
    atendida: { usuarioId: "ag-5", cuando: hace(6), comentario: "Hablé con los dos, vuelven en 5 minutos." },
  }),
  automatica("sit-3", 14, "Nadie para atender la cola", [
    { sobre: "Cobranzas Mora Tardía", hechos: ["Tiene interacciones en cola y ningún agente disponible."], inicio: hace(14) },
  ], "critica", {
    alertaId: "al-2", insistencia: "repetir", insistio: hace(9), mailEnviado: hace(14),
    atendida: { usuarioId: "ag-3", cuando: hace(8), comentario: "Paso dos agentes de Cobranzas Activa." },
  }),
  automatica("sit-4", 95, "Almuerzo largo en Cobranzas", [
    { sobre: "Diego Sosa", donde: "Cobranzas", hechos: ALMUERZO, inicio: hace(95), fin: hace(88) },
  ], "importante", { alertaId: "al-1", fin: { cuando: hace(88), motivo: "resuelta" } }),
  {
    id: "nt-6",
    remitenteId: "ag-1",
    asunto: "Horario de enero",
    html: "<p>Desde hoy la campaña atiende de <b>8 a 20</b>. Revisen su turno.</p>",
    criticidad: "importante",
    adjuntos: [],
    pideConfirmacion: true,
    porMail: false,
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
    porMail: true,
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
    porMail: false,
    enviada: "2026-12-09T17:05:00-03:00",
    destino: { tipo: "todos", nombres: [] },
    destinatarios: [{ usuarioId: "ag-1" }, { usuarioId: "ag-2", leida: "2026-12-09T17:30:00-03:00" }],
  },
];

const store = createMockStore<Notificacion[]>("atlas-mock-notificaciones-9", SEED);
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

/** Todavía no salió: solo la ve quien la envía, en Enviadas. */
export function estaProgramada(n: Notificacion, ahora = Date.now()) {
  return Date.parse(n.enviada) > ahora;
}

/** Una escrita por una persona a la que se le pasó la fecha. */
export function estaVencida(n: Notificacion, ahora = Date.now()) {
  return !!n.vence && Date.parse(n.vence) <= ahora;
}

/** Ya no avisa: venció o terminó. En el panel se ve solo con el filtro «Finalizadas». */
export function estaFinalizada(n: Notificacion, ahora = Date.now()) {
  return estaVencida(n, ahora) || !!n.situacion?.fin;
}

/** Automática que sigue pasando y de la que nadie se ocupó. */
export const sinAtender = (n: Notificacion) => !!n.situacion && !n.situacion.atendida && !n.situacion.fin;

export const minutosDesde = (iso: string, ahora = Date.now()) => Math.max(0, Math.floor((ahora - Date.parse(iso)) / 60_000));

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
  return todas
    .filter((n) => !estaProgramada(n, ahora) && n.destinatarios.some((d) => d.usuarioId === USUARIO_ACTUAL_ID))
    .map(comoLaVe);
}

/** Nadie tiene que ocuparse más de estos casos. */
const resueltos = (casos: Caso[]) => casos.every((c) => c.fin || c.atendido);

/** Cada vez que un caso empieza con los anteriores ya resueltos, es un aviso nuevo. */
function vueltasDe(casos: Caso[]): Vuelta[] {
  const grupos: Caso[][] = [];
  for (const c of casos) {
    const ultimo = grupos.at(-1);
    const seSuma = ultimo?.some((x) => x.inicio === c.inicio || !((x.atendido?.cuando ?? x.fin ?? "9") < c.inicio));
    if (ultimo && seSuma) ultimo.push(c);
    else grupos.push([c]);
  }
  return grupos.map((g) => ({ inicio: g[0].inicio, atendida: ultimoAtendido(g) }));
}

/**
 * Un agente la ve como si fuera solo de su campaña o su grupo: queda atendida y
 * termina por lo que pasa en lo suyo, aunque la alerta siga en otro lado.
 */
function comoLaVe(n: Notificacion): Notificacion {
  const propios = estadoPropio(n)?.casosPropios;
  const s = n.situacion;
  if (!s || !propios) return n;
  const casos = s.casos.filter((c) => propios.includes(c.sobre));
  const terminaron = casos.every((c) => c.fin);
  const vueltas = vueltasDe(casos);
  const pendiente = casos.some((c) => !c.fin && !c.atendido);
  return {
    ...n,
    html: textoDeCasos(casos),
    criticidad: pendiente ? n.criticidad : s.criticidad,
    situacion: {
      ...s,
      casos,
      inicio: vueltas.at(-1)?.inicio ?? s.inicio,
      anteriores: vueltas.slice(0, -1),
      insistio: pendiente ? s.insistio : undefined,
      atendida: pendiente ? undefined : ultimoAtendido(casos),
      fin: s.fin ?? (terminaron ? { cuando: casos.at(-1)?.fin ?? s.inicio, motivo: "resuelta" } : undefined),
    },
  };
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

// MOCK: solo la guarda en la bandeja; `porMail` queda anotado y no sale ningún mail.
// REAL: el backend valida y sanea, la entrega a cada aplicativo abierto y, con
// `porMail`, manda el asunto y el mensaje al email de cada usuario, sin los
// adjuntos. Los adjuntos se suben al almacenamiento del tenant.
//
// MOCK: una programada guarda las personas al escribirla y aparece cuando el
// navegador llega a la hora.
// REAL: la despacha el backend a su hora, aunque quien la escribió no esté
// conectado, y recién ahí resuelve a qué personas les llega y manda el mail.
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
// --- Automáticas (ATLAS-1712) -----------------------------------------------
// MOCK: las dispara un botón de prueba y el paso del tiempo lo mira el navegador.
// REAL: lo lleva el backend, una sola vez para todos los que la recibieron.

function cambiarSituacion(id: string, cambios: (s: Situacion, n: Notificacion) => Partial<Situacion>) {
  store.write(
    store.read().map((n) => (n.id === id && n.situacion ? { ...n, situacion: { ...n.situacion, ...cambios(n.situacion, n) } } : n))
  );
}

export const casosActivos = (n: Notificacion) => n.situacion?.casos.filter((c) => !c.fin) ?? [];
export const activaDe = (alertaId: string) =>
  store.read().find((n) => n.situacion?.alertaId === alertaId && !n.situacion.fin);

/**
 * Pasó algo. Si la alerta ya está activa, se suma a ese aviso: sin atender, en
 * silencio; ya atendida, vuelve a avisarles a todos.
 */
export function dispararAutomatica(
  n: Pick<Notificacion, "asunto" | "porMail"> & { otrasPersonas: string[] },
  configurada: Pick<Situacion, "alertaId" | "instantanea" | "criticidad" | "insistencia" | "minutosInsistir" | "minutosMail">,
  // `agentes`: a quiénes más les llega ese caso, si la alerta lo pide.
  nuevos: (Omit<Caso, "inicio"> & { agentes?: string[] })[]
) {
  const ahora = new Date().toISOString();
  const casos: Caso[] = nuevos.map(({ sobre, donde, hechos }) => ({ sobre, donde, hechos, inicio: ahora }));
  // MOCK: sin el permiso Notificar, el usuario se prueba como agente y no supervisa.
  const supervisan = SUPERVISORES.filter((id) => id !== USUARIO_ACTUAL_ID || permisoNotificar.read());
  const atienden = [...new Set([...supervisan, ...n.otrasPersonas])].map((usuarioId) => ({ usuarioId }));
  const activa = activaDe(configurada.alertaId);
  const s = activa?.situacion;
  // Quien además supervisa la recibe como supervisor. A un agente no le vuelve a
  // aparecer porque se sume un caso de otra campaña o de otro grupo.
  // REAL: solo a los agentes conectados en ese momento, y nunca por mail.
  const conAgentes = (previos: Notificacion["destinatarios"], base: Notificacion["destinatarios"]) => {
    const agentes = previos.filter((d) => d.casosPropios && !base.some((b) => b.usuarioId === d.usuarioId));
    for (const c of nuevos)
      for (const usuarioId of c.agentes ?? []) {
        if (base.some((d) => d.usuarioId === usuarioId)) continue;
        const i = agentes.findIndex((d) => d.usuarioId === usuarioId);
        if (i < 0) agentes.push({ usuarioId, casosPropios: [c.sobre] });
        else {
          const suyos = agentes[i].casosPropios ?? [];
          // Si ya estaba todo lo suyo atendido, es un aviso nuevo: vuelve a estar sin leer.
          const deNuevo = resueltos(s?.casos.filter((x) => suyos.includes(x.sobre)) ?? []);
          agentes[i] = { ...(deNuevo ? { usuarioId } : agentes[i]), casosPropios: [...new Set([...suyos, c.sobre])] };
        }
      }
    return [...base, ...agentes];
  };
  const vuelta: Vuelta = { inicio: ahora, mailEnviado: n.porMail ? ahora : undefined };
  if (activa && s) {
    const todos = [...s.casos, ...casos];
    const { inicio, insistio, mailEnviado, mailSinAtender, atendida } = s;
    const sumada: Notificacion = s.atendida
      ? {
          ...activa,
          // Vuelve a avisar con la alerta como está configurada ahora.
          asunto: n.asunto,
          porMail: n.porMail,
          criticidad: configurada.criticidad,
          enviada: ahora,
          destinatarios: conAgentes(activa.destinatarios, atienden),
          situacion: {
            ...s,
            ...configurada,
            insistio: undefined,
            mailSinAtender: undefined,
            atendida: undefined,
            ...vuelta,
            casos: todos,
            anteriores: [...s.anteriores, { inicio, insistio, mailEnviado, mailSinAtender, atendida }],
          },
        }
      : {
          ...activa,
          destinatarios: conAgentes(activa.destinatarios, activa.destinatarios.filter((d) => !d.casosPropios)),
          situacion: { ...s, casos: todos },
        };
    store.write([{ ...sumada, html: textoDeCasos(todos) }, ...store.read().filter((x) => x.id !== activa.id)]);
    return;
  }
  store.write([
    {
      id: `sit-${Date.now()}`,
      remitenteId: ATLAS_ID,
      asunto: n.asunto,
      html: textoDeCasos(casos),
      criticidad: configurada.criticidad,
      adjuntos: [],
      pideConfirmacion: false,
      porMail: n.porMail,
      enviada: ahora,
      destino: { tipo: "personas", nombres: [] },
      destinatarios: conAgentes([], atienden),
      situacion: { ...configurada, ...vuelta, casos, anteriores: [] },
    },
    ...store.read(),
  ]);
}

function ultimoAtendido(casos: Caso[]) {
  return casos.flatMap((c) => c.atendido ?? []).sort((a, b) => Date.parse(b.cuando) - Date.parse(a.cuando))[0];
}

/**
 * Cambia los casos que siguen activos y deja la situación al día: si todos
 * tienen quién se ocupe queda atendida, y si no queda ninguno, termina.
 */
function cambiarCasos(id: string, cambios: (c: Caso, n: Notificacion) => Partial<Caso>, motivo: MotivoFin) {
  const cuando = new Date().toISOString();
  store.write(
    store.read().map((n) => {
      const s = n.situacion;
      if (n.id !== id || !s || s.fin) return n;
      const casos = s.casos.map((c) => (c.fin ? c : { ...c, ...cambios(c, n) }));
      const faltan = casos.some((c) => !c.fin && !c.atendido);
      return {
        ...n,
        html: textoDeCasos(casos),
        situacion: {
          ...s,
          casos,
          atendida: s.atendida ?? (faltan ? undefined : ultimoAtendido(casos)),
          fin: casos.every((c) => c.fin) ? { cuando, motivo } : undefined,
        },
      };
    })
  );
}

/** La atiende uno por todos, con todos los casos que ve. Si otro llegó antes, vale el primero. */
export function atender(id: string, comentario = "", usuarioId = USUARIO_ACTUAL_ID) {
  // Si otro llegó antes, su comentario no se pisa.
  const n = store.read().find((x) => x.id === id);
  const pendiente = !!n && sinAtender(comoLaVe(n));
  const propios = n?.destinatarios.find((d) => d.usuarioId === usuarioId)?.casosPropios;
  atenderCasos(id, (c) => !propios || propios.includes(c.sobre), usuarioId);
  if (pendiente && comentario.trim()) comentar(id, comentario);
}
/** Todos, desde «Ver activas». */
export const atenderTodos = (id: string) => atenderCasos(id, () => true, USUARIO_ACTUAL_ID);
/** Uno solo, desde «Ver activas»: el aviso sigue mientras quede otro sin atender. */
export const atenderCaso = (id: string, inicio: string, sobre: string) =>
  atenderCasos(id, (c) => c.inicio === inicio && c.sobre === sobre, USUARIO_ACTUAL_ID);

function atenderCasos(id: string, cuales: (c: Caso) => boolean, usuarioId: string) {
  const cuando = new Date().toISOString();
  cambiarCasos(
    id,
    (c, n) => {
      if (c.atendido || !cuales(c)) return {};
      // Lo que pasó en un momento termina al atenderlo.
      return { atendido: { usuarioId, cuando }, fin: n.situacion?.instantanea ? cuando : undefined };
    },
    "atendida"
  );
}

/**
 * Da por terminado un caso, o todos, que quedó abierto aunque ya no pase.
 */
// REAL: si todavía está pasando, ese caso no vuelve a avisar hasta que deje de
// pasar y pase otra vez.
export function cerrarCasos(id: string, cual?: { inicio: string; sobre: string }) {
  const cuando = new Date().toISOString();
  cambiarCasos(
    id,
    (c) => (!cual || (c.inicio === cual.inicio && c.sobre === cual.sobre) ? { fin: cuando, cerradoPor: USUARIO_ACTUAL_ID } : {}),
    "cerrada"
  );
}
/** Quien la atendió puede sumar el comentario después. */
export function comentar(id: string, comentario: string) {
  cambiarSituacion(id, (s) => {
    // Va en lo último que atendió, aunque mientras escribía se haya sumado otro caso.
    const mia = ultimoAtendido(s.casos.filter((c) => c.atendido?.usuarioId === USUARIO_ACTUAL_ID));
    const con = <A extends { usuarioId: string; cuando: string }>(a?: A) =>
      a && a.usuarioId === mia?.usuarioId && a.cuando === mia.cuando ? { ...a, comentario: comentario.trim() || undefined } : a;
    return {
      atendida: con(s.atendida),
      casos: s.casos.map((c) => ({ ...c, atendido: con(c.atendido) })),
      anteriores: s.anteriores.map((v) => ({ ...v, atendida: con(v.atendida) })),
    };
  });
}
/** Deja de pasar en uno de los casos o en todos. Sin casos, termina. */
export function resolver(id: string, soloElPrimero = false) {
  const cuando = new Date().toISOString();
  cambiarCasos(id, (c, n) => (!soloElPrimero || casosActivos(n)[0] === c ? { fin: cuando } : {}), "resuelta");
}
/** Al pausar o eliminar una alerta, lo que tenga activo termina. */
export function terminarDeAlerta(alertaId: string, motivo: MotivoFin) {
  const cuando = new Date().toISOString();
  store.write(
    store.read().map((n) =>
      n.situacion?.alertaId === alertaId && !n.situacion.fin
        ? { ...n, situacion: { ...n.situacion, fin: { cuando, motivo } } }
        : n
    )
  );
}

/** Lo que toca si nadie la atendió: insistir una vez y, si se pidió, mandar el mail. */
export function avanzarAutomaticas() {
  const ahora = Date.now();
  const cumplio = (s: Situacion, minutos: number) => ahora - Date.parse(s.inicio) >= minutos * 60_000;
  let cambio = false;
  const todas = store.read().map((n) => {
    const s = n.situacion;
    if (!s || !sinAtender(n)) return n;
    const insiste = s.insistencia !== "no" && !s.insistio && cumplio(s, s.minutosInsistir);
    const manda = s.minutosMail !== undefined && !s.mailSinAtender && cumplio(s, s.minutosMail);
    if (!insiste && !manda) return n;
    cambio = true;
    const cuando = new Date(ahora).toISOString();
    return {
      ...n,
      criticidad: insiste && s.insistencia === "subir" ? ("critica" as const) : n.criticidad,
      // Al insistir vuelve a contar como sin leer.
      destinatarios: insiste
        ? n.destinatarios.map((d) => ({ usuarioId: d.usuarioId, casosPropios: d.casosPropios }))
        : n.destinatarios,
      situacion: { ...s, insistio: insiste ? cuando : s.insistio, mailSinAtender: manda ? cuando : s.mailSinAtender },
    };
  });
  if (cambio) store.write(todas);
}
/** MOCK: adelanta el reloj de una, para no esperar los minutos configurados. */
export function adelantarReloj(id: string) {
  cambiarSituacion(id, (s) => ({
    inicio: new Date(Date.now() - Math.max(s.minutosInsistir, s.minutosMail ?? 0) * 60_000).toISOString(),
  }));
  avanzarAutomaticas();
}

/** Las que siguen pasando, atendidas o no, de todas las alertas o de una. */
export function useActivas(alertaId?: string) {
  const todas = useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
  return todas.filter((n) => n.situacion && !n.situacion.fin && (!alertaId || n.situacion.alertaId === alertaId));
}
