// Interacciones de ejemplo para la pantalla de interacción (ATLAS-1585).
// MOCK: conversaciones inventadas. Las que están en curso avanzan solas y terminan a los pocos
// segundos, para poder ver el paso de en curso a terminada.
// REAL: los datos salen del historial de interacciones; el audio, la pantalla y la transcripción,
// del almacenamiento del tenant. La transcripción en vivo de voz hoy no existe en Atlas.

import { agentes, campanias } from "@/lib/mock-data";
import type { Cliente } from "@/lib/mock-clientes";

export type CanalInteraccion = "llamada" | "webcall" | "videollamada" | "chat";
export type FaseInteraccion = "curso" | "procesando" | "terminada";
export type Frase = { seg: number; quien: "agente" | "cliente"; texto: string };

/**
 * Una imagen de la interacción. REAL: cada una es un archivo aparte, con su desfase en el archivo
 * de tiempos de la grabación (cuentas-de-videollamada, etapa 2) o, en los monitores, del asesor.
 */
export type Fuente = {
  id: string;
  tipo: "camara" | "compartida" | "monitor";
  de: "cliente" | "agente";
  /** Número de monitor. */
  n?: number;
  /** Tramo en el que existe. Sin tramo, toda la interacción. */
  desde?: number;
  hasta?: number;
};
export type Mensaje = {
  seg: number;
  quien: "cliente" | "agente" | "bot" | "sistema" | "supervisor";
  texto: string;
  archivo?: { nombre: string; peso: string; imagen?: boolean };
  /** Lo ve solo el agente: es un susurro. */
  privado?: boolean;
  /** El supervisor se quedó con la conversación: desde acá el agente no escribe más. */
  toma?: boolean;
};

export type Interaccion = {
  id: string;
  canal: CanalInteraccion;
  sentido: "entrante" | "saliente";
  fase: FaseInteraccion;
  cliente: string;
  contacto: string;
  agenteId: string;
  campaniaId: string;
  inicio: string;
  /** Segundos. En las que están en curso, cuánto llevaba al abrir la pantalla. */
  duracion: number;
  /** MOCK: le ingresa al agente mientras se lo monitorea, a estos segundos. No figura en las tablas. */
  llega?: number;
  clasificacion?: string;
  conPantalla: boolean;
  marcas: { seg: number; texto: string }[];
  esperas: { desde: number; hasta: number }[];
  frases: Frase[];
  /** Otro supervisor que está participando: de a uno por vez. */
  otroSupervisor?: { nombre: string; accion: "susurrar" | "intervenir" | "tomar" };
  /** Cuántos monitores del agente se graban. */
  monitores?: number;
  compartidas?: Fuente[];
  /** El chat de una webcall o una videollamada, si la cuenta lo tiene. En un chat, la conversación. */
  chat?: Mensaje[];
};

const guion = (textos: string[], paso: number, desde = 3): Frase[] =>
  textos.map((texto, i) => ({ seg: desde + i * paso, quien: i % 2 === 0 ? "agente" : "cliente", texto }));

/** En curso: al abrir ya pasó más de la mitad y el resto va llegando. */
const guionVivo = (textos: string[], duracion: number, paso: number): Frase[] => {
  const previas = Math.ceil(textos.length * 0.6);
  return textos.map((texto, i) => ({
    seg: i < previas ? Math.round(3 + (i * (duracion - 6)) / previas) : duracion + (i - previas + 1) * paso,
    quien: i % 2 === 0 ? "agente" : "cliente",
    texto,
  }));
};

