// Alertas (ATLAS-1712): reglas que generan notificaciones solas. La bandeja, la
// criticidad y la forma de verlas son las de las notificaciones (ATLAS-1711).
//
// Una regla se arma eligiendo: qué se vigila, una o más condiciones sobre
// indicadores, a qué se aplica, cuándo y a quién le avisa. No se escriben
// fórmulas.
//
// MOCK: se guardan en el navegador y nadie las evalúa; se disparan con un botón
// de prueba.
// REAL: un servicio compara los datos en vivo contra cada regla activa. Qué
// indicadores hay y con qué demora lo confirma el Chief Innovation Architect.

import { useSyncExternalStore } from "react";
import { translate } from "@/lib/i18n/dictionary";
import { createMockStore } from "@/lib/mock-store";
import {
  agentes,
  campanias,
  cuentas,
  diasSemana,
  estadosAuxiliares,
  feriados,
  gruposTrabajo,
  marcadores,
  proyectos,
  type BusinessHours,
} from "@/lib/mock-data";
import {
  CAMPOS_CONSULTA,
  cumple,
  escribirCampo,
  escribirValor,
  ErrorConsulta,
  interpretar,
  type Ambito,
  type CampoConsulta,
} from "@/lib/consulta-clientes";
import { campoFiltro, condicionVacia, cumpleFiltro, type Condicion as CondicionCliente } from "@/lib/filtro-clientes";
import { clientes, etiquetasCatalogo } from "@/lib/mock-clientes";
import { activaDe, dispararAutomatica, terminarDeAlerta, type Criticidad } from "@/lib/notificaciones";

export type Vigila = "agente" | "grupo" | "campania" | "interaccion" | "cliente" | "cuenta";
export const VIGILA: Vigila[] = ["agente", "grupo", "campania", "interaccion", "cliente", "cuenta"];

export type Operador = "mayor" | "menor" | "igual";
export type Unidad = "segundos" | "minutos" | "horas";
/** De qué lista sale lo que completa a un indicador. */
export type Pide = "estado" | "marca" | "etiqueta" | "canal";

export type Condicion = {
  id: string;
  indicador: string;
  /** El estado, la marca, la etiqueta o el canal, en los indicadores que lo piden. */
  opcion?: string;
  operador: Operador;
  valor: number;
  unidad?: Unidad;
};

export type Indicador = {
  id: string;
  vigila: Vigila;
  /** Un tiempo lleva unidad y solo admite «más de». Un hecho pasa o no pasa: no lleva valor. */
  tipo: "tiempo" | "cantidad" | "hecho";
  pide?: Pide;
  /** Es algo que hace el agente: va en su propio grupo, aparte de los datos de la operación. */
  conducta?: boolean;
  /** Un tiempo que avisa si pasó antes, no después. */
  antes?: boolean;
  /** Con qué tiempo arranca, si no es 1 minuto. */
  inicial?: [number, Unidad];
};

// Solo los que tienen dato en vivo según los contratos. Se suman más con el
// tiempo: abandono y nivel de servicio necesitan reportería.
export const INDICADORES: Indicador[] = [
  { id: "tiempoEnEstado", vigila: "agente", tipo: "tiempo", pide: "estado" },
  { id: "interaccionesAbiertas", vigila: "agente", tipo: "cantidad" },
  { id: "noAtendidasSeguidas", vigila: "agente", tipo: "cantidad", conducta: true },
  { id: "mismoNumero", vigila: "agente", tipo: "cantidad", conducta: true },
  { id: "numerosSinCliente", vigila: "agente", tipo: "cantidad", conducta: true },
  { id: "perdioConexion", vigila: "agente", tipo: "hecho" },
  { id: "conectados", vigila: "grupo", tipo: "cantidad" },
  { id: "disponibles", vigila: "grupo", tipo: "cantidad" },
  { id: "enEstado", vigila: "grupo", tipo: "cantidad", pide: "estado" },
  { id: "enCola", vigila: "campania", tipo: "cantidad" },
  { id: "esperaMayor", vigila: "campania", tipo: "tiempo" },
  { id: "disponiblesCampania", vigila: "campania", tipo: "cantidad" },
  { id: "conectadosCampania", vigila: "campania", tipo: "cantidad" },
  { id: "abandonosSeguidos", vigila: "campania", tipo: "cantidad" },
  { id: "marca", vigila: "interaccion", tipo: "hecho", pide: "marca" },
  { id: "etiquetaCliente", vigila: "interaccion", tipo: "hecho", pide: "etiqueta" },
  { id: "canal", vigila: "interaccion", tipo: "hecho", pide: "canal" },
  { id: "esperaEnCola", vigila: "interaccion", tipo: "tiempo" },
  { id: "duracion", vigila: "interaccion", tipo: "tiempo" },
  // Lo que hace el agente mientras atiende. Se dice qué pasó, no por qué.
  // MOCK: solo se configura.
  // REAL: varios los conoce hoy solo la pantalla del agente; ver la propuesta en
  // relevamiento/alarmas-y-notificaciones.
  { id: "dejoCompartir", vigila: "interaccion", tipo: "hecho", conducta: true },
  { id: "bloqueoPc", vigila: "interaccion", tipo: "hecho", conducta: true },
  { id: "salioDeHermes", vigila: "interaccion", tipo: "hecho", conducta: true },
  { id: "cortoAgente", vigila: "interaccion", tipo: "hecho", conducta: true },
  { id: "cortoAntes", vigila: "interaccion", tipo: "tiempo", conducta: true, antes: true, inicial: [20, "segundos"] },
  { id: "silenciado", vigila: "interaccion", tipo: "tiempo", conducta: true, inicial: [2, "minutos"] },
  { id: "enEspera", vigila: "interaccion", tipo: "tiempo", conducta: true, inicial: [3, "minutos"] },
  { id: "sinRespuesta", vigila: "interaccion", tipo: "tiempo", conducta: true, inicial: [5, "minutos"] },
  // Cuentas. MOCK: solo se configura.
  // REAL: hay que decidir cómo se sabe que una cuenta no funciona; ver la
  // propuesta en relevamiento/alarmas-y-notificaciones.
  { id: "noFunciona", vigila: "cuenta", tipo: "hecho" },
  { id: "fallasSeguidas", vigila: "cuenta", tipo: "cantidad" },
  { id: "sinActividad", vigila: "cuenta", tipo: "tiempo" },
];
export const indicadoresDe = (v: Vigila) => INDICADORES.filter((i) => i.vigila === v);
export const indicadorDe = (id: string) => INDICADORES.find((i) => i.id === id)!;

