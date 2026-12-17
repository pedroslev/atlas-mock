// Reportería de Olimpo (ATLAS-1585): tableros, widgets guardados y Biblioteca.
// MOCK: los tableros se guardan en el navegador y los números son inventados; los "en vivo" se
// mueven solos para mostrar el comportamiento.
// REAL: Olimpo guarda dueño, visibilidad, favoritos y origen de cada tablero. Con qué se dibujan
// los widgets y de dónde salen los datos lo define el Chief Innovation Architect.

import { useSyncExternalStore } from "react";
import { createMockStore } from "@/lib/mock-store";
import { agentes, campanias, gruposTrabajo } from "@/lib/mock-data";
import { enCursoDe, type Interaccion } from "@/lib/mock-interacciones";
import { enAuxiliar, exitoPorDia, jornadasDe, porcentaje, rankingDeClasificaciones, totalesDeResultados } from "@/lib/mock-tableros-sistema";

/** Usuario conectado en el mock: el mismo que usa la vista recordada de las tablas. */
export const YO = agentes[0].id;
/** Dueño de los tableros y widgets que trae Atlas: los «de sistema». */
export const MITROL = "mitrol";

// --- Indicadores ----------------------------------------------------------

export type Forma = "numero" | "linea" | "barras" | "tabla" | "apiladas" | "lineaTiempo";
export type Corte = "dia" | "campania" | "grupo" | "agente" | "estado" | "clasificacion" | "ninguno";
export type Unidad = "cantidad" | "porcentaje" | "tiempo";

export type Indicador = {
  id: string;
  vivo: boolean;
  unidad: Unidad;
  /** Formas posibles y, en cada una, por qué se puede abrir. */
  formas: Partial<Record<Forma, Corte[]>>;
  base: number;
};

export const INDICADORES: Indicador[] = [
  { id: "agentes", vivo: true, unidad: "cantidad", base: 0, formas: { tabla: ["agente"] } },
  { id: "agentesPorEstado", vivo: true, unidad: "cantidad", base: 0, formas: { barras: ["estado"] } },
  { id: "disponibles", vivo: true, unidad: "cantidad", base: 4, formas: { numero: ["ninguno"], barras: ["campania", "grupo"] } },
  { id: "enCola", vivo: true, unidad: "cantidad", base: 7, formas: { numero: ["ninguno"], barras: ["campania"] } },
  { id: "esperaMaxima", vivo: true, unidad: "tiempo", base: 96, formas: { numero: ["ninguno"], barras: ["campania"] } },
  { id: "enCurso", vivo: true, unidad: "cantidad", base: 9, formas: { numero: ["ninguno"], tabla: ["agente"] } },
  { id: "atendidas", vivo: false, unidad: "cantidad", base: 420, formas: { numero: ["ninguno"], linea: ["dia"], barras: ["campania", "grupo", "agente"] } },
  { id: "abandonadas", vivo: false, unidad: "cantidad", base: 38, formas: { numero: ["ninguno"], linea: ["dia"], barras: ["campania"] } },
  { id: "nivelServicio", vivo: false, unidad: "porcentaje", base: 82, formas: { numero: ["ninguno"], linea: ["dia"], barras: ["campania"] } },
  { id: "aht", vivo: false, unidad: "tiempo", base: 312, formas: { numero: ["ninguno"], linea: ["dia"], barras: ["campania", "agente"] } },
  { id: "clasificaciones", vivo: false, unidad: "cantidad", base: 90, formas: { barras: ["clasificacion"], tabla: ["clasificacion"] } },
  { id: "agentesConectados", vivo: true, unidad: "cantidad", base: 0, formas: { numero: ["ninguno"] } },
  { id: "enAuxiliar", vivo: true, unidad: "cantidad", base: 0, formas: { numero: ["ninguno"] } },
  { id: "conectados", vivo: false, unidad: "cantidad", base: 9, formas: { numero: ["ninguno"] } },
  { id: "tiempoConectado", vivo: false, unidad: "tiempo", base: 25200, formas: { numero: ["ninguno"], barras: ["agente"] } },
  { id: "desconexiones", vivo: false, unidad: "cantidad", base: 0, formas: { numero: ["ninguno"], barras: ["agente"] } },
  { id: "lineaTiempo", vivo: false, unidad: "tiempo", base: 0, formas: { lineaTiempo: ["agente"] } },
  { id: "jornadas", vivo: false, unidad: "cantidad", base: 0, formas: { tabla: ["agente"] } },
  { id: "exito", vivo: false, unidad: "porcentaje", base: 0, formas: { numero: ["ninguno"], linea: ["dia"] } },
  { id: "clasificadas", vivo: false, unidad: "cantidad", base: 0, formas: { numero: ["ninguno"] } },
  { id: "sinClasificar", vivo: false, unidad: "cantidad", base: 0, formas: { numero: ["ninguno"] } },
  { id: "tiposPorCampania", vivo: false, unidad: "cantidad", base: 0, formas: { apiladas: ["campania"] } },
  { id: "exitoPorAgente", vivo: false, unidad: "porcentaje", base: 0, formas: { tabla: ["agente"] } },
  { id: "detalle", vivo: false, unidad: "cantidad", base: 0, formas: { tabla: ["ninguno"] } },
];
export const indicadorDe = (id: string) => INDICADORES.find((i) => i.id === id) ?? INDICADORES[0];

