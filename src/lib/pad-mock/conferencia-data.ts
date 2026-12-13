// ATLAS-1639 (propuesta, sin acordar con Pedro): datos de ejemplo para
// "Sumar a alguien" en Hermes.
import { defaultParametros, type ConferenceParams, type TransferParams } from "@/lib/mock-data";
import { ESTADOS_DIRECTORIO, agentesDirectorioMock } from "@/lib/pad-mock/data";

export type TipoDestino = "agente" | "supervisor" | "cola" | "numero";

export type DestinoConferencia = {
  id: string;
  nombre: string;
  tipo: TipoDestino;
  /** Asesores y supervisores: su estado actual (clave de ESTADOS_DIRECTORIO).
   *  Las colas y los números no tienen estado. */
  estadoId?: keyof typeof ESTADOS_DIRECTORIO;
  /** Solo colas: cuántos esperan hoy. */
  enEspera?: number;
  /** Asesores en interacción: la campaña de lo que están atendiendo y si
   *  tiene atención forzada. Decide si se les puede transferir. */
  campania?: string;
  atencionForzada?: boolean;
};

// La configuración de conferencia de la campaña de la interacción. En el mock
// todo habilitado (también el número externo y la suma directa) para poder
// recorrer todos los caminos; los valores por defecto de una campaña nueva
// son los de defaultParametros().
export const conferenciaCampaniaMock: ConferenceParams = {
  ...defaultParametros().conference,
  destinos: { agentes: true, supervisores: true, colas: true, numeroExterno: true },
  formas: "consultaODirecto",
};

export const transferenciaCampaniaMock: TransferParams = {
  ...defaultParametros().transfer,
};

// Campaña de lo que atienden los asesores que están en interacción (en el
// directorio compartido con la llamada interna no está ese dato).
const CAMPANIA_EN_CURSO: Record<string, { campania: string; atencionForzada: boolean }> = {
  "ad-2": { campania: "Soporte técnico Nivel 1", atencionForzada: false },
};

// Asesores que solo aparecen en este modal, para poder mostrar a alguien en
// interacción en una campaña con atención forzada.
const agentesExtraMock: DestinoConferencia[] = [
  {
    id: "ad-11",
    nombre: "Bruno Castro",
    tipo: "agente",
    estadoId: "en-interaccion",
    campania: "Cobranzas Activa PCP",
    atencionForzada: true,
  },
];

const supervisoresMock: DestinoConferencia[] = [
  { id: "sup-1", nombre: "Mariana Quiroga", tipo: "supervisor", estadoId: "disponible" },
  { id: "sup-2", nombre: "Hernán Bustos", tipo: "supervisor", estadoId: "no-disponible" },
];

const colasMock: DestinoConferencia[] = [
  { id: "cola-1", nombre: "Cobranzas — especialistas", tipo: "cola", enEspera: 2 },
  { id: "cola-2", nombre: "Retención", tipo: "cola", enEspera: 0 },
  { id: "cola-3", nombre: "Soporte técnico", tipo: "cola", enEspera: 5 },
];

// Orden de la definición de Omnipad ("Estado del agente destino al
// transferir", Manuel Klurfan, 2026-11): primero Disponible, después los que
// están atendiendo y después el resto; dentro de cada estado, por nombre.
const ORDEN_ESTADO: Record<string, number> = { disponible: 0, "en-interaccion": 1, "en-llamada-interna": 1 };
export function ordenarPorEstado(a: DestinoConferencia, b: DestinoConferencia) {
  const oa = a.estadoId ? (ORDEN_ESTADO[a.estadoId] ?? 2) : 0;
  const ob = b.estadoId ? (ORDEN_ESTADO[b.estadoId] ?? 2) : 0;
  return oa - ob || a.nombre.localeCompare(b.nombre);
}

export function destinosConferencia(cfg: ConferenceParams): DestinoConferencia[] {
  const agentes: DestinoConferencia[] = agentesDirectorioMock
    .filter((a) => a.puedeLlamar !== false)
    .map((a) => ({
      id: a.id,
      nombre: a.nombre,
      tipo: "agente",
      estadoId: a.estadoId,
      ...CAMPANIA_EN_CURSO[a.id],
    }));
  agentes.push(...agentesExtraMock);
  return [
    ...(cfg.destinos.agentes ? agentes.sort(ordenarPorEstado) : []),
    ...(cfg.destinos.supervisores ? supervisoresMock : []),
    ...(cfg.destinos.colas ? colasMock : []),
  ];
}

// Regla de destino para Transferir y Agregar participante (decisión del PO,
// 2026-12-09). Sin consultar se puede elegir a un asesor:
// - Disponible;
// - en un estado auxiliar (Almuerzo, Descanso…): le llega para aceptar;
// - En interacción SOLO si la campaña de lo que atiende tiene la atención
//   forzada inactiva: le llega para aceptar y no le cae encima.
// No se puede: No disponible, posllamada (ACW) ni en una llamada interna.
// Consultar es hablar ya, así que para consultar tiene que estar Disponible.
// Colas y números no tienen estado. Devuelve el motivo por el que no se
// puede, o undefined.
const ESTADOS_AUXILIARES = new Set(["almuerzo", "descanso", "capacitacion"]);

export type MotivoTransferencia =
  | { clave: "consultaSoloDisponible" }
  | { clave: "atencionForzada"; campania: string }
  | { clave: "estadoNoPermite"; estado: string };

export function motivoNoTransferir(
  d: DestinoConferencia,
  forma: "consulta" | "directo"
): MotivoTransferencia | undefined {
  if (!d.estadoId || d.estadoId === "disponible") return undefined;
  const permitidoSinConsultar =
    ESTADOS_AUXILIARES.has(d.estadoId) || (d.estadoId === "en-interaccion" && !d.atencionForzada);
  if (permitidoSinConsultar) return forma === "consulta" ? { clave: "consultaSoloDisponible" } : undefined;
  if (d.estadoId === "en-interaccion") return { clave: "atencionForzada", campania: d.campania ?? "" };
  return { clave: "estadoNoPermite", estado: ESTADOS_DIRECTORIO[d.estadoId]?.nombre ?? d.estadoId };
}

/** Le llega para aceptar: no está Disponible pero se le puede enviar. */
export function llegaParaAceptar(d: DestinoConferencia) {
  return !!d.estadoId && d.estadoId !== "disponible";
}

// Respuestas de ejemplo del tercero en una consulta de chat.
export const respuestasConsultaMock = [
  "Hola, ¿qué necesitás?",
  "Sí, esa promoción sigue vigente hasta fin de mes.",
  "Pasámelo, lo tomo yo.",
];