/** Los estados propios de Atlas; los auxiliares son los del tenant. */
export const ESTADOS_FIJOS = ["disponible", "acw", "noDisponible", "cualquierAuxiliar"];
export const esAuxiliar = (id: string) => estadosAuxiliares.some((e) => e.id === id);

export const CANALES = ["Llamada", "Chat", "Webcall", "Videollamada", "Email"];
/** Las opciones de la lista que pide un indicador. */
export function opcionesDe(pide: Pide, t: T): { id: string; texto: string }[] {
  if (pide === "marca") return marcadores.map((m) => ({ id: m.id, texto: m.nombre }));
  if (pide === "etiqueta") return etiquetasCatalogo.map((e) => ({ id: e.id, texto: e.nombre }));
  if (pide === "canal") return CANALES.map((c) => ({ id: c, texto: t(`alertas.canal.${c}`) }));
  return [...ESTADOS_FIJOS, ...estadosAuxiliares.map((e) => e.id)].map((id) => ({ id, texto: nombreEstado(id, t) }));
}
const nombreOpcion = (x: Condicion, t: T) =>
  opcionesDe(indicadorDe(x.indicador).pide ?? "estado", t).find((o) => o.id === x.opcion)?.texto ?? "";

export type Alcance = { tipo: "todos" | "grupos" | "campanias" | "proyectos" | "cuentas"; ids: string[] };
export const ALCANCES: Record<Vigila, Alcance["tipo"][]> = {
  agente: ["todos", "grupos", "campanias"],
  grupo: ["todos", "grupos"],
  campania: ["todos", "proyectos", "campanias"],
  interaccion: ["todos", "proyectos", "campanias", "grupos"],
  cliente: ["todos", "proyectos"],
  cuenta: ["todos", "cuentas"],
};

/** Al vigilar una campaña o un grupo, lo que pasa les sirve a todos sus agentes. */
export const puedeAvisarAgentes = (vigila: Vigila) => vigila === "campania" || vigila === "grupo";

export type Insistencia = "no" | "repetir" | "subir";

export type Alerta = {
  id: string;
  nombre: string;
  activa: boolean;
  vigila: Vigila;
  union: "todas" | "alguna";
  condiciones: Condicion[];
  /** Al vigilar clientes: las condiciones son sobre sus datos, las mismas del filtro de Clientes. */
  condicionesCliente: CondicionCliente[];
  /** Avisa cuando la cumplen más de esta cantidad de clientes. */
  masDeClientes: number;
  /** En avanzado vale la consulta escrita y no las condiciones. */
  modo: "basico" | "avanzado";
  consulta: string;
  /** Cuánto tiene que mantenerse antes de avisar. 0 = en el momento. */
  sostiene: number;
  unidadSostiene: Unidad;
  alcance: Alcance;
  horario: "siempre" | "campania" | "propio";
  horas?: BusinessHours;
  /** En esas fechas no avisa. Solo con horario propio: si no, valen los de la campaña. */
  feriadosId?: string;
  /** También a los agentes de la campaña o del grupo donde pasa. */
  aLosAgentes?: boolean;
  /** Además de quienes supervisan eso, que la reciben siempre. */
  otrasPersonas: string[];
  /** Junto con el aviso. */
  porMail: boolean;
  criticidad: Criticidad;
  insistencia: Insistencia;
  minutosInsistir: number;
  /** Si pasan `minutosMail` y nadie la atiende. Tiene su propio tiempo. */
  mailSinAtender: boolean;
  minutosMail: number;
};