// --- Tableros y widgets ---------------------------------------------------

/** Ancho en cuartos de pantalla. */
export type Ancho = 1 | 2 | 4;

export type Widget = {
  id: string;
  titulo: string;
  indicador: string;
  forma: Forma;
  corte: Corte;
  ancho: Ancho;
};

export type Visibilidad = "privado" | "compartido" | "publico";

export type Tablero = {
  id: string;
  nombre: string;
  descripcion: string;
  /** Id de usuario, o MITROL. */
  duenio: string;
  visibilidad: Visibilidad;
  compartidoCon: { usuarios: string[]; grupos: string[] };
  widgets: Widget[];
  modificado: string;
  /** De qué tablero se copió. Es solo una referencia: cambiar uno no cambia el otro. */
  base?: { id: string; nombre: string };
  /** Agregado a los de sistema hace poco. */
  nuevo?: boolean;
};

export type WidgetGuardado = {
  id: string;
  duenio: string;
  visibilidad: "privado" | "publico";
  widget: Omit<Widget, "id">;
};

const NADIE = { usuarios: [], grupos: [] };
const w = (id: string, titulo: string, indicador: string, forma: Forma, corte: Corte, ancho: Ancho): Widget => ({
  id, titulo, indicador, forma, corte, ancho,
});

