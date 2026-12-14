"use client";

// Áreas y supervisión (ATLAS-1620). El comportamiento está en
// documentacion/producto/funcionalidades/administracion-de-supervision/.
//
// Cada asignación contesta dos preguntas: a quiénes supervisa (todas las
// personas, o solo ciertas áreas o grupos) y en qué campañas (todas, o solo
// ciertos proyectos o campañas). Se carga solo en la pantalla Supervisión; en
// las demás se consulta.
//
// MOCK: se guarda en el navegador (localStorage) para que lo asignado en una
// pantalla se vea en las demás.
// REAL: las áreas y las asignaciones son datos del tenant; el servidor controla
// el permiso de quien asigna.

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createMockStore } from "@/lib/mock-store";
import { agentes, campanias, getCampania, gruposTrabajo } from "@/lib/mock-data";

export type Area = { id: string; nombre: string; descripcion?: string };

/** null = todas las personas. */
export type Personas = { areaIds: string[]; grupoIds: string[] } | null;
/** null = todas las campañas. */
export type Campanias = { proyectoIds: string[]; campaniaIds: string[] } | null;

export type Regla = {
  id: string;
  usuarioId: string;
  personas: Personas;
  campanias: Campanias;
};

export type Destino = "area" | "grupo" | "proyecto" | "campania";

export type Supervision = {
  areas: Area[];
  /** Un grupo está en un área como máximo. */
  areaDeGrupo: Record<string, string>;
  reglas: Regla[];
};

const semilla: Supervision = {
  areas: [
    { id: "area-cordoba", nombre: "Córdoba", descripcion: "Sede Córdoba" },
    { id: "area-rosario", nombre: "Rosario", descripcion: "Sede Rosario" },
  ],
  areaDeGrupo: {
    "wg-cobranzas": "area-cordoba",
    "wg-supervisores": "area-cordoba",
    "wg-atencion": "area-rosario",
  },
  reglas: [
    { id: "r1", usuarioId: "ag-21", personas: null, campanias: null },
    { id: "r2", usuarioId: "ag-22", personas: { areaIds: ["area-cordoba"], grupoIds: [] }, campanias: null },
    { id: "r3", usuarioId: "ag-23", personas: { areaIds: [], grupoIds: ["wg-cobranzas"] }, campanias: null },
    { id: "r4", usuarioId: "ag-23", personas: null, campanias: { proyectoIds: ["proj-1"], campaniaIds: [] } },
    { id: "r5", usuarioId: "ag-22", personas: { areaIds: ["area-rosario"], grupoIds: [] }, campanias: { proyectoIds: [], campaniaIds: ["camp-1"] } },
    { id: "r6", usuarioId: "ag-2", personas: null, campanias: { proyectoIds: [], campaniaIds: ["camp-1"] } },
  ],
};

const store = createMockStore<Supervision>("atlas-supervision-reglas", semilla);

export function useSupervision() {
  return useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
}

export function useReglas() {
  return useSupervision().reglas;
}

function guardarReglas(reglas: Regla[]) {
  store.write({ ...store.read(), reglas });
}

export const esGeneral = (r: Regla) => !r.personas && !r.campanias;

const ordenados = (ids?: string[]) => [...(ids ?? [])].sort();
const clave = (r: Regla) =>
  JSON.stringify([
    r.usuarioId,
    r.personas && [ordenados(r.personas.areaIds), ordenados(r.personas.grupoIds)],
    r.campanias && [ordenados(r.campanias.proyectoIds), ordenados(r.campanias.campaniaIds)],
  ]);
/** La misma asignación cargada dos veces cuenta una sola. */
const sinRepetidas = (reglas: Regla[]) => [...new Map(reglas.map((r) => [clave(r), r])).values()];

/**
 * Agrega asignaciones sin tocar las que ya existen. La supervisión general
 * reemplaza a las demás, y a quien ya la tiene no se le suma nada.
 */
export function agregarReglas(nuevas: Regla[]) {
  let actuales = store.read().reglas;
  for (const n of nuevas) {
    if (esGeneral(n)) actuales = actuales.filter((r) => r.usuarioId !== n.usuarioId);
    else if (actuales.some((r) => r.usuarioId === n.usuarioId && esGeneral(r))) continue;
    actuales = [...actuales, n];
  }
  guardarReglas(sinRepetidas(actuales));
}

/** Deja a un supervisor con exactamente estas asignaciones. */
export function reemplazarReglasDe(usuarioId: string, nuevas: Regla[]) {
  guardarReglas([...store.read().reglas.filter((r) => r.usuarioId !== usuarioId), ...sinRepetidas(nuevas)]);
}

/** Quita toda la supervisión de una persona. */
export function quitarSupervision(usuarioId: string) {
  guardarReglas(store.read().reglas.filter((r) => r.usuarioId !== usuarioId));
}

export function guardarArea(area: Area) {
  const s = store.read();
  const existe = s.areas.some((a) => a.id === area.id);
  store.write({ ...s, areas: existe ? s.areas.map((a) => (a.id === area.id ? area : a)) : [...s.areas, area] });
}