/** Con qué arranca cada opción de «Qué vigilar». Las de un cliente van aparte. */
export const condicionesIniciales = (vigila: Vigila) => ({
  condiciones: vigila === "cliente" ? [] : [condicionDe(indicadoresDe(vigila)[0].id)],
  condicionesCliente: vigila === "cliente" ? [nuevaCondicionCliente()] : [],
  modo: "basico" as const,
  consulta: "",
});
export const nuevaCondicionCliente = () => condicionVacia(crypto.randomUUID());
export function condicionDe(indicador: string): Condicion {
  const i = indicadorDe(indicador);
  return {
    id: crypto.randomUUID(),
    indicador,
    opcion: i.pide === "estado" ? "cualquierAuxiliar" : i.pide && { marca: marcadores[0].id, etiqueta: etiquetasCatalogo[0].id, canal: CANALES[0] }[i.pide],
    operador: "mayor",
    valor: i.tipo === "cantidad" ? 5 : (i.inicial?.[0] ?? 1),
    unidad: i.tipo === "tiempo" ? (i.inicial?.[1] ?? "minutos") : undefined,
  };
}

export const ALERTA_VACIA: Omit<Alerta, "id" | "condiciones"> = {
  nombre: "",
  condicionesCliente: [],
  masDeClientes: 0,
  modo: "basico",
  consulta: "",
  activa: true,
  vigila: "agente",
  union: "todas",
  sostiene: 0,
  unidadSostiene: "minutos",
  alcance: { tipo: "todos", ids: [] },
  horario: "siempre",
  otrasPersonas: [],
  porMail: false,
  mailSinAtender: false,
  minutosMail: 10,
  criticidad: "importante",
  insistencia: "subir",
  minutosInsistir: 5,
};

type Parcial = Partial<Alerta> & { condiciones: Condicion[] };
const c = (
  indicador: string,
  operador: Operador,
  valor: number,
  extra: Partial<Condicion> = {}
): Condicion => ({ id: `${indicador}-${extra.opcion ?? ""}`, indicador, operador, valor, ...extra });

/** Punto de partida: se elige una y se ajusta. */
export const PLANTILLAS: (Parcial & { id: string })[] = [
  { id: "auxiliar", vigila: "agente", condiciones: [c("tiempoEnEstado", "mayor", 20, { opcion: "aux-almuerzo", unidad: "minutos" })] },
  { id: "acw", vigila: "agente", condiciones: [c("tiempoEnEstado", "mayor", 2, { opcion: "acw", unidad: "minutos" })] },
  { id: "ocioso", vigila: "agente", criticidad: "informativa", insistencia: "no", condiciones: [c("tiempoEnEstado", "mayor", 10, { opcion: "disponible", unidad: "minutos" })] },
  { id: "colaSinAgentes", vigila: "campania", criticidad: "critica", insistencia: "repetir", sostiene: 1, condiciones: [c("enCola", "mayor", 0), c("disponiblesCampania", "igual", 0)] },
  { id: "esperaLarga", vigila: "campania", condiciones: [c("esperaMayor", "mayor", 2, { unidad: "minutos" })] },
  { id: "colaLarga", vigila: "campania", aLosAgentes: true, condiciones: [c("enCola", "mayor", 10)] },
  { id: "pocosConectados", vigila: "grupo", sostiene: 5, condiciones: [c("conectados", "menor", 3)] },
  { id: "noAtiende", vigila: "agente", condiciones: [c("noAtendidasSeguidas", "mayor", 2)] },
  { id: "dejoCompartir", vigila: "interaccion", criticidad: "critica", insistencia: "repetir", condiciones: [c("dejoCompartir", "igual", 1)] },
  { id: "bloqueoPc", vigila: "interaccion", condiciones: [c("bloqueoPc", "igual", 1)] },
  { id: "salioDeHermes", vigila: "interaccion", condiciones: [c("salioDeHermes", "igual", 1)] },
  { id: "cortoAgente", vigila: "interaccion", criticidad: "informativa", insistencia: "no", condiciones: [c("cortoAgente", "igual", 1)] },
  { id: "cortoAntes", vigila: "interaccion", condiciones: [c("cortoAntes", "menor", 20, { unidad: "segundos" })] },
  { id: "silenciado", vigila: "interaccion", condiciones: [c("silenciado", "mayor", 2, { unidad: "minutos" })] },
  { id: "enEspera", vigila: "interaccion", condiciones: [c("enEspera", "mayor", 3, { unidad: "minutos" })] },
  { id: "sinRespuesta", vigila: "interaccion", condiciones: [c("sinRespuesta", "mayor", 5, { unidad: "minutos" })] },
  { id: "mismoNumero", vigila: "agente", condiciones: [c("mismoNumero", "mayor", 5)] },
  { id: "numerosSinCliente", vigila: "agente", condiciones: [c("numerosSinCliente", "mayor", 5)] },
  { id: "abandonos", vigila: "campania", criticidad: "critica", insistencia: "repetir", condiciones: [c("abandonosSeguidos", "mayor", 4)] },
  { id: "marcaGrave", vigila: "interaccion", criticidad: "critica", insistencia: "repetir", condiciones: [c("marca", "igual", 1, { opcion: "mk-4" })] },
  {
    id: "vipEsperando", vigila: "interaccion",
    condiciones: [c("etiquetaCliente", "igual", 1, { opcion: "et-vip" }), c("esperaEnCola", "mayor", 1, { unidad: "minutos" })],
  },
  { id: "cuentaCaida", vigila: "cuenta", criticidad: "critica", insistencia: "repetir", porMail: true, condiciones: [c("noFunciona", "igual", 1)] },
  { id: "cuentaFallas", vigila: "cuenta", condiciones: [c("fallasSeguidas", "mayor", 4)] },
  {
    id: "cuentaSilencio", vigila: "cuenta", condiciones: [c("sinActividad", "mayor", 2, { unidad: "horas" })],
    // De noche el silencio es normal: arranca con un horario de oficina.
    horario: "propio", horas: Object.fromEntries(diasSemana.slice(0, 5).map((d) => [d.key, [{ inicio: "09:00", fin: "18:00" }]])),
  },
  {
    id: "deudaSinContactar", vigila: "cliente", condiciones: [], insistencia: "no",
    condicionesCliente: [
      { id: "d1", campo: "campo-deuda", operador: "mayorIgual", valor: "500000" },
      { id: "d2", campo: "act-ultimo-contacto", operador: "haceMasDias", valor: "7" },
    ],
  },
  {
    id: "vencimientos", vigila: "cliente", condiciones: [], criticidad: "informativa", insistencia: "no", masDeClientes: 10,
    condicionesCliente: [{ id: "v1", campo: "campo-vto", operador: "proximosDias", valor: "3" }],
  },
];