const COBRANZA = [
  "Buenas tardes, le habla Julián de Banco Sur. ¿Hablo con Esteban Roldán?",
  "Sí, él habla.",
  "Lo llamo por el saldo pendiente de su tarjeta. ¿Tiene un minuto?",
  "Sí, pensaba llamarlos. Este mes tuve un inconveniente.",
  "Lo entiendo. Puedo ofrecerle pagarlo en tres cuotas. ¿Le sirve?",
  "¿Con interés o sin interés?",
  "Sin interés, si la primera se paga antes del viernes.",
  "Bien. ¿Puedo pagar desde la aplicación?",
  "Sí. Le envío el enlace por mensaje al terminar la llamada.",
  "Perfecto, entonces hago la primera el jueves.",
  "Queda registrado para el jueves. ¿Puedo ayudarle con algo más?",
  "No, eso era todo. Gracias.",
];
const SOPORTE = [
  "Hola, soy Rocío. ¿En qué puedo ayudarle?",
  "No puedo entrar a la aplicación, me indica que la clave venció.",
  "Le ayudo a renovarla. ¿Ve la opción «Olvidé mi clave»?",
  "Sí, la seleccioné, pero no me llega el correo.",
  "¿Puede haber llegado a correo no deseado?",
  "Ahí está, la encontré.",
  "Perfecto. Abra el enlace y elija una clave nueva.",
  "Listo, ya entré. Muchas gracias.",
];
/** La conversación de un chat: empieza con el asistente y sigue con la persona. */
const conversacion = (frases: Frase[], agente: string): Mensaje[] => [
  { seg: 0, quien: "bot", texto: "¡Hola! Soy el asistente de Banco Sur. ¿En qué puedo ayudarle?" },
  { seg: 1, quien: "cliente", texto: "Tengo un problema para entrar a la aplicación." },
  { seg: 2, quien: "sistema", texto: `${agente} se unió a la conversación` },
  ...frases.map((f, i): Mensaje => ({
    ...f,
    archivo: i === 1 ? { nombre: "captura-error.png", peso: "184 KB", imagen: true } : i === 6 ? { nombre: "instructivo-clave.pdf", peso: "92 KB" } : undefined,
  })),
];

/** Un chat en curso escrito a mano: segundos, quién y qué. */
const chatVivo = (lineas: [number, "cliente" | "agente", string][]) => {
  const frases = lineas.map(([seg, quien, texto]): Frase => ({ seg, quien, texto }));
  return { frases, chat: frases as Mensaje[] };
};

const VIDEO = [
  "Hola, ¿me ve y me escucha bien?",
  "Sí, perfecto.",
  "Necesito que muestre el frente de su documento a la cámara.",
  "Ahí va.",
  "Se lee bien. Ahora el dorso, por favor.",
  "Ahí está.",
  "Listo, la identidad quedó validada.",
  "Perfecto, gracias.",
];

