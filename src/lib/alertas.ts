// Alertas (ATLAS-1712): reglas que generan notificaciones solas. La bandeja, la
// criticidad y la forma de verlas son las de las notificaciones (ATLAS-1711).
//
// Una regla se arma eligiendo: qué se vigila, una o más condiciones sobre
// indicadores, a qué se aplica, cuándo y a quién le avisa. No se escriben
// fórmulas.
//
// MOCK: se guardan en el navegador y nadie las evalúa. Las cantidades de
// abiertas son de ejemplo.
// REAL: un servicio compara los datos en vivo contra cada regla activa. Qué
// indicadores hay y con qué demora lo confirma el Chief Innovation Architect.

import { useSyncExternalStore } from "react";
import { createMockStore } from "@/lib/mock-store";
import { agentes, campanias, estadosAuxiliares, feriados, gruposTrabajo, proyectos, type BusinessHours } from "@/lib/mock-data";
import type { Criticidad } from "@/lib/notificaciones";

export type Vigila = "agente" | "grupo" | "campania";
export const VIGILA: Vigila[] = ["agente", "grupo", "campania"];

export type Operador = "mayor" | "menor" | "igual";
export type Unidad = "segundos" | "minutos";

export type Condicion = {
  id: string;
  indicador: string;
  /** El estado del agente, en los indicadores que lo piden. */
  estado?: string;
  operador: Operador;
  valor: number;
  unidad?: Unidad;
};

export type Indicador = {
  id: string;
  vigila: Vigila;
  /** Un tiempo lleva unidad y solo admite «más de». */
  tipo: "tiempo" | "cantidad";
  pideEstado?: boolean;
};

// Solo los que tienen dato en vivo según los contratos. Se suman más con el
// tiempo: abandono y nivel de servicio necesitan reportería.
export const INDICADORES: Indicador[] = [
  { id: "tiempoEnEstado", vigila: "agente", tipo: "tiempo", pideEstado: true },
  { id: "interaccionesAbiertas", vigila: "agente", tipo: "cantidad" },
  { id: "conectados", vigila: "grupo", tipo: "cantidad" },
  { id: "disponibles", vigila: "grupo", tipo: "cantidad" },
  { id: "enEstado", vigila: "grupo", tipo: "cantidad", pideEstado: true },
  { id: "enCola", vigila: "campania", tipo: "cantidad" },
  { id: "esperaMayor", vigila: "campania", tipo: "tiempo" },
  { id: "disponiblesCampania", vigila: "campania", tipo: "cantidad" },
  { id: "conectadosCampania", vigila: "campania", tipo: "cantidad" },
];
export const indicadoresDe = (v: Vigila) => INDICADORES.filter((i) => i.vigila === v);
export const indicadorDe = (id: string) => INDICADORES.find((i) => i.id === id)!;

/** Los estados propios de Atlas; los auxiliares son los del tenant. */
export const ESTADOS_FIJOS = ["disponible", "acw", "noDisponible", "cualquierAuxiliar"];
export const esAuxiliar = (id: string) => estadosAuxiliares.some((e) => e.id === id);

export type Alcance = { tipo: "todos" | "grupos" | "campanias" | "proyectos"; ids: string[] };
export const ALCANCES: Record<Vigila, Alcance["tipo"][]> = {
  agente: ["todos", "grupos", "campanias"],
  grupo: ["todos", "grupos"],
  campania: ["todos", "proyectos", "campanias"],
};

export type Insistencia = "no" | "repetir" | "subir";

export type Alerta = {
  id: string;
  nombre: string;
  activa: boolean;
  vigila: Vigila;
  union: "todas" | "alguna";
  condiciones: Condicion[];
  /** Cuánto tiene que mantenerse antes de avisar. 0 = en el momento. */
  sostiene: number;
  unidadSostiene: Unidad;
  alcance: Alcance;
  horario: "siempre" | "campania" | "propio";
  horas?: BusinessHours;
  /** En esas fechas no avisa. Solo con horario propio: si no, valen los de la campaña. */
  feriadosId?: string;
  /** Además de quienes supervisan eso, que la reciben siempre. */
  otrasPersonas: string[];
  porMail: boolean;
  criticidad: Criticidad;
  insistencia: Insistencia;
  minutosInsistir: number;
  abiertas: number;
};