/** Los casos sobre lo que hace el agente se ofrecen juntos, se vigilen en la interacción o en el día. */
export const esDeConducta = (p: { condiciones: Condicion[] }) => p.condiciones.some((x) => indicadorDe(x.indicador).conducta);

const plantilla = (id: string) => PLANTILLAS.find((p) => p.id === id)!;
const SEED: Alerta[] = [
  {
    ...ALERTA_VACIA, id: "al-1", nombre: "Almuerzo largo en Cobranzas",
    alcance: { tipo: "grupos", ids: ["wg-cobranzas"] }, condiciones: plantilla("auxiliar").condiciones,
  },
  {
    ...ALERTA_VACIA, id: "al-2", nombre: "Nadie para atender la cola", vigila: "campania",
    criticidad: "critica", insistencia: "repetir", sostiene: 1, horario: "campania", porMail: true,
    condiciones: plantilla("colaSinAgentes").condiciones,
  },
  {
    ...ALERTA_VACIA, id: "al-3", nombre: "ACW excedido en Ventas",
    alcance: { tipo: "grupos", ids: ["wg-ventas"] },
    condiciones: [c("tiempoEnEstado", "mayor", 5, { opcion: "acw", unidad: "minutos" })],
  },
  {
    ...ALERTA_VACIA, id: "al-4", nombre: "Grupo con poca gente", activa: false, vigila: "grupo",
    sostiene: 5, condiciones: plantilla("pocosConectados").condiciones,
  },
  {
    ...ALERTA_VACIA, id: "al-5", nombre: "Deuda alta sin contactar", vigila: "cliente", insistencia: "no",
    alcance: { tipo: "proyectos", ids: ["proj-1"] }, condiciones: [],
    condicionesCliente: plantilla("deudaSinContactar").condicionesCliente!,
  },
  {
    ...ALERTA_VACIA, id: "al-6", nombre: "VIP esperando", vigila: "interaccion", insistencia: "no",
    condiciones: plantilla("vipEsperando").condiciones,
  },
  {
    ...ALERTA_VACIA, id: "al-7", nombre: "Una cuenta dejó de funcionar", vigila: "cuenta", criticidad: "critica",
    insistencia: "repetir", porMail: true, condiciones: plantilla("cuentaCaida").condiciones,
  },
  {
    ...ALERTA_VACIA, id: "al-8", nombre: "Dejó de compartir en Cobranzas", vigila: "interaccion", criticidad: "critica",
    insistencia: "repetir", alcance: { tipo: "grupos", ids: ["wg-cobranzas"] }, condiciones: plantilla("dejoCompartir").condiciones,
  },
  {
    ...ALERTA_VACIA, id: "al-9", nombre: "Revisar cuanto antes", vigila: "interaccion", criticidad: "critica",
    insistencia: "repetir", condiciones: plantilla("marcaGrave").condiciones,
  },
];