// Fechas relativas a hoy, para que los filtros por período siempre encuentren algo.
const dos = (n: number) => String(n).padStart(2, "0");
const texto = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}:00`;
const haceDias = (dias: number, hora: number, min: number) => {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  d.setHours(hora, min, 0, 0);
  return texto(d);
};
const haceSegundos = (s: number) => texto(new Date(Date.now() - s * 1000));

const base: Interaccion[] = [
  { id: "int-1001", canal: "llamada", sentido: "saliente", fase: "curso", cliente: "Esteban Roldán", contacto: "+54 11 5555-0134", agenteId: "ag-2", campaniaId: "camp-2", inicio: haceSegundos(107), duracion: 107, conPantalla: true, marcas: [{ seg: 54, texto: "Ofrece cuotas" }], esperas: [{ desde: 70, hasta: 78 }], frases: guionVivo(COBRANZA, 107, 5), monitores: 2 },
  { id: "int-1002", canal: "chat", sentido: "entrante", fase: "curso", cliente: "Mariana Lobos", contacto: "mariana.lobos@example.com", agenteId: "ag-3", campaniaId: "camp-3", inicio: haceSegundos(154), duracion: 154, conPantalla: false, marcas: [], esperas: [], frases: guionVivo(SOPORTE, 154, 7), chat: conversacion(guionVivo(SOPORTE, 154, 7), "Rocío Benítez") },
  { id: "int-1003", canal: "videollamada", sentido: "entrante", fase: "curso", cliente: "Hernán Duarte", contacto: "hernan.duarte@example.com", agenteId: "ag-6", campaniaId: "camp-4", inicio: haceSegundos(201), duracion: 201, conPantalla: true, marcas: [], esperas: [], frases: guionVivo(VIDEO, 201, 10), monitores: 1,
    compartidas: [{ id: "comp-cliente", tipo: "compartida", de: "cliente", desde: 207, hasta: 228 }],
    chat: [{ seg: 40, quien: "cliente", texto: "Les dejo el comprobante de domicilio.", archivo: { nombre: "comprobante.pdf", peso: "210 KB" } }, { seg: 52, quien: "agente", texto: "Recibido, gracias." }, { seg: 209, quien: "cliente", texto: "Ahí comparto la pantalla para que vean el error." }] },
  { id: "int-1004", canal: "llamada", sentido: "saliente", fase: "curso", cliente: "Patricia Sosa", contacto: "+54 11 5555-0190", agenteId: "ag-7", campaniaId: "camp-1", inicio: haceSegundos(248), duracion: 248, conPantalla: false, marcas: [], esperas: [{ desde: 218, hasta: 266 }], frases: guionVivo(COBRANZA.map((x) => x.replace("Julián", "Valentina").replace("Esteban Roldán", "Patricia Sosa").replace("él habla", "ella habla")), 248, 6).map((f) => (f.seg > 248 ? { ...f, seg: f.seg + 16 } : f)) },
  // Un agente puede atender una llamada y, a la vez, varios chats.
  { id: "int-1005", canal: "chat", sentido: "entrante", fase: "curso", cliente: "Bruno Acuña", contacto: "bruno.acuna@example.com", agenteId: "ag-3", campaniaId: "camp-3", inicio: haceSegundos(320), duracion: 320, conPantalla: false, marcas: [], esperas: [],
    ...chatVivo([[4, "cliente", "Hola, me aparece un cargo que no reconozco."], [31, "agente", "Hola, Bruno. ¿De qué fecha es el cargo?"], [62, "cliente", "Del martes, por $ 18.400."], [110, "agente", "Lo estoy revisando, deme un momento."], [238, "cliente", "¿Sigue ahí?"], [385, "agente", "Sí, disculpe la demora. Ya inicié el reclamo."], [400, "cliente", "Gracias. ¿Cuánto tarda?"], [425, "agente", "Hasta 72 horas. Le avisamos por correo."], [480, "cliente", "Perfecto, gracias."]]) },
  { id: "int-1006", canal: "chat", sentido: "entrante", fase: "curso", cliente: "Delfina Prado", contacto: "delfina.prado@example.com", agenteId: "ag-3", campaniaId: "camp-4", otroSupervisor: { nombre: "Sofía Romero", accion: "susurrar" }, inicio: haceSegundos(75), duracion: 75, conPantalla: false, marcas: [], esperas: [],
    ...chatVivo([[3, "cliente", "Buenas, quiero cambiar mi dirección."], [28, "agente", "Hola, Delfina. Indíqueme la dirección nueva, por favor."], [60, "cliente", "Mitre 1450, Rosario."], [87, "cliente", "Código postal 2000."], [100, "agente", "Listo, quedó actualizada."], [118, "cliente", "¿Me llega algún comprobante?"], [140, "agente", "Sí, por correo, en unos minutos."], [200, "cliente", "Muy bien, gracias."]]) },
  { id: "int-1007", canal: "chat", sentido: "entrante", fase: "curso", cliente: "Ignacio Vera", contacto: "ignacio.vera@example.com", agenteId: "ag-2", campaniaId: "camp-2", inicio: haceSegundos(96), duracion: 96, conPantalla: false, marcas: [], esperas: [],
    ...chatVivo([[5, "cliente", "Hola, ¿me pueden informar el saldo de mi tarjeta?"], [40, "agente", "Hola, Ignacio. Estoy en una llamada, enseguida le respondo."], [52, "cliente", "De acuerdo, espero."], [108, "cliente", "Es para pagarlo hoy."], [165, "agente", "Son $ 42.300. ¿Le envío el enlace de pago?"], [180, "cliente", "Sí, por favor."]]) },
  { id: "int-1008", monitores: 1, canal: "webcall", sentido: "entrante", fase: "curso", cliente: "Julieta Ferro", contacto: "julieta.ferro@example.com", agenteId: "ag-8", campaniaId: "camp-4", inicio: haceSegundos(130), duracion: 130, conPantalla: true, marcas: [], esperas: [], frases: guionVivo(SOPORTE.map((x) => x.replace("Rocío", "Federico")), 130, 14),
    chat: [{ seg: 70, quien: "cliente", texto: "Este es el correo que uso: julieta.ferro@example.com" }, { seg: 84, quien: "agente", texto: "Gracias, lo veo." }, { seg: 150, quien: "agente", texto: "Le dejo el enlace para renovar la clave: https://www.example.com/clave" }] },
  { id: "int-0990", monitores: 2, canal: "llamada", sentido: "saliente", fase: "terminada", cliente: "Silvina Paredes", contacto: "+54 11 5555-0178", agenteId: "ag-7", campaniaId: "camp-1", inicio: haceDias(1, 11, 20), duracion: 168, clasificacion: "Promesa de pago", conPantalla: true, marcas: [{ seg: 56, texto: "Ofrece cuotas" }, { seg: 121, texto: "Compromiso de pago" }], esperas: [{ desde: 76, hasta: 92 }], frases: guion(COBRANZA.map((x) => x.replace("Julián", "Valentina").replace("Esteban Roldán", "Silvina Paredes").replace("él habla", "ella habla")), 13) },
  { id: "int-0987", canal: "chat", sentido: "entrante", fase: "terminada", cliente: "Óscar Villalba", contacto: "oscar.villalba@example.com", agenteId: "ag-3", campaniaId: "camp-4", inicio: haceDias(1, 10, 5), duracion: 340, clasificacion: "Resuelto", conPantalla: false, marcas: [{ seg: 130, texto: "Correo en no deseados" }], esperas: [], frases: guion(SOPORTE, 40), chat: conversacion(guion(SOPORTE, 40), "Rocío Benítez") },
  { id: "int-0981", canal: "videollamada", sentido: "entrante", fase: "terminada", cliente: "Noelia Franco", contacto: "noelia.franco@example.com", agenteId: "ag-5", campaniaId: "camp-4", inicio: haceDias(2, 17, 42), duracion: 132, clasificacion: "Identidad validada", conPantalla: true, marcas: [{ seg: 64, texto: "Muestra el documento" }, { seg: 94, texto: "Identidad validada" }], esperas: [{ desde: 80, hasta: 91 }], frases: guion(VIDEO, 15), monitores: 2,
    compartidas: [{ id: "comp-cliente", tipo: "compartida", de: "cliente", desde: 22, hasta: 68 }, { id: "comp-agente", tipo: "compartida", de: "agente", desde: 84, hasta: 118 }],
    chat: [{ seg: 14, quien: "agente", texto: "Le envío el enlace de los requisitos: https://www.example.com/requisitos" }, { seg: 24, quien: "cliente", texto: "¿Ve mi pantalla?" }, { seg: 72, quien: "cliente", texto: "Le envío también la foto.", archivo: { nombre: "dni-frente.jpg", peso: "320 KB", imagen: true } }, { seg: 120, quien: "agente", texto: "Queda todo validado." }] },
  { id: "int-0975", canal: "llamada", sentido: "entrante", fase: "terminada", cliente: "Raúl Giménez", contacto: "+54 351 555-0112", agenteId: "ag-8", campaniaId: "camp-2", inicio: haceDias(2, 12, 15), duracion: 120, clasificacion: "Pide refinanciación", conPantalla: false, marcas: [], esperas: [], frases: guion(COBRANZA.slice(2).map((x) => x), 11) },
];

// Más interacciones terminadas, para que los filtros y las páginas tengan volumen.
const CLIENTES = ["Carmen Ledesma", "Iván Bustos", "Teresa Molina", "Leandro Ortiz", "Gabriela Rey", "Fabián Coria", "Laura Cisneros", "Mario Ponce", "Elena Quiroz", "Darío Funes", "Mónica Salas"];
const AGENTES = ["ag-2", "ag-7", "ag-3", "ag-5", "ag-8", "ag-9", "ag-10"];
const CIERRES = ["Promesa de pago", "Pide refinanciación", "Pagó", "Resuelto", "Número equivocado"];
const extra: Interaccion[] = Array.from({ length: 38 }, (_, n) => {
  const canal = (["llamada", "llamada", "chat", "webcall", "videollamada"] as const)[n % 5];
  const cliente = CLIENTES[(n * 4) % CLIENTES.length];
  const agenteId = AGENTES[(n * 3) % AGENTES.length];
  const nombre = agentes.find((a) => a.id === agenteId)?.nombre.split(" ")[0] ?? "";
  const textos = (canal === "chat" ? SOPORTE : canal === "videollamada" ? VIDEO : COBRANZA).map((x) =>
    x.replace("Esteban Roldán", cliente).replace("Sí, él habla.", "Sí, ¿quién habla?").replace("Julián", nombre).replace("Rocío", nombre)
  );
  const paso = 9 + ((n * 7) % 17);
  return {
    id: `int-${dos(Math.floor((960 - n) / 100))}${dos((960 - n) % 100)}`, canal, sentido: n % 3 === 0 ? "entrante" : "saliente", fase: "terminada", cliente,
    contacto: canal === "llamada" ? `+54 11 5555-0${100 + n}` : `${cliente.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").replace(" ", ".")}@example.com`,
    agenteId, campaniaId: `camp-${(n % 4) + 1}`, inicio: haceDias(1 + Math.floor(n * 0.75), 9 + (n % 9), (n * 13) % 60), duracion: 3 + textos.length * paso,
    clasificacion: CIERRES[n % CIERRES.length], conPantalla: canal !== "chat" && n % 4 !== 1, marcas: [], esperas: [], frases: guion(textos, paso),
    monitores: canal !== "chat" && n % 4 !== 1 ? 1 : 0,
    compartidas: canal === "videollamada" ? [{ id: "comp-cliente", tipo: "compartida", de: "cliente", desde: 20, hasta: 20 + paso * 2 }] : undefined,
    chat: canal === "chat" ? conversacion(guion(textos, paso), agentes.find((a) => a.id === agenteId)?.nombre ?? "") : undefined,
  };
});
// Chats que ingresan mientras se monitorea: uno a Julián, varios a Rocío y uno a Lucía.
const INGRESOS: [cliente: string, agenteId: string, campaniaId: string, llega: number][] = [
  ["Agustina Peralta", "ag-2", "camp-2", 12],
  ["Tomás Arce", "ag-3", "camp-3", 10],
  ["Lucas Medina", "ag-3", "camp-4", 18],
  ["Sofía Ibarra", "ag-3", "camp-3", 26],
  ["Ramiro Costa", "ag-3", "camp-4", 34],
  ["Paula Giménez", "ag-3", "camp-3", 42],
  // A Lucía, que no atiende nada: monitoreándola, a los 20 segundos le ingresa uno y se pasa a él.
  ["Hernán Ruiz", "ag-5", "camp-4", 20],
];
const ingresos: Interaccion[] = INGRESOS.map(([cliente, agenteId, campaniaId, llega], n) => ({
  id: `int-10${20 + n}`, canal: "chat", sentido: "entrante", fase: "curso", cliente, contacto: `${cliente.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").replace(" ", ".")}@example.com`,
  agenteId, campaniaId, inicio: haceSegundos(-llega), duracion: 0, llega, conPantalla: false, marcas: [], esperas: [],
  ...chatVivo([[0, "cliente", "Hola, ¿hay alguien?"], [4, "cliente", "Necesito ayuda con mi resumen."], [35, "agente", `Hola, ${cliente.split(" ")[0]}. ¿Qué sucedió?`], [60, "cliente", "No me llegó este mes."], [95, "agente", "Se lo reenvío ahora por correo."], [150, "cliente", "Ya lo recibí, gracias."]]),
}));
export const interacciones: Interaccion[] = [...base, ...ingresos, ...extra];
export const CLASIFICACIONES_USADAS = [...new Set(interacciones.flatMap((i) => i.clasificacion ?? []))].sort();