// Los de sistema: los que vienen con todo tenant. Son los que más se usan hoy y los que Atlas ya
// puede mostrar con lo que guarda (relevamiento de ATLAS-1585, AF-686).
const TABLEROS: Tablero[] = [
  {
    // ¿Quién necesita atención ahora? Primero lo que pide atención; las acciones abren Olimpo.
    id: "supervision-en-vivo", nombre: "Supervisión en vivo", descripcion: "Quién necesita atención ahora: agentes e interacciones en curso.",
    duenio: MITROL, visibilidad: "publico", compartidoCon: NADIE, modificado: "2026-12-14",
    // REAL: «En cola» necesita que Atlas registre la entrada y salida de cola (ATLAS-1589).
    widgets: [
      w("a", "Conectados", "agentesConectados", "numero", "ninguno", 1),
      w("b", "Disponibles", "disponibles", "numero", "ninguno", 1),
      w("c", "En auxiliar", "enAuxiliar", "numero", "ninguno", 1),
      w("d", "Interacciones en curso", "enCurso", "numero", "ninguno", 1),
      w("g", "Interacciones en cola", "enCola", "numero", "ninguno", 1),
      w("e", "Agentes", "agentes", "tabla", "agente", 4),
      w("f", "Interacciones en curso", "enCurso", "tabla", "agente", 4),
    ],
  },
  {
    // Encontrar una interacción: es un buscador, sin gráficos.
    id: "interacciones", nombre: "Interacciones", descripcion: "Buscar una interacción terminada y escucharla, verla o leerla.",
    duenio: MITROL, visibilidad: "publico", compartidoCon: NADIE, modificado: "2026-12-14",
    widgets: [w("a", "Interacciones", "detalle", "tabla", "ninguno", 4)],
  },
  {
    // ¿Cuándo trabajó cada uno? Reemplaza a «Login de Agentes».
    id: "sesiones-de-agentes", nombre: "Sesiones de agentes", descripcion: "Cuándo entró y salió cada agente, cuánto estuvo conectado y si se le cortó la conexión.",
    duenio: MITROL, visibilidad: "publico", compartidoCon: NADIE, modificado: "2026-12-14", nuevo: true,
    widgets: [
      w("a", "Agentes que se conectaron", "conectados", "numero", "ninguno", 1),
      w("b", "Tiempo conectado promedio", "tiempoConectado", "numero", "ninguno", 1),
      w("c", "Desconexiones", "desconexiones", "numero", "ninguno", 2),
      w("d", "Hoy", "lineaTiempo", "lineaTiempo", "agente", 4),
      w("e", "Por agente y por día", "jornadas", "tabla", "agente", 4),
    ],
  },
  {
    // ¿Qué campañas y agentes logran resultados? Por el tipo de cada clasificación.
    id: "resultados-de-gestion", nombre: "Resultados de gestión", descripcion: "Qué campañas y agentes logran resultados, según el tipo de cada clasificación.",
    duenio: MITROL, visibilidad: "publico", compartidoCon: NADIE, modificado: "2026-12-14", nuevo: true,
    widgets: [
      w("a", "Éxito", "exito", "numero", "ninguno", 1),
      w("b", "Clasificadas", "clasificadas", "numero", "ninguno", 1),
      w("c", "Sin clasificar", "sinClasificar", "numero", "ninguno", 2),
      w("d", "Resultados por campaña", "tiposPorCampania", "apiladas", "campania", 2),
      w("e", "Éxito por día", "exito", "linea", "dia", 2),
      w("f", "Por agente", "exitoPorAgente", "tabla", "agente", 2),
      w("g", "Clasificaciones", "clasificaciones", "tabla", "clasificacion", 2),
    ],
  },
  {
    id: "cobranzas-turno-tarde", nombre: "Cobranzas · turno tarde", descripcion: "Indicadores para el inicio del turno.",
    duenio: "ag-5", visibilidad: "publico", compartidoCon: NADIE, modificado: "2026-12-09",
    base: { id: "supervision-en-vivo", nombre: "Supervisión en vivo" },
    widgets: [
      w("a", "En cola", "enCola", "numero", "ninguno", 1),
      w("b", "Agentes disponibles", "disponibles", "numero", "ninguno", 1),
      w("c", "Atendidas", "atendidas", "numero", "ninguno", 1),
      w("d", "Abandonadas", "abandonadas", "numero", "ninguno", 1),
      w("e", "Interacciones en curso", "enCurso", "tabla", "agente", 4),
      w("f", "Atendidas por día", "atendidas", "linea", "dia", 4),
    ],
  },
  {
    id: "seguimiento-mora", nombre: "Seguimiento de mora", descripcion: "Resultados de las campañas de mora.",
    duenio: "ag-3", visibilidad: "publico", compartidoCon: NADIE, modificado: "2026-12-04",
    widgets: [
      w("a", "Clasificaciones", "clasificaciones", "barras", "clasificacion", 2),
      w("b", "Abandonadas por día", "abandonadas", "linea", "dia", 2),
    ],
  },
  {
    id: "mi-equipo", nombre: "Mi equipo", descripcion: "",
    duenio: YO, visibilidad: "privado", compartidoCon: NADIE, modificado: "2026-12-11",
    widgets: [
      w("a", "Agentes", "agentes", "tabla", "agente", 4),
      w("b", "Atendidas por agente", "atendidas", "barras", "agente", 2),
      w("c", "AHT por día", "aht", "linea", "dia", 2),
    ],
  },
];

const GUARDADOS: WidgetGuardado[] = [
  { id: "wgu-1", duenio: MITROL, visibilidad: "publico", widget: { titulo: "Agentes con acciones", indicador: "agentes", forma: "tabla", corte: "agente", ancho: 4 } },
  { id: "wgu-2", duenio: MITROL, visibilidad: "publico", widget: { titulo: "Resultados por campaña", indicador: "tiposPorCampania", forma: "apiladas", corte: "campania", ancho: 2 } },
  { id: "wgu-3", duenio: "ag-5", visibilidad: "publico", widget: { titulo: "Espera por campaña", indicador: "esperaMaxima", forma: "barras", corte: "campania", ancho: 2 } },
  { id: "wgu-4", duenio: YO, visibilidad: "privado", widget: { titulo: "AHT por agente", indicador: "aht", forma: "barras", corte: "agente", ancho: 2 } },
];