const store = createMockStore<Alerta[]>("atlas-mock-alertas-7", SEED);
export function useAlertas() {
  return useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
}
export function guardarAlerta(a: Alerta) {
  const todas = store.read();
  store.write(todas.some((x) => x.id === a.id) ? todas.map((x) => (x.id === a.id ? a : x)) : [...todas, a]);
}
/** Pausar termina las que estén activas. */
export function activarAlerta(id: string, activa: boolean) {
  store.write(store.read().map((a) => (a.id === id ? { ...a, activa } : a)));
  if (!activa) terminarDeAlerta(id, "pausada");
}
/** Las que valen para una campaña, entre las que se pueden elegir por campaña: las suyas, las de su proyecto y las de todo. */
export function alcanzaCampania(a: Alerta, campania: { id: string; proyectoId: string }) {
  if (a.alcance.tipo === "campanias") return a.alcance.ids.includes(campania.id);
  if (!ALCANCES[a.vigila].includes("campanias")) return false;
  if (a.alcance.tipo === "proyectos") return a.alcance.ids.includes(campania.proyectoId);
  return a.alcance.tipo === "todos";
}
/** Los elementos por los que se puede filtrar «Se aplica a», con su tipo para no confundir dos que se llaman igual. */
export function elementosDeAlcance(campanias: { id: string; nombre: string; proyectoId: string }[], t: T) {
  const de = (tipo: Alcance["tipo"], lista: { id: string; nombre: string }[]) =>
    lista.map((x) => ({ tipo, id: x.id, texto: t(`alertas.filtro.${tipo}`, { nombre: x.nombre }) }));
  return [...de("proyectos", proyectos), ...de("campanias", campanias), ...de("grupos", gruposTrabajo), ...de("cuentas", cuentas)];
}
/** Si la alerta vale para ese elemento: porque lo nombra o porque vale para todos los de su tipo. */
export function alcanza(a: Alerta, e: { tipo: Alcance["tipo"]; id: string }, campanias: { id: string; proyectoId: string }[]) {
  if (e.tipo === "campanias") {
    const campania = campanias.find((c) => c.id === e.id);
    return !!campania && alcanzaCampania(a, campania);
  }
  if (a.alcance.tipo === "todos") return ALCANCES[a.vigila].includes(e.tipo);
  return a.alcance.tipo === e.tipo && a.alcance.ids.includes(e.id);
}
export function eliminarAlerta(id: string) {
  store.write(store.read().filter((a) => a.id !== id));
  terminarDeAlerta(id, "eliminada");
}

type T = (clave: string, vars?: Record<string, string | number>) => string;

export function nombreEstado(id: string, t: T) {
  return estadosAuxiliares.find((e) => e.id === id)?.nombre ?? t(`alertas.estado.${id}`);
}
export function nombresAlcance(a: Alcance): string[] {
  const de = { grupos: gruposTrabajo, campanias, proyectos, cuentas, todos: [] }[a.tipo];
  return de.filter((x) => a.ids.includes(x.id)).map((x) => x.nombre);
}
function unir(partes: string[], nexo: string) {
  return partes.length < 2 ? (partes[0] ?? "") : `${partes.slice(0, -1).join(", ")} ${nexo} ${partes.at(-1)}`;
}
export const cantidadDe = (n: number, unidad: Unidad, t: T) =>
  t(`alertas.${unidad}${n === 1 ? ".uno" : ""}`, { n });

export function fraseCondicion(x: Condicion, t: T) {
  const i = indicadorDe(x.indicador);
  const opcion = x.opcion ? nombreOpcion(x, t) : "";
  // «más de 0» y «0» se dicen como se hablan.
  if (i.tipo === "cantidad" && x.valor === 0 && x.operador !== "menor")
    return t(`alertas.frase.${x.operador === "igual" ? "ninguno" : "alguno"}.${x.indicador}`, { opcion });
  return t(`alertas.frase.${x.indicador}`, {
    cuanto:
      i.tipo === "tiempo"
        ? cantidadDe(x.valor, x.unidad ?? "minutos", t)
        : t(`alertas.frase.op.${x.operador}`, { n: x.valor }),
    opcion,
  });
}

/** La regla dicha en palabras: arriba de la pantalla y en el listado. */
export function fraseCondicionCliente(x: CondicionCliente, t: T) {
  const campo = campoFiltro(x.campo);
  const etiqueta = etiquetasCatalogo.find((e) => e.id === x.valor)?.nombre;
  const dias = x.operador === "proximosDias" || x.operador === "haceMasDias";
  return `${campo.nombre} ${t(`filtro.op.${x.operador}`)} ${(campo.tipo === "etiqueta" ? etiqueta : x.valor) || "…"}${dias ? ` ${t("filtro.dias")}` : ""}`;
}

// --- Modo avanzado: el mismo lenguaje que la consulta de Clientes -----------

const numero = (id: string, nombre: string): CampoConsulta => ({ id, nombre, tipo: "numero", valor: () => undefined });
const duracion = (id: string, nombre: string): CampoConsulta => ({ id, nombre, tipo: "duracion", valor: () => undefined });
const lista = (id: string, nombre: string, valores: string[]): CampoConsulta => ({ id, nombre, tipo: "lista", valores, valor: () => undefined });
const siNo = (id: string, nombre: string): CampoConsulta => ({ id, nombre, tipo: "booleano", valores: ["Sí", "No"], valor: () => undefined });