/** Todas las fuentes de video de una interacción, en el orden en que se ofrecen. */
export function fuentesDe(i: Interaccion): Fuente[] {
  const monitores = i.conPantalla ? Array.from({ length: i.monitores ?? 1 }, (_, n): Fuente => ({ id: `monitor-${n + 1}`, tipo: "monitor", de: "agente", n: n + 1 })) : [];
  if (i.canal !== "videollamada") return [...(i.compartidas ?? []), ...monitores];
  return [{ id: "cam-cliente", tipo: "camara", de: "cliente" }, { id: "cam-agente", tipo: "camara", de: "agente" }, ...(i.compartidas ?? []), ...monitores];
}

/**
 * Lo que está atendiendo un agente: primero la llamada, webcall o videollamada, y después los chats,
 * del más viejo al más nuevo. `seg`: cuánto hace que se lo monitorea, para sumar las que fueron ingresando.
 */
export const enCursoDe = (agenteId: string, seg = 0) =>
  interacciones
    .filter((i) => i.fase === "curso" && i.agenteId === agenteId && (i.llega ?? 0) <= seg)
    .sort((a, b) => Number(a.canal === "chat") - Number(b.canal === "chat") || (a.llega ?? -a.duracion) - (b.llega ?? -b.duracion));

/**
 * Los monitores del agente, en vivo. Son del agente y no de una interacción: se ven también
 * mientras atiende chats, que no se graban.
 * MOCK: Valentina Ríos (ag-7) no comparte pantalla. REAL: los que declara Hermes; pide el permiso Ver pantalla.
 */