/** El área sale de las asignaciones; la que se queda sin personas se va (no pasa a ver a todos). */
export function eliminarArea(id: string) {
  const s = store.read();
  store.write({
    ...s,
    areas: s.areas.filter((a) => a.id !== id),
    reglas: sinRepetidas(
      s.reglas.flatMap((r) => {
        if (!r.personas?.areaIds.includes(id)) return [r];
        const areaIds = r.personas.areaIds.filter((x) => x !== id);
        return areaIds.length + r.personas.grupoIds.length > 0 ? [{ ...r, personas: { ...r.personas, areaIds } }] : [];
      })
    ),
  });
}

export function guardarAreaDeGrupo(grupoId: string, areaId: string) {
  const s = store.read();
  const areaDeGrupo = { ...s.areaDeGrupo };
  if (areaId) areaDeGrupo[grupoId] = areaId;
  else delete areaDeGrupo[grupoId];
  store.write({ ...s, areaDeGrupo });
}

export function gruposDeArea(s: Supervision, areaId: string) {
  return gruposTrabajo.filter((g) => s.areaDeGrupo[g.id] === areaId);
}

export function usuario(id: string) {
  return agentes.find((a) => a.id === id);
}

export function nombresDeGrupos(usuarioId: string) {
  return gruposTrabajo
    .filter((g) => g.usuarioIds.includes(usuarioId))
    .map((g) => g.nombre)
    .join(", ");
}

/**
 * Corre `guardar` cuando se aprieta el botón de confirmar de la pantalla, que
 * vive en el encabezado, lejos de la solapa que edita.
 * MOCK: escucha el clic del botón. REAL: es parte del guardado de la pantalla.
 */
export function useAlConfirmar(guardar: () => void) {
  const ref = useRef(guardar);
  useEffect(() => {
    ref.current = guardar;
  });
  useEffect(() => {
    const alClic = (e: MouseEvent) => {
      const boton = (e.target as Element | null)?.closest?.("[data-guarda-cambios]");
      if (boton && !boton.matches(":disabled,[aria-disabled='true']")) ref.current();
    };
    document.addEventListener("click", alClic, true);
    return () => document.removeEventListener("click", alClic, true);
  }, []);
}

/** Grupos que abarca una selección de personas. */
export function gruposDe(p: NonNullable<Personas>, areaDeGrupo: Record<string, string>) {
  return gruposTrabajo.filter((g) => p.grupoIds.includes(g.id) || p.areaIds.includes(areaDeGrupo[g.id] ?? ""));
}

/** Campañas que abarca una selección. */
export function campaniasDe(c: NonNullable<Campanias>) {
  return campanias.filter((x) => c.campaniaIds.includes(x.id) || c.proyectoIds.includes(x.proyectoId));
}

/** ¿Alguien de las personas elegidas atiende alguna de las campañas elegidas? */
export function hayCruce(p: Personas, c: Campanias, areaDeGrupo: Record<string, string>) {
  if (!p || !c) return true;
  const personas = new Set(gruposDe(p, areaDeGrupo).flatMap((g) => g.usuarioIds));
  return campaniasDe(c).some((x) => x.usuariosAsignados.some((u) => personas.has(u)));
}

/** ¿La asignación alcanza hoy a esa campaña (con alguien que la atienda)? */
function alcanzaCampania(r: Regla, campaniaId: string, areaDeGrupo: Record<string, string>) {
  const camp = getCampania(campaniaId);
  if (!camp) return false;
  if (r.campanias && !r.campanias.campaniaIds.includes(campaniaId) && !r.campanias.proyectoIds.includes(camp.proyectoId)) {
    return false;
  }
  if (!r.personas) return true;
  const personas = new Set(gruposDe(r.personas, areaDeGrupo).flatMap((g) => g.usuarioIds));
  return camp.usuariosAsignados.some((u) => personas.has(u));
}

/** ¿La asignación alcanza a la gente de ese grupo? */
function alcanzaGrupo(r: Regla, grupoId: string, areaDeGrupo: Record<string, string>) {
  if (!r.personas) return true;
  return r.personas.grupoIds.includes(grupoId) || r.personas.areaIds.includes(areaDeGrupo[grupoId] ?? "");
}

/** ¿La asignación alcanza hoy a ese área, grupo, proyecto o campaña? */
export function alcanza(r: Regla, tipo: Destino, id: string, areaDeGrupo: Record<string, string>): boolean {
  if (esGeneral(r)) return true;
  if (tipo === "campania") return alcanzaCampania(r, id, areaDeGrupo);
  if (tipo === "proyecto") {
    return (
      Boolean(r.campanias?.proyectoIds.includes(id)) ||
      campanias.some((c) => c.proyectoId === id && alcanzaCampania(r, c.id, areaDeGrupo))
    );
  }
  if (tipo === "area") {
    if (r.personas?.areaIds.includes(id)) return true;
    return gruposTrabajo.some((g) => areaDeGrupo[g.id] === id && alcanza(r, "grupo", g.id, areaDeGrupo));
  }
  if (r.personas && !alcanzaGrupo(r, id, areaDeGrupo)) return false;
  if (!r.campanias) return true;
  const miembros = gruposTrabajo.find((g) => g.id === id)?.usuarioIds ?? [];
  return campaniasDe(r.campanias).some((c) => c.usuariosAsignados.some((u) => miembros.includes(u)));
}