/**
 * La consulta se escribe igual en todos los idiomas, con los nombres en español:
 * una alerta la pueden abrir personas con idiomas distintos.
 */
const enEspanol: T = (clave, vars) => translate("es", clave, vars);

/** Sobre qué se puede escribir, según lo que se vigila. */
export function ambitoDe(vigila: Vigila): Ambito {
  const t = enEspanol;
  const textos = (pide: Pide) => opcionesDe(pide, t).map((o) => o.texto);
  const estados = textos("estado");
  const campos: Record<Vigila, CampoConsulta[]> = {
    agente: [
      lista("estado", "Estado", estados),
      duracion("tiempo", "Tiempo en el estado"),
      numero("interaccionesAbiertas", t("alertas.ind.interaccionesAbiertas")),
      numero("noAtendidasSeguidas", t("alertas.ind.noAtendidasSeguidas")),
      numero("mismoNumero", t("alertas.ind.mismoNumero")),
      numero("numerosSinCliente", t("alertas.ind.numerosSinCliente")),
      siNo("perdioConexion", "Perdió la conexión"),
    ],
    grupo: [
      numero("conectados", t("alertas.ind.conectados")),
      numero("disponibles", t("alertas.ind.disponibles")),
      ...estados.map((e) => numero(`en-${e}`, `Agentes en ${e}`)),
    ],
    campania: [
      numero("enCola", t("alertas.ind.enCola")),
      duracion("esperaMayor", "Espera más larga"),
      numero("disponiblesCampania", t("alertas.ind.disponiblesCampania")),
      numero("conectadosCampania", t("alertas.ind.conectadosCampania")),
      numero("abandonosSeguidos", t("alertas.ind.abandonosSeguidos")),
    ],
    interaccion: [
      lista("marca", "Marca", textos("marca")),
      lista("etiquetaCliente", "Etiqueta del cliente", textos("etiqueta")),
      lista("canal", "Canal", textos("canal")),
      duracion("esperaEnCola", "Espera en cola"),
      duracion("duracion", "Duración"),
      siNo("dejoCompartir", "Dejó de compartir pantalla"),
      siNo("bloqueoPc", "Bloqueó la PC"),
      siNo("salioDeHermes", "Salió de Hermes"),
      siNo("cortoAgente", "La cortó el agente"),
      duracion("cortoAntes", "Cortó el agente a los"),
      duracion("silenciado", "Micrófono silenciado"),
      duracion("enEspera", "Cliente en espera"),
      duracion("sinRespuesta", "Cliente sin respuesta"),
    ],
    cuenta: [
      siNo("noFunciona", "Funciona"),
      numero("fallasSeguidas", t("alertas.ind.fallasSeguidas")),
      duracion("sinActividad", "Sin recibir nada"),
      lista("tipo", "Tipo", [...new Set(cuentas.map((x) => x.tipo))]),
    ],
    cliente: CAMPOS_CONSULTA,
  };
  return { campos: campos[vigila], sinOrden: true };
}

const SIGNO: Record<Operador, string> = { mayor: ">", menor: "<", igual: "=" };
const entreComillas = (nombre: string) => escribirCampo({ nombre } as CampoConsulta);

function escribirCondicion(x: Condicion) {
  const t = enEspanol;
  const i = indicadorDe(x.indicador);
  const campo = (id: string) => escribirCampo(ambitoDe(i.vigila).campos.find((f) => f.id === id)!);
  const tiempo = `${x.valor}${(x.unidad ?? "minutos")[0]}`;
  if (x.indicador === "tiempoEnEstado")
    return `${campo("estado")} = ${escribirValor(nombreOpcion(x, t))} Y ${campo("tiempo")} > ${tiempo}`;
  if (i.tipo === "tiempo") return `${campo(x.indicador)} ${i.antes ? "<" : ">"} ${tiempo}`;
  if (i.tipo === "hecho")
    return `${campo(x.indicador)} = ${i.pide ? escribirValor(nombreOpcion(x, t)) : x.indicador === "noFunciona" ? "No" : "Sí"}`;
  const nombre = i.pide ? `Agentes en ${nombreOpcion(x, t)}` : t(`alertas.ind.${x.indicador}`);
  return `${entreComillas(nombre)} ${SIGNO[x.operador]} ${x.valor}`;
}

function escribirCondicionCliente(x: CondicionCliente) {
  if (!x.valor.trim()) return "";
  if (x.campo === "etiqueta") {
    const nombre = etiquetasCatalogo.find((e) => e.id === x.valor)?.nombre ?? x.valor;
    return `Etiquetas ${x.operador === "tiene" ? "EN" : "NO EN"} (${escribirValor(nombre)})`;
  }
  const campo = entreComillas(campoFiltro(x.campo).nombre);
  const valor = escribirValor(x.valor);
  switch (x.operador) {
    case "proximosDias":
      return `${campo} >= hoy Y ${campo} <= +${x.valor}d`;
    case "haceMasDias":
      return `${campo} <= -${x.valor}d`;
    case "contiene":
      return `${campo} CONTIENE ${valor}`;
    default:
      return `${campo} ${{ es: "=", noEs: "!=", mayorIgual: ">=", menorIgual: "<=", antesDe: "<", despuesDe: ">" }[x.operador as "es"]} ${valor}`;
  }
}

