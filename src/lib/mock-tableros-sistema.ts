// Datos de los tableros de sistema (ATLAS-1585): lo que responde cada uno, armado como las tablas
// que leería la herramienta de tableros.
// MOCK: inventado y estable entre visitas.
// REAL: sesiones de `usersession` (login, logout y caída), estados y motivo del auxiliar de la
// presencia del agente, y clasificaciones con su tipo (`classifications.type`).

import { agentesEnVivo, azar, MIS_CAMPANIAS, type Filtros } from "@/lib/mock-reporteria";

// --- Supervisión en vivo ---------------------------------------------------

/**
 * Desde cuándo algo pide atención. MOCK: bajos, para que se vea con los datos de ejemplo.
 * REAL: el auxiliar, a definir; la interacción, la alerta de duración de su campaña.
 */
export const UMBRAL_AUXILIAR = 90;
export const UMBRAL_INTERACCION = 240;
export const enAuxiliar = (estado: string) => estado === "administrativo" || estado === "pausa";

// --- Sesiones de agentes ----------------------------------------------------

export type Tramo = { desde: number; hasta: number | null; fin: "propio" | "supervisor" | "desconexion" | null };
/** Las sesiones de un agente en un día, en minutos desde las 0 h. La última de hoy puede seguir abierta. */
function tramosDe(id: string, dia: number): Tramo[] {
  const r = azar(`${id}-${dia}`);
  if (dia > 0 && r < 0.12) return [];
  const inicio = 8 * 60 + Math.floor(r * 150);
  const largo = 6 * 60 + Math.floor(azar(`${id}-${dia}-l`) * 180);
  const ahora = new Date();
  const ahoraMin = ahora.getHours() * 60 + ahora.getMinutes();
  const cierre = dia === 0 && inicio + largo > ahoraMin ? null : inicio + largo;
  // A algunos se les corta la conexión y vuelven a entrar.
  if (r > 0.62) {
    const corte = inicio + 60 + Math.floor(azar(`${id}-${dia}-c`) * 180);
    const vuelve = corte + 6 + Math.floor(azar(`${id}-${dia}-v`) * 20);
    if (cierre === null && corte > ahoraMin) return [{ desde: inicio, hasta: null, fin: null }];
    return [{ desde: inicio, hasta: corte, fin: "desconexion" }, { desde: Math.min(vuelve, ahoraMin - 1), hasta: cierre, fin: cierre === null ? null : r > 0.9 ? "supervisor" : "propio" }];
  }
  return [{ desde: inicio, hasta: cierre, fin: cierre === null ? null : r > 0.5 && r < 0.56 ? "supervisor" : "propio" }];
}
const ahoraEnMinutos = () => new Date().getHours() * 60 + new Date().getMinutes();
const minutos = (t: Tramo) => (t.hasta ?? ahoraEnMinutos()) - t.desde;
const fechaDe = (dia: number) => {
  const d = new Date();
  d.setDate(d.getDate() - dia);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
};
const hora = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Una fila por agente y por día. */
export type Jornada = { agente: string; agenteId: string; fecha: string; primero: string; ultimo: string | null; segundos: number; sesiones: number; desconexiones: number };
export function jornadasDe(f: Filtros): Jornada[] {
  const filas: Jornada[] = [];
  for (let dia = 0; dia < Math.min(f.dias, 14); dia++) {
    for (const a of agentesEnVivo(0, f)) {
      const tramos = tramosDe(a.id, dia);
      if (tramos.length === 0) continue;
      const ultimo = tramos.at(-1)!;
      filas.push({
        agente: a.nombre, agenteId: a.id, fecha: fechaDe(dia), primero: hora(tramos[0].desde), ultimo: ultimo.hasta === null ? null : hora(ultimo.hasta),
        segundos: tramos.reduce((n, t) => n + minutos(t) * 60, 0), sesiones: tramos.length, desconexiones: tramos.filter((t) => t.fin === "desconexion").length,
      });
    }
  }
  return filas;
}
/** La línea de tiempo de hoy: una fila por agente. */
export const lineaDeTiempo = (f: Filtros) => agentesEnVivo(0, f).map((a) => ({ agente: a.nombre, tramos: tramosDe(a.id, 0) }));
export const conectadosAhora = (f: Filtros) => lineaDeTiempo(f).filter((x) => x.tramos.at(-1)?.hasta === null).length;

