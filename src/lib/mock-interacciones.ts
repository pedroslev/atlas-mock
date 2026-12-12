// Interacciones de ejemplo para la pantalla de interacción (ATLAS-1585).
// MOCK: conversaciones inventadas. Las que están en curso avanzan solas y terminan a los pocos
// segundos, para poder ver el paso de en curso a terminada.
// REAL: los datos salen del historial de interacciones; el audio, la pantalla y la transcripción,
// del almacenamiento del tenant. La transcripción en vivo de voz hoy no existe en Atlas.

import { agentes, campanias } from "@/lib/mock-data";

export type CanalInteraccion = "llamada" | "chat" | "videollamada";
export type FaseInteraccion = "curso" | "procesando" | "terminada";
export type Frase = { seg: number; quien: "agente" | "cliente"; texto: string };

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
  clasificacion?: string;
  conPantalla: boolean;
  marcas: { seg: number; texto: string }[];
  esperas: { desde: number; hasta: number }[];
  frases: Frase[];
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
  "Sí, justo quería llamarlos. Este mes se me complicó.",
  "Lo entiendo. Puedo ofrecerle pagarlo en tres cuotas. ¿Le sirve?",
  "¿Con interés o sin interés?",
  "Sin interés, si la primera se paga antes del viernes.",
  "Bien. ¿Puedo pagar desde la aplicación?",
  "Sí. Le mando el link por mensaje apenas cortemos.",
  "Perfecto, entonces hago la primera el jueves.",
  "Queda registrado para el jueves. ¿Lo ayudo con algo más?",
  "No, eso era todo. Gracias.",
];
const SOPORTE = [
  "Hola, soy Rocío. ¿En qué te ayudo?",
  "No puedo entrar a la aplicación, me dice que la clave venció.",
  "Te ayudo a renovarla. ¿Ves la opción «Olvidé mi clave»?",
  "Sí, la toqué pero no me llega el mail.",
  "¿Puede haber llegado a correo no deseado?",
  "Ahí está, la encontré.",
  "Genial. Tocá el link y elegí una clave nueva.",
  "Listo, ya entré. Muchas gracias.",
];
const VIDEO = [
  "Hola, ¿me ve y me escucha bien?",
  "Sí, perfecto.",
  "Necesito que muestre el frente de su documento a la cámara.",
  "Ahí va.",
  "Se lee bien. Ahora el dorso, por favor.",
  "Ahí está.",
  "Listo, la identidad quedó validada.",
  "Buenísimo, gracias.",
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
  { id: "int-1001", canal: "llamada", sentido: "saliente", fase: "curso", cliente: "Esteban Roldán", contacto: "+54 11 5555-0134", agenteId: "ag-2", campaniaId: "camp-2", inicio: haceSegundos(107), duracion: 107, conPantalla: true, marcas: [], esperas: [], frases: guionVivo(COBRANZA, 107, 5) },
  { id: "int-1002", canal: "chat", sentido: "entrante", fase: "curso", cliente: "Mariana Lobos", contacto: "mariana.lobos@example.com", agenteId: "ag-3", campaniaId: "camp-3", inicio: haceSegundos(154), duracion: 154, conPantalla: false, marcas: [], esperas: [], frases: guionVivo(SOPORTE, 154, 7) },
  { id: "int-1003", canal: "videollamada", sentido: "entrante", fase: "curso", cliente: "Hernán Duarte", contacto: "hernan.duarte@example.com", agenteId: "ag-6", campaniaId: "camp-4", inicio: haceSegundos(201), duracion: 201, conPantalla: true, marcas: [], esperas: [], frases: guionVivo(VIDEO, 201, 7) },
  { id: "int-0990", canal: "llamada", sentido: "saliente", fase: "terminada", cliente: "Silvina Paredes", contacto: "+54 11 5555-0178", agenteId: "ag-7", campaniaId: "camp-1", inicio: haceDias(1, 11, 20), duracion: 168, clasificacion: "Promesa de pago", conPantalla: true, marcas: [{ seg: 56, texto: "Ofrece cuotas" }, { seg: 121, texto: "Compromiso de pago" }], esperas: [{ desde: 76, hasta: 92 }], frases: guion(COBRANZA.map((x) => x.replace("Julián", "Valentina").replace("Esteban Roldán", "Silvina Paredes").replace("él habla", "ella habla")), 13) },
  { id: "int-0987", canal: "chat", sentido: "entrante", fase: "terminada", cliente: "Óscar Villalba", contacto: "oscar.villalba@example.com", agenteId: "ag-3", campaniaId: "camp-4", inicio: haceDias(1, 10, 5), duracion: 340, clasificacion: "Resuelto", conPantalla: false, marcas: [{ seg: 130, texto: "Mail en no deseado" }], esperas: [], frases: guion(SOPORTE, 40) },
  { id: "int-0981", canal: "videollamada", sentido: "entrante", fase: "terminada", cliente: "Noelia Franco", contacto: "noelia.franco@example.com", agenteId: "ag-5", campaniaId: "camp-4", inicio: haceDias(2, 17, 42), duracion: 132, clasificacion: "Identidad validada", conPantalla: true, marcas: [], esperas: [], frases: guion(VIDEO, 15) },
  { id: "int-0975", canal: "llamada", sentido: "entrante", fase: "terminada", cliente: "Raúl Giménez", contacto: "+54 351 555-0112", agenteId: "ag-8", campaniaId: "camp-2", inicio: haceDias(2, 12, 15), duracion: 120, clasificacion: "Pide refinanciación", conPantalla: false, marcas: [], esperas: [], frases: guion(COBRANZA.slice(2).map((x) => x), 11) },
];

// Más interacciones terminadas, para que los filtros y las páginas tengan volumen.
const CLIENTES = ["Carmen Ledesma", "Iván Bustos", "Teresa Molina", "Leandro Ortiz", "Gabriela Rey", "Fabián Coria", "Laura Cisneros", "Mario Ponce", "Elena Quiroz", "Darío Funes", "Mónica Salas"];
const AGENTES = ["ag-2", "ag-7", "ag-3", "ag-5", "ag-8", "ag-9", "ag-10"];
const CIERRES = ["Promesa de pago", "Pide refinanciación", "Pagó", "Resuelto", "Número equivocado"];
const extra: Interaccion[] = Array.from({ length: 38 }, (_, n) => {
  const canal = (["llamada", "llamada", "chat", "llamada", "videollamada"] as const)[n % 5];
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
  };
});
export const interacciones: Interaccion[] = [...base, ...extra];
export const CLASIFICACIONES_USADAS = [...new Set(interacciones.flatMap((i) => i.clasificacion ?? []))].sort();

export const getInteraccion = (id: string) => interacciones.find((i) => i.id === id);
export const nombreAgente = (id: string) => agentes.find((a) => a.id === id)?.nombre ?? id;
export const nombreCampania = (id: string) => campanias.find((c) => c.id === id)?.nombre ?? id;
/** Cuánto tarda la grabación en estar lista, en el mock. */
export const SEG_PROCESO = 6;
