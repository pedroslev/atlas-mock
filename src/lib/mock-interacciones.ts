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

export const interacciones: Interaccion[] = [
  { id: "int-1001", canal: "llamada", sentido: "saliente", fase: "curso", cliente: "Esteban Roldán", contacto: "+54 11 5555-0134", agenteId: "ag-2", campaniaId: "camp-2", inicio: "2026-12-12T15:02:00", duracion: 107, conPantalla: true, marcas: [], esperas: [], frases: guionVivo(COBRANZA, 107, 5) },
  { id: "int-1002", canal: "chat", sentido: "entrante", fase: "curso", cliente: "Mariana Lobos", contacto: "mariana.lobos@example.com", agenteId: "ag-3", campaniaId: "camp-3", inicio: "2026-12-12T15:04:00", duracion: 154, conPantalla: false, marcas: [], esperas: [], frases: guionVivo(SOPORTE, 154, 7) },
  { id: "int-1003", canal: "videollamada", sentido: "entrante", fase: "curso", cliente: "Hernán Duarte", contacto: "hernan.duarte@example.com", agenteId: "ag-6", campaniaId: "camp-4", inicio: "2026-12-12T15:01:00", duracion: 201, conPantalla: true, marcas: [], esperas: [], frases: guionVivo(VIDEO, 201, 7) },
  { id: "int-0990", canal: "llamada", sentido: "saliente", fase: "terminada", cliente: "Silvina Paredes", contacto: "+54 11 5555-0178", agenteId: "ag-7", campaniaId: "camp-1", inicio: "2026-12-12T11:20:00", duracion: 168, clasificacion: "Promesa de pago", conPantalla: true, marcas: [{ seg: 56, texto: "Ofrece cuotas" }, { seg: 121, texto: "Compromiso de pago" }], esperas: [{ desde: 76, hasta: 92 }], frases: guion(COBRANZA.map((x) => x.replace("Julián", "Valentina").replace("Esteban Roldán", "Silvina Paredes").replace("él habla", "ella habla")), 13) },
  { id: "int-0987", canal: "chat", sentido: "entrante", fase: "terminada", cliente: "Óscar Villalba", contacto: "oscar.villalba@example.com", agenteId: "ag-3", campaniaId: "camp-4", inicio: "2026-12-12T10:05:00", duracion: 340, clasificacion: "Resuelto", conPantalla: false, marcas: [{ seg: 130, texto: "Mail en no deseado" }], esperas: [], frases: guion(SOPORTE, 40) },
  { id: "int-0981", canal: "videollamada", sentido: "entrante", fase: "terminada", cliente: "Noelia Franco", contacto: "noelia.franco@example.com", agenteId: "ag-5", campaniaId: "camp-4", inicio: "2026-12-11T17:42:00", duracion: 132, clasificacion: "Identidad validada", conPantalla: true, marcas: [], esperas: [], frases: guion(VIDEO, 15) },
  { id: "int-0975", canal: "llamada", sentido: "entrante", fase: "terminada", cliente: "Raúl Giménez", contacto: "+54 351 555-0112", agenteId: "ag-8", campaniaId: "camp-2", inicio: "2026-12-11T12:15:00", duracion: 120, clasificacion: "Pide refinanciación", conPantalla: false, marcas: [], esperas: [], frases: guion(COBRANZA.slice(2).map((x) => x), 11) },
];

export const getInteraccion = (id: string) => interacciones.find((i) => i.id === id);
export const nombreAgente = (id: string) => agentes.find((a) => a.id === id)?.nombre ?? id;
export const nombreCampania = (id: string) => campanias.find((c) => c.id === id)?.nombre ?? id;
/** Cuánto tarda la grabación en estar lista, en el mock. */
export const SEG_PROCESO = 6;