export const nuevaCondicion = (vigila: Vigila): Condicion => {
  const i = indicadoresDe(vigila)[0];
  return condicionDe(i.id);
};
export function condicionDe(indicador: string): Condicion {
  const i = indicadorDe(indicador);
  return {
    id: crypto.randomUUID(),
    indicador,
    estado: i.pideEstado ? "cualquierAuxiliar" : undefined,
    operador: "mayor",
    valor: 1,
    unidad: i.tipo === "tiempo" ? "minutos" : undefined,
  };
}

export const ALERTA_VACIA: Omit<Alerta, "id" | "condiciones"> = {
  nombre: "",
  activa: true,
  vigila: "agente",
  union: "todas",
  sostiene: 0,
  unidadSostiene: "minutos",
  alcance: { tipo: "todos", ids: [] },
  horario: "siempre",
  otrasPersonas: [],
  porMail: false,
  criticidad: "importante",
  insistencia: "subir",
  minutosInsistir: 5,
  abiertas: 0,
};

type Parcial = Partial<Alerta> & { condiciones: Condicion[] };
const c = (
  indicador: string,
  operador: Operador,
  valor: number,
  extra: Partial<Condicion> = {}
): Condicion => ({ id: `${indicador}-${extra.estado ?? ""}`, indicador, operador, valor, ...extra });

/** Punto de partida: se elige una y se ajusta. */
export const PLANTILLAS: (Parcial & { id: string })[] = [
  { id: "auxiliar", vigila: "agente", condiciones: [c("tiempoEnEstado", "mayor", 20, { estado: "aux-almuerzo", unidad: "minutos" })] },
  { id: "acw", vigila: "agente", condiciones: [c("tiempoEnEstado", "mayor", 2, { estado: "acw", unidad: "minutos" })] },
  { id: "ocioso", vigila: "agente", criticidad: "informativa", insistencia: "no", condiciones: [c("tiempoEnEstado", "mayor", 10, { estado: "disponible", unidad: "minutos" })] },
  { id: "colaSinAgentes", vigila: "campania", criticidad: "critica", insistencia: "repetir", sostiene: 1, condiciones: [c("enCola", "mayor", 0), c("disponiblesCampania", "igual", 0)] },
  { id: "esperaLarga", vigila: "campania", condiciones: [c("esperaMayor", "mayor", 2, { unidad: "minutos" })] },
  { id: "colaLarga", vigila: "campania", condiciones: [c("enCola", "mayor", 10)] },
  { id: "pocosConectados", vigila: "grupo", sostiene: 5, condiciones: [c("conectados", "menor", 3)] },
];

const SEED: Alerta[] = [
  {
    ...ALERTA_VACIA, id: "al-1", nombre: "Almuerzo largo en Cobranzas", abiertas: 1,
    alcance: { tipo: "grupos", ids: ["wg-cobranzas"] }, condiciones: PLANTILLAS[0].condiciones,
  },
  {
    ...ALERTA_VACIA, id: "al-2", nombre: "Nadie para atender la cola", abiertas: 1, vigila: "campania",
    criticidad: "critica", insistencia: "repetir", sostiene: 1, horario: "campania", porMail: true,
    condiciones: PLANTILLAS[3].condiciones,
  },
  {
    ...ALERTA_VACIA, id: "al-3", nombre: "ACW excedido en Ventas",
    alcance: { tipo: "grupos", ids: ["wg-ventas"] },
    condiciones: [c("tiempoEnEstado", "mayor", 5, { estado: "acw", unidad: "minutos" })],
  },
  {
    ...ALERTA_VACIA, id: "al-4", nombre: "Grupo con poca gente", activa: false, vigila: "grupo",
    sostiene: 5, condiciones: PLANTILLAS[6].condiciones,
  },
];