/** Las condiciones armadas, escritas como consulta: con eso abre el avanzado. */
export function escribirConsulta(a: Pick<Alerta, "vigila" | "union" | "condiciones" | "condicionesCliente">) {
  const partes = (
    a.vigila === "cliente" ? a.condicionesCliente.map(escribirCondicionCliente) : a.condiciones.map((x) => escribirCondicion(x))
  ).filter(Boolean);
  // Con «alguna», una condición que ya lleva Y va entre paréntesis.
  const agrupadas = a.union === "alguna" && partes.length > 1 ? partes.map((p) => (p.includes(" Y ") ? `(${p})` : p)) : partes;
  return agrupadas.join(a.union === "todas" ? " Y " : " O ");
}

/** Qué tiene de malo la consulta, en palabras, o null. */
export function errorConsulta(consulta: string, vigila: Vigila, t: T): string | null {
  if (!consulta.trim()) return t("alertas.consulta.vacia");
  try {
    interpretar(consulta, ambitoDe(vigila));
    return null;
  } catch (e) {
    if (e instanceof ErrorConsulta) return e.message;
    throw e;
  }
}

function losQueCumplen(a: Alerta) {
  if (a.modo === "avanzado") {
    const { filtro } = interpretar(a.consulta, ambitoDe("cliente"));
    return clientes.filter((c) => cumple(c, filtro));
  }
  return clientes.filter((c) =>
    a.union === "todas"
      ? cumpleFiltro(c, a.condicionesCliente)
      : a.condicionesCliente.some((x) => cumpleFiltro(c, [x]))
  );
}
/** Cuántos clientes de ejemplo la cumplen hoy, para ver si la regla tiene sentido. */
export function clientesQueCumplen(a: Alerta, t: T): number | null {
  if (a.modo === "avanzado" && errorConsulta(a.consulta, "cliente", t)) return null;
  return losQueCumplen(a).length;
}

export function fraseCuando(
  a: Pick<
    Alerta,
    "vigila" | "union" | "condiciones" | "condicionesCliente" | "masDeClientes" | "modo" | "consulta" | "sostiene" | "unidadSostiene" | "alcance"
  >,
  t: T
) {
  const nombres = nombresAlcance(a.alcance);
  const varios = a.vigila === "cliente" && a.masDeClientes > 0;
  const sujeto = t(`alertas.frase.sujeto.${a.vigila}.${nombres.length === 0 ? "todos" : a.alcance.tipo}${varios ? ".varios" : ""}`, {
    nombres: unir(nombres, t("alertas.frase.o")),
    n: a.masDeClientes,
  });
  const partes = a.vigila === "cliente" ? a.condicionesCliente.map((x) => fraseCondicionCliente(x, t)) : a.condiciones.map((x) => fraseCondicion(x, t));
  const condiciones = unir(partes, t(a.union === "todas" ? "alertas.frase.y" : "alertas.frase.o"));
  const verbo = t(varios ? "alertas.frase.cumplan" : "alertas.frase.cumpla");
  return t("alertas.frase.cuando", {
    sujeto,
    condiciones:
      a.modo === "avanzado" ? `${verbo} «${a.consulta.trim()}»` : a.vigila === "cliente" ? `${verbo}: ${condiciones}` : condiciones,
    sostiene: a.sostiene > 0 ? t("alertas.frase.sostiene", { cuanto: cantidadDe(a.sostiene, a.unidadSostiene, t) }) : "",
  });
}
export function fraseAviso(a: Alerta, t: T) {
  const otras = agentes.filter((x) => a.otrasPersonas.includes(x.id)).map((x) => x.nombre);
  return [
    t("alertas.frase.avisar", {
      quienes: unir([t(`alertas.supervisan.${a.vigila}`), ...(a.aLosAgentes ? [t(`alertas.agentes.${a.vigila}`)] : []), ...otras], t("alertas.frase.y")),
      criticidad: t(`notificaciones.criticidad.${a.criticidad}`),
      mail: a.porMail ? t("alertas.frase.mail") : "",
    }),
    a.insistencia === "no"
      ? ""
      : t(`alertas.frase.insistir.${a.insistencia}`, { cuanto: cantidadDe(a.minutosInsistir, "minutos", t) }),
    a.mailSinAtender ? t("alertas.frase.mailSinAtender", { cuanto: cantidadDe(a.minutosMail, "minutos", t) }) : "",
  ].filter(Boolean).join(" ");
}

export const gruposFeriados = feriados;