type Estado = { tableros: Tablero[]; guardados: WidgetGuardado[]; favoritos: string[] };
const store = createMockStore<Estado>("atlas-mock-reporteria-6", {
  tableros: TABLEROS,
  guardados: GUARDADOS,
  favoritos: ["supervision-en-vivo", "interacciones"],
});

export const useReporteria = () => useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);

const hoy = () => new Date().toISOString().slice(0, 10);
const idNuevo = (prefijo: string) => `${prefijo}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

export function guardarTablero(t: Tablero) {
  const e = store.read();
  const t2 = { ...t, modificado: hoy() };
  const existe = e.tableros.some((x) => x.id === t.id);
  store.write({ ...e, tableros: existe ? e.tableros.map((x) => (x.id === t.id ? t2 : x)) : [...e.tableros, t2] });
}
export function eliminarTablero(id: string) {
  const e = store.read();
  store.write({ ...e, tableros: e.tableros.filter((x) => x.id !== id), favoritos: e.favoritos.filter((x) => x !== id) });
}
export function alternarFavorito(id: string) {
  const e = store.read();
  store.write({ ...e, favoritos: e.favoritos.includes(id) ? e.favoritos.filter((x) => x !== id) : [...e.favoritos, id] });
}
export function guardarWidget(widget: Omit<Widget, "id">, visibilidad: WidgetGuardado["visibilidad"]) {
  const e = store.read();
  store.write({ ...e, guardados: [...e.guardados, { id: idNuevo("wgu"), duenio: YO, visibilidad, widget }] });
}
export function eliminarWidget(id: string) {
  const e = store.read();
  store.write({ ...e, guardados: e.guardados.filter((x) => x.id !== id) });
}

export const esMio = (x: { duenio: string }) => x.duenio === YO;
export const nombreDuenio = (id: string) =>
  id === MITROL ? "Sistema" : agentes.find((a) => a.id === id)?.nombre ?? id;

const misGrupos = () => gruposTrabajo.filter((g) => g.usuarioIds.includes(YO)).map((g) => g.id);
/** Lo que aparece en la Biblioteca: lo propio, lo público y lo compartido conmigo o con mi grupo. */
export function puedeVer(t: Tablero) {
  if (esMio(t) || t.visibilidad === "publico") return true;
  if (t.visibilidad === "privado") return false;
  return t.compartidoCon.usuarios.includes(YO) || t.compartidoCon.grupos.some((g) => misGrupos().includes(g));
}
export function tiempoDe(t: Tablero): "vivo" | "historico" | "ambos" | "vacio" {
  const vivos = t.widgets.filter((x) => indicadorDe(x.indicador).vivo).length;
  if (t.widgets.length === 0) return "vacio";
  return vivos === 0 ? "historico" : vivos === t.widgets.length ? "vivo" : "ambos";
}
export function nombreLibre(base: string, existentes: string[]) {
  const usados = existentes.map((e) => e.trim().toLowerCase());
  if (!usados.includes(base.trim().toLowerCase())) return base;
  let i = 2;
  while (usados.includes(`${base} (${i})`.toLowerCase())) i++;
  return `${base} (${i})`;
}

/**
 * Usar un tablero como base: copia nueva, propia y privada. El original no se toca, y los cambios
 * que tenga después no llegan a la copia.
 */
export function copiaDe(t: Tablero, nombre: string): Tablero {
  return {
    id: idNuevo("tab"), nombre, descripcion: t.descripcion, duenio: YO, visibilidad: "privado", compartidoCon: NADIE,
    widgets: t.widgets.map((x) => ({ ...x })), modificado: hoy(), base: { id: t.id, nombre: t.nombre },
  };
}
export const tableroVacio = (): Tablero => ({
  id: idNuevo("tab"), nombre: "", descripcion: "", duenio: YO, visibilidad: "privado", compartidoCon: NADIE, widgets: [], modificado: hoy(),
});
export const widgetConId = (x: Omit<Widget, "id">): Widget => ({ ...x, id: idNuevo("w") });

// --- Datos de ejemplo -----------------------------------------------------

export type Filtros = { dias: number; campania: string; grupo: string; detalle: FiltrosDetalle };
/** Filtros que suma un tablero con el detalle de interacciones. Vacío = sin filtrar. */
export type FiltrosDetalle = {
  buscar: string; agente: string; canal: string; clasificacion: string; sentido: string; pantalla: string; id: string; desde: string; hasta: string;
};
export const SIN_DETALLE: FiltrosDetalle = { buscar: "", agente: "", canal: "", clasificacion: "", sentido: "", pantalla: "", id: "", desde: "", hasta: "" };
export const SIN_FILTROS: Filtros = { dias: 7, campania: "", grupo: "", detalle: SIN_DETALLE };

/** Número estable entre 0 y 1 a partir de un texto: mismos datos en cada visita. */
export function azar(semilla: string) {
  let h = 2166136261;
  for (let i = 0; i < semilla.length; i++) h = Math.imul(h ^ semilla.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

// Las campañas que supervisa el usuario conectado: es lo único que ve en cualquier tablero.
export const MIS_CAMPANIAS = campanias.slice(0, 4);
export const ESTADOS = ["disponible", "conectado", "administrativo", "pausa"] as const;
export type EstadoAgente = (typeof ESTADOS)[number];

export type FilaAgente = {
  id: string; nombre: string; grupoId: string; campaniaId: string; estado: EstadoAgente; segundos: number; enCurso: Interaccion[]; yo: boolean;
};

/** Agentes en vivo. Cada uno pasa por una secuencia de estados; `seg` son los segundos desde que se abrió. */
export function agentesEnVivo(seg: number, f: Filtros): FilaAgente[] {
  const ids = ["ag-1", "ag-2", "ag-3", "ag-6", "ag-7", "ag-8", "ag-9", "ag-5", "ag-10"];
  return ids
    .map((id, i) => {
      const a = agentes.find((x) => x.id === id)!;
      const grupo = gruposTrabajo.find((g) => g.usuarioIds.includes(id))!;
      const campaniaId = MIS_CAMPANIAS[i % MIS_CAMPANIAS.length].id;
      const enCurso = enCursoDe(id);
      if (enCurso.length > 0) {
        return { id, nombre: a.nombre, grupoId: grupo.id, campaniaId, estado: "conectado" as const, segundos: 60 + i * 47 + seg, enCurso, yo: id === YO };
      }
      const resto: EstadoAgente[] = ["disponible", "administrativo", "disponible", "pausa"];
      const largo = 25 + i * 7;
      const t = seg + i * 13;
      return { id, nombre: a.nombre, grupoId: grupo.id, campaniaId, estado: resto[(Math.floor(t / largo) + i) % 4], segundos: (t % largo) + i * 9, enCurso, yo: id === YO };
    })
    .filter((a) => (!f.grupo || a.grupoId === f.grupo) && (!f.campania || a.campaniaId === f.campania) && (!f.detalle.agente || a.id === f.detalle.agente));
}

export type Punto = { clave: string; valor: number };

/** Serie de un widget. En los históricos `seg` no cambia nada. */
export function serieDe(x: Widget, f: Filtros, seg: number): Punto[] {
  const ind = indicadorDe(x.indicador);
  const factor = ind.unidad === "cantidad" ? (f.campania ? 0.35 : 1) * (f.grupo ? 0.55 : 1) : 1;
  const valor = (clave: string, escala = 1) => {
    const paso = ind.vivo ? `:${Math.floor(seg / 5)}` : `:${f.campania}${f.grupo}`;
    const variacion = ind.unidad === "porcentaje" ? 0.85 + azar(ind.id + clave + paso) * 0.27 : 0.6 + azar(ind.id + clave + paso) * 0.8;
    const v = Math.max(0, Math.round(ind.base * variacion * escala * factor));
    return ind.unidad === "porcentaje" ? Math.min(100, v) : v;
  };
  if (x.indicador === "agentesPorEstado") {
    const filas = agentesEnVivo(seg, f);
    return ESTADOS.map((e) => ({ clave: e, valor: filas.filter((a) => a.estado === e).length }));
  }
  if (x.indicador === "disponibles" && x.corte === "ninguno") {
    return [{ clave: "", valor: agentesEnVivo(seg, f).filter((a) => a.estado === "disponible").length }];
  }
  if (x.indicador === "enCurso" && x.corte === "ninguno") {
    return [{ clave: "", valor: agentesEnVivo(seg, f).reduce((n, a) => n + a.enCurso.length, 0) }];
  }
  // Lo que sale de las sesiones y de las clasificaciones cierra con sus tablas.
  const vivos = () => agentesEnVivo(seg, f);
  const jornadas = () => jornadasDe(f);
  const res = () => totalesDeResultados(f);
  switch (x.indicador) {
    case "agentesConectados": return [{ clave: "", valor: vivos().length }];
    case "enAuxiliar": return [{ clave: "", valor: vivos().filter((a) => enAuxiliar(a.estado)).length }];
    case "conectados": return [{ clave: "", valor: new Set(jornadas().map((j) => j.agenteId)).size }];
    case "tiempoConectado":
      if (x.corte === "agente") return agentesEnVivo(0, f).map((a) => { const js = jornadas().filter((j) => j.agenteId === a.id); return { clave: a.nombre, valor: js.length ? Math.round(js.reduce((n, j) => n + j.segundos, 0) / js.length) : 0 }; });
      return [{ clave: "", valor: Math.round(jornadas().reduce((n, j) => n + j.segundos, 0) / Math.max(1, jornadas().length)) }];
    case "desconexiones":
      if (x.corte === "agente") return agentesEnVivo(0, f).map((a) => ({ clave: a.nombre, valor: jornadas().filter((j) => j.agenteId === a.id).reduce((n, j) => n + j.desconexiones, 0) }));
      return [{ clave: "", valor: jornadas().reduce((n, j) => n + j.desconexiones, 0) }];
    case "exito": return x.corte === "dia" ? exitoPorDia(f) : [{ clave: "", valor: porcentaje(res().exitosas, res().clasificadas) }];
    case "clasificadas": return [{ clave: "", valor: res().clasificadas }];
    case "sinClasificar": return [{ clave: "", valor: res().sinClasificar }];
    case "clasificaciones": return rankingDeClasificaciones(f).map((c) => ({ clave: c.nombre, valor: c.cantidad }));
  }
  const escalaDias = ind.unidad === "cantidad" && !ind.vivo ? f.dias : 1;
  const campaniasVisibles = MIS_CAMPANIAS.filter((c) => !f.campania || c.id === f.campania);
  switch (x.corte) {
    case "dia": {
      const fin = new Date();
      return Array.from({ length: f.dias }, (_, i) => {
        const d = new Date(fin);
        d.setDate(fin.getDate() - (f.dias - 1 - i));
        const clave = d.toISOString().slice(0, 10);
        return { clave, valor: valor(clave) };
      });
    }
    case "campania":
      return campaniasVisibles.map((c) => ({ clave: c.nombre, valor: valor(c.id, escalaDias / (ind.unidad === "cantidad" && !ind.vivo ? 4 : 1)) }));
    case "grupo":
      return gruposTrabajo.slice(0, 2).filter((g) => !f.grupo || g.id === f.grupo).map((g) => ({ clave: g.nombre, valor: valor(g.id, escalaDias / 2) }));
    case "agente":
      return agentesEnVivo(0, f).map((a) => ({ clave: a.nombre, valor: valor(a.id, escalaDias / (ind.unidad === "cantidad" ? 9 : 1)) }));
    default:
      return [{ clave: "", valor: valor("total", escalaDias) }];
  }
}

export function reloj(segundos: number) {
  const s = Math.max(0, Math.floor(segundos));
  const h = Math.floor(s / 3600);
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${dos(h)}:${dos(Math.floor((s % 3600) / 60))}:${dos(s % 60)}`;
}
/** Sin la hora cuando no llega a una: 01:13. */
export const corto = (segundos: number) => reloj(segundos).replace(/^00:/, "");
export function formatear(valor: number, unidad: Unidad) {
  if (unidad === "porcentaje") return `${valor} %`;
  if (unidad === "tiempo") return reloj(valor);
  return valor.toLocaleString("es-AR");
}

export function bajarArchivo(nombre: string, contenido: string, tipo = "text/csv") {
  const url = URL.createObjectURL(new Blob(["﻿" + contenido], { type: `${tipo};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}
// Comillas y, si empieza como fórmula, un apóstrofo: una planilla no la ejecuta al abrirla.
export const celda = (v: string | number) => {
  const s = String(v);
  return `"${(typeof v === "string" && /^[=+\-@\t]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};