const store = createMockStore<Alerta[]>("atlas-mock-alertas", SEED);
export function useAlertas() {
  return useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
}
export function guardarAlerta(a: Alerta) {
  const todas = store.read();
  store.write(todas.some((x) => x.id === a.id) ? todas.map((x) => (x.id === a.id ? a : x)) : [...todas, a]);
}
/** Pausar termina las que estén abiertas. */
export function activarAlerta(id: string, activa: boolean) {
  store.write(store.read().map((a) => (a.id === id ? { ...a, activa, abiertas: activa ? a.abiertas : 0 } : a)));
}
export function eliminarAlerta(id: string) {
  store.write(store.read().filter((a) => a.id !== id));
}

type T = (clave: string, vars?: Record<string, string | number>) => string;

export function nombreEstado(id: string, t: T) {
  return estadosAuxiliares.find((e) => e.id === id)?.nombre ?? t(`alertas.estado.${id}`);
}
export function nombresAlcance(a: Alcance): string[] {
  const de = { grupos: gruposTrabajo, campanias, proyectos, todos: [] }[a.tipo];
  return de.filter((x) => a.ids.includes(x.id)).map((x) => x.nombre);
}
function unir(partes: string[], nexo: string) {
  return partes.length < 2 ? (partes[0] ?? "") : `${partes.slice(0, -1).join(", ")} ${nexo} ${partes.at(-1)}`;
}
export const cantidadDe = (n: number, unidad: Unidad, t: T) =>
  t(`alertas.${unidad}${n === 1 ? ".uno" : ""}`, { n });

export function fraseCondicion(x: Condicion, t: T) {
  const i = indicadorDe(x.indicador);
  const estado = x.estado ? nombreEstado(x.estado, t) : "";
  // «más de 0» y «0» se dicen como se hablan.
  if (i.tipo === "cantidad" && x.valor === 0 && x.operador !== "menor")
    return t(`alertas.frase.${x.operador === "igual" ? "ninguno" : "alguno"}.${x.indicador}`, { estado });
  return t(`alertas.frase.${x.indicador}`, {
    cuanto:
      i.tipo === "tiempo"
        ? cantidadDe(x.valor, x.unidad ?? "minutos", t)
        : t(`alertas.frase.op.${x.operador}`, { n: x.valor }),
    estado,
  });
}

/** La regla dicha en palabras: arriba de la pantalla y en el listado. */
export function fraseCuando(a: Pick<Alerta, "vigila" | "union" | "condiciones" | "sostiene" | "unidadSostiene" | "alcance">, t: T) {
  const nombres = nombresAlcance(a.alcance);
  const sujeto = t(`alertas.frase.sujeto.${a.vigila}.${nombres.length === 0 ? "todos" : a.alcance.tipo}`, {
    nombres: unir(nombres, t("alertas.frase.o")),
  });
  return t("alertas.frase.cuando", {
    sujeto,
    condiciones: unir(a.condiciones.map((x) => fraseCondicion(x, t)), t(a.union === "todas" ? "alertas.frase.y" : "alertas.frase.o")),
    sostiene: a.sostiene > 0 ? t("alertas.frase.sostiene", { cuanto: cantidadDe(a.sostiene, a.unidadSostiene, t) }) : "",
  });
}
export function fraseAviso(a: Alerta, t: T) {
  const otras = agentes.filter((x) => a.otrasPersonas.includes(x.id)).map((x) => x.nombre);
  return [
    t("alertas.frase.avisar", {
      quienes: unir([t(`alertas.supervisan.${a.vigila}`), ...otras], t("alertas.frase.y")),
      criticidad: t(`notificaciones.criticidad.${a.criticidad}`),
      mail: a.porMail ? t("alertas.frase.mail") : "",
    }),
    a.insistencia === "no"
      ? ""
      : t(`alertas.frase.insistir.${a.insistencia}`, { cuanto: cantidadDe(a.minutosInsistir, "minutos", t) }),
  ].filter(Boolean).join(" ");
}

export const gruposFeriados = feriados;