// --- Disparo de prueba ------------------------------------------------------
/** Pasan en un momento: no «dejan de pasar», terminan al atenderlas. */
const INSTANTANEOS = [
  "marca", "dejoCompartir", "bloqueoPc", "salioDeHermes", "cortoAgente", "cortoAntes", "perdioConexion",
  "noAtendidasSeguidas", "mismoNumero", "numerosSinCliente", "abandonosSeguidos",
];

// MOCK: dispara la alerta con un caso de ejemplo; repetirla suma otro. El texto
// queda en el idioma de quien la dispara.
// REAL: lo arma el backend con lo que pasó, en el idioma de cada persona.
export function simularDisparo(a: Alerta, t: T) {
  const elegidos = <X extends { id: string }>(lista: X[], tipo: Alcance["tipo"]) =>
    a.alcance.tipo === tipo ? lista.filter((x) => a.alcance.ids.includes(x.id)) : lista;
  const grupos = elegidos(gruposTrabajo, "grupos");
  const enCampanias = elegidos(campanias, "campanias");
  // El supervisor que prueba no se avisa de sí mismo.
  const gente = grupos.flatMap((g) =>
    agentes.filter((x) => x.habilitado && x.id !== "ag-1" && g.usuarioIds.includes(x.id)).map((x) => ({ sobre: x.nombre, donde: g.nombre }))
  );
  const conducta = a.condiciones.some((x) => indicadorDe(x.indicador).conducta);
  const deClientes = a.vigila === "cliente" ? losQueCumplen(a) : [];
  const habilitados = (ids: string[]) => ids.filter((id) => agentes.some((x) => x.id === id && x.habilitado));
  const posibles: { sobre: string; donde?: string; agentes?: string[] }[] = {
    agente: () => gente,
    grupo: () => grupos.map((g) => ({ sobre: g.nombre, agentes: habilitados(g.usuarioIds) })),
    campania: () => enCampanias.map((c) => ({ sobre: c.nombre, agentes: habilitados(c.usuariosAsignados) })),
    interaccion: () =>
      clientes.map((c, i) => ({
        sobre: t("alertas.hecho.interaccion", { nombre: `${c.nombre} ${c.apellido}` }),
        donde: conducta && gente.length > 0 ? gente[i % gente.length].sobre : enCampanias[i % enCampanias.length]?.nombre,
      })),
    cliente: () => [...deClientes, ...clientes.filter((c) => !deClientes.includes(c))].map((c) => ({ sobre: `${c.nombre} ${c.apellido}` })),
    cuenta: () => elegidos(cuentas, "cuentas").map((c) => ({ sobre: c.nombre })),
  }[a.vigila]();
  const ya = activaDe(a.id)?.situacion?.casos.filter((c) => !c.fin).map((c) => c.sobre) ?? [];
  const libres = posibles.filter((p, i) => !ya.includes(p.sobre) && posibles.findIndex((q) => q.sobre === p.sobre) === i);
  // Una de clientes llega con todos los que cumplen; el resto, de a uno.
  const cuantos = a.vigila === "cliente" && ya.length === 0 ? Math.max(a.masDeClientes + 1, deClientes.length) : 1;
  if (libres.length === 0) return;
  const hechos =
    a.modo === "avanzado"
      ? [t("alertas.hecho.consulta", { consulta: a.consulta.trim() })]
      : a.vigila === "cliente"
        ? [t("alertas.hecho.cliente", { condiciones: unir(a.condicionesCliente.map((x) => fraseCondicionCliente(x, t)), t("alertas.frase.y")) })]
        : // Con «alguna», alcanza con que pase una.
          (a.union === "todas" ? a.condiciones : a.condiciones.slice(0, 1)).map((x) => hecho(x, t));
  dispararAutomatica(
    { asunto: a.nombre, porMail: a.porMail, otrasPersonas: a.otrasPersonas },
    {
      alertaId: a.id,
      instantanea: a.modo === "basico" && a.condiciones.some((x) => INSTANTANEOS.includes(x.indicador)),
      criticidad: a.criticidad,
      insistencia: a.insistencia,
      minutosInsistir: a.minutosInsistir,
      minutosMail: a.mailSinAtender ? a.minutosMail : undefined,
    },
    libres.slice(0, cuantos).map((c) => ({ ...c, agentes: a.aLosAgentes ? c.agentes : undefined, hechos }))
  );
}

/** Una condición contada como algo que pasó. */
function hecho(x: Condicion, t: T) {
  const i = indicadorDe(x.indicador);
  const opcion = x.opcion ? nombreOpcion(x, t) : "";
  if (i.tipo === "cantidad")
    return t("alertas.hecho.cantidad", {
      que: i.pide ? t("alertas.hecho.enEstado", { opcion }) : t(`alertas.ind.${x.indicador}`),
      n: x.operador === "mayor" ? x.valor + 1 : x.operador === "menor" ? Math.max(0, x.valor - 1) : x.valor,
    });
  return t(`alertas.hecho.${x.indicador}`, {
    opcion,
    cuanto: i.tipo === "tiempo" ? cantidadDe(x.valor, x.unidad ?? "minutos", t) : "",
  });
}