const MONITORES: Record<string, number> = { "ag-2": 2, "ag-3": 2, "ag-5": 1, "ag-6": 1, "ag-8": 1 };
export const pantallasDe = (agenteId: string): Fuente[] =>
  Array.from({ length: MONITORES[agenteId] ?? 0 }, (_, n): Fuente => ({ id: `monitor-${n + 1}`, tipo: "monitor", de: "agente", n: n + 1 }));

export const getInteraccion = (id: string) => interacciones.find((i) => i.id === id);
export const nombreAgente = (id: string) => agentes.find((a) => a.id === id)?.nombre ?? id;
export const nombreCampania = (id: string) => campanias.find((c) => c.id === id)?.nombre ?? id;
/** Cuánto tarda la grabación en estar lista, en el mock. */
export const SEG_PROCESO = 6;

/**
 * La ficha del cliente de una interacción, o nada si no está cargado como cliente.
 * MOCK: datos inventados a partir del nombre. REAL: el cliente identificado en la interacción.
 */
export function fichaDe(i: Interaccion): Cliente | undefined {
  if (i.id === "int-0987") return undefined;
  const n = [...i.cliente].reduce((a, c) => a + c.charCodeAt(0), 0);
  const [nombre, ...resto] = i.cliente.split(" ");
  const usuario = i.cliente.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").replace(" ", ".");
  return {
    id: `ficha-${i.id}`, nombre, apellido: resto.join(" "), tipoDoc: "DNI", nroDoc: `${20 + (n % 20)}.${100 + (n % 900)}.${100 + ((n * 7) % 900)}`, idExterno: `CRM-${100000 + n}`,
    etiquetas: n % 2 ? ["et-tarjeta", "et-vip"] : ["et-prestamos"],
    formasContacto: [
      { tipo: "telefono", valor: i.contacto.startsWith("+") ? i.contacto : `+54 11 5555-0${100 + (n % 90)}`, etiqueta: "Celular", principal: true, estado: "valido" },
      { tipo: "email", valor: `${usuario}@example.com`, etiqueta: "Personal", estado: "valido" },
    ],
    infoAdicional: { Producto: "Tarjeta Visa", "Nro. de cuenta": `4509-****-${1000 + (n % 9000)}`, Deuda: `$ ${100 + (n % 300)}.${100 + (n % 800)}`, "Días de mora": String(n % 60), Vencimiento: "2026-12-20", Sucursal: "Palermo" },
    creado: "2026-06-02T09:14:00", creadoPor: "Carla Ruiz", creadoVia: "importacion", actualizado: "2026-12-05T07:02:00", actualizadoPor: "Carla Ruiz", actualizadoVia: "importacion",
  };
}
