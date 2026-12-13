// ATLAS-1639 (propuesta, sin acordar con Pedro): datos de ejemplo para
// "Agregar participante" y "Transferir" en Hermes.
import { defaultParametros, estadosAuxiliares, type ConferenceParams, type TransferParams } from "@/lib/mock-data";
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
  /** Asesores en interacción: qué están atendiendo y si les queda capacidad
   *  para otra. Decide si se los puede elegir. */
  atiende?: "llamada" | "chats";
  quedaCapacidad?: boolean;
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

// Qué atienden los asesores que están en interacción (en el directorio
// compartido con la llamada interna no está ese dato).
const EN_CURSO: Record<string, Pick<DestinoConferencia, "atiende" | "quedaCapacidad">> = {
  "ad-2": { atiende: "chats", quedaCapacidad: true },
};

// Asesores que solo aparecen en este modal, para poder mostrar los demás casos.
const agentesExtraMock: DestinoConferencia[] = [
  { id: "ad-11", nombre: "Bruno Castro", tipo: "agente", estadoId: "en-interaccion", atiende: "llamada", quedaCapacidad: false },
  { id: "ad-12", nombre: "Valeria Núñez", tipo: "agente", estadoId: "en-interaccion", atiende: "chats", quedaCapacidad: false },
  { id: "ad-13", nombre: "Nadia Peralta", tipo: "agente", estadoId: "gestion" },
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
      ...EN_CURSO[a.id],
    }));
  agentes.push(...agentesExtraMock);
  return [
    ...(cfg.destinos.agentes ? agentes.sort(ordenarPorEstado) : []),
    ...(cfg.destinos.supervisores ? supervisoresMock : []),
    ...(cfg.destinos.colas ? colasMock : []),
  ];
}

// Regla de destino para Transferir y Agregar participante, igual para consultar
// y para ir sin consultar (decisión del PO, 2026-12-13). Se puede elegir a un
// asesor:
// - Disponible;
// - en un estado auxiliar con "Admite transferencias y conferencias" (Olimpo →
//   Estados auxiliares);
// - En interacción, si le queda capacidad. Con una llamada en curso no recibe
//   otra (A REVISAR CON PEDRO: el sistema anterior permite dos, con la primera en
//   espera).
// No se puede: No disponible, posllamada (ACW) ni en una llamada interna. La
// atención forzada no interviene: define cómo entra la interacción, no a quién
// se puede elegir. Colas y números no tienen estado.
export type MotivoDestino =
  | { clave: "enLlamada" }
  | { clave: "sinCapacidad" }
  | { clave: "auxiliarNoAdmite"; estado: string }
  | { clave: "estadoNoPermite"; estado: string };

export function motivoNoElegible(d: DestinoConferencia, medio: "voz" | "digital"): MotivoDestino | undefined {
  if (!d.estadoId || d.estadoId === "disponible") return undefined;
  if (d.estadoId === "en-interaccion") {
    if (medio === "voz" && d.atiende === "llamada") return { clave: "enLlamada" };
    return d.quedaCapacidad ? undefined : { clave: "sinCapacidad" };
  }
  const estado = ESTADOS_DIRECTORIO[d.estadoId]?.nombre ?? String(d.estadoId);
  const auxiliar = estadosAuxiliares.find((e) => e.id === `aux-${d.estadoId}`);
  if (auxiliar) return auxiliar.admiteTransferencias ? undefined : { clave: "auxiliarNoAdmite", estado };
  return { clave: "estadoNoPermite", estado };
}

// Respuestas de ejemplo del tercero en una consulta de chat.
export const respuestasConsultaMock = [
  "Hola, ¿qué necesitás?",
  "Sí, esa promoción sigue vigente hasta fin de mes.",
  "Pasámelo, lo tomo yo.",
];