// --- Resultados de gestión -----------------------------------------------------

export const TIPOS = ["exitoso", "noExitoso", "noEfectivo", "neutro"] as const;
export type TipoClasificacion = (typeof TIPOS)[number];
/** Las del ejemplo, con el tipo que les da su catálogo. */
export const CLASIFICACIONES = [
  { nombre: "Pagó", tipo: "exitoso" },
  { nombre: "Promesa de pago", tipo: "exitoso" },
  { nombre: "No acepta", tipo: "noExitoso" },
  { nombre: "Pide refinanciación", tipo: "neutro" },
  { nombre: "No contesta", tipo: "noEfectivo" },
  { nombre: "Número equivocado", tipo: "noEfectivo" },
] as const satisfies readonly { nombre: string; tipo: TipoClasificacion }[];

/** Cuántas de cada clasificación, y cuántas sin clasificar, por campaña o por agente. */
export function conteosDe(corte: "campania" | "agente", f: Filtros) {
  const claves = corte === "campania" ? MIS_CAMPANIAS.filter((c) => !f.campania || c.id === f.campania).map((c) => c.nombre) : agentesEnVivo(0, f).map((a) => a.nombre);
  return claves.map((clave) => {
    const valores = CLASIFICACIONES.map((c, k) => Math.round(azar(`${clave}${c.nombre}${f.detalle.canal}`) * (k < 2 ? 5 : 3) * f.dias));
    return { clave, valores, sinClasificar: Math.round(azar(`${clave}-sin`) * 0.6 * f.dias) };
  });
}
const suma = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const exitosas = (valores: number[]) => suma(valores.filter((_v, k) => CLASIFICACIONES[k].tipo === "exitoso"));
export const porcentaje = (parte: number, total: number) => (total ? Math.round((parte / total) * 100) : 0);

export function totalesDeResultados(f: Filtros) {
  const filas = conteosDe("campania", f);
  const clasificadas = suma(filas.map((x) => suma(x.valores)));
  return { clasificadas, exitosas: suma(filas.map((x) => exitosas(x.valores))), sinClasificar: suma(filas.map((x) => x.sinClasificar)) };
}
/** Por campaña, cuántas de cada tipo. */
export const tiposPorCampania = (f: Filtros) =>
  conteosDe("campania", f).map((x) => ({ clave: x.clave, tipos: TIPOS.map((tipo) => suma(x.valores.filter((_v, k) => CLASIFICACIONES[k].tipo === tipo))) }));
/** Por agente, del mejor al peor. */
export const exitoPorAgente = (f: Filtros) =>
  conteosDe("agente", f)
    .map((x) => ({ agente: x.clave, clasificadas: suma(x.valores), exitosas: exitosas(x.valores), exito: porcentaje(exitosas(x.valores), suma(x.valores)), sinClasificar: x.sinClasificar }))
    .sort((a, b) => b.exito - a.exito);
/** Cada clasificación, de la más usada a la menos usada. */
export function rankingDeClasificaciones(f: Filtros) {
  const filas = conteosDe("campania", f);
  const total = suma(filas.map((x) => suma(x.valores)));
  return CLASIFICACIONES.map((c, k) => ({ ...c, cantidad: suma(filas.map((x) => x.valores[k])) }))
    .map((c) => ({ ...c, porcentaje: porcentaje(c.cantidad, total) }))
    .sort((a, b) => b.cantidad - a.cantidad);
}
/** El porcentaje de éxito de cada día del período. */
export function exitoPorDia(f: Filtros) {
  const base = porcentaje(totalesDeResultados(f).exitosas, totalesDeResultados(f).clasificadas);
  return Array.from({ length: f.dias }, (_x, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (f.dias - 1 - i));
    const clave = d.toISOString().slice(0, 10);
    return { clave, valor: Math.max(0, Math.min(100, Math.round(base + (azar(clave + f.campania) - 0.5) * 14))) };
  });
}

/** Si un agente pide atención: un auxiliar largo. Las interacciones largas se marcan en su propia tabla. */
export function atencionDe(a: { estado: string; segundos: number }): "auxiliar" | null {
  if (enAuxiliar(a.estado) && a.segundos >= UMBRAL_AUXILIAR) return "auxiliar";
  return null;
}
