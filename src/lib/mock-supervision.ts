"use client";

// Áreas y supervisores (ATLAS-1620). El comportamiento está en
// documentacion/producto/funcionalidades/administracion-de-supervision/.
//
// MOCK: se guarda en el navegador (localStorage) para que lo asignado en una
// pantalla se vea en las demás.
// REAL: las áreas y las asignaciones son datos del tenant; cada pantalla las
// pide y las guarda en el servidor, que además controla el permiso de quien
// asigna. Guardar una solapa nunca quita a un supervisor que quien edita no
// puede ver.

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createMockStore } from "@/lib/mock-store";
import { agentes, campanias, gruposTrabajo } from "@/lib/mock-data";

export type Area = { id: string; nombre: string; descripcion?: string };

export type TipoDestino = "general" | "area" | "grupo" | "proyecto" | "campania";

/** "Solo estas áreas o grupos". Sin límite = ve a todos los que atienden. */
export type Limite = { areaIds: string[]; grupoIds: string[] };

export type Asignacion = {
  usuarioId: string;
  tipo: TipoDestino;
  /** Vacío en los supervisores generales. */
  destinoId: string;
  /** Solo en proyecto y campaña. */
  limite?: Limite;
};

export type Supervision = {
  areas: Area[];
  /** Un grupo está en un área como máximo. */
  areaDeGrupo: Record<string, string>;
  asignaciones: Asignacion[];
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
  asignaciones: [
    { usuarioId: "ag-21", tipo: "general", destinoId: "" },
    { usuarioId: "ag-22", tipo: "area", destinoId: "area-cordoba" },
    { usuarioId: "ag-23", tipo: "grupo", destinoId: "wg-cobranzas" },
    { usuarioId: "ag-23", tipo: "proyecto", destinoId: "proj-1" },
    { usuarioId: "ag-22", tipo: "campania", destinoId: "camp-1", limite: { areaIds: ["area-rosario"], grupoIds: [] } },
    { usuarioId: "ag-2", tipo: "campania", destinoId: "camp-1" },
  ],
};

const store = createMockStore<Supervision>("atlas-supervision", semilla);

export function useSupervision() {
  return useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
}

/** Reemplaza las asignaciones de un destino. */
export function guardarAsignaciones(tipo: TipoDestino, destinoId: string, lista: Asignacion[]) {
  const s = store.read();
  store.write({
    ...s,
    asignaciones: [...s.asignaciones.filter((a) => !(a.tipo === tipo && a.destinoId === destinoId)), ...lista],
  });
}

export function guardarArea(area: Area) {
  const s = store.read();
  const existe = s.areas.some((a) => a.id === area.id);
  store.write({ ...s, areas: existe ? s.areas.map((a) => (a.id === area.id ? area : a)) : [...s.areas, area] });
}

// Al eliminar un área se van sus asignaciones. Un límite que la nombraba la
// pierde y NO se amplía a "Todos": si quedó vacío, esa asignación no ve a nadie.
export function eliminarArea(id: string) {
  const s = store.read();
  store.write({
    ...s,
    areas: s.areas.filter((a) => a.id !== id),
    asignaciones: s.asignaciones
      .filter((a) => !(a.tipo === "area" && a.destinoId === id))
      .map((a) => (a.limite ? { ...a, limite: { ...a.limite, areaIds: a.limite.areaIds.filter((x) => x !== id) } } : a)),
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

export function limiteVacio(s: Supervision, limite: Limite) {
  return (
    limite.areaIds.filter((id) => s.areas.some((a) => a.id === id)).length === 0 &&
    limite.grupoIds.filter((id) => gruposTrabajo.some((g) => g.id === id)).length === 0
  );
}

/** Si alguien de lo elegido atiende hoy alguna de esas campañas. */
export function alguienAtiende(s: Supervision, limite: Limite, campaniaIds: string[]) {
  const grupos = gruposTrabajo.filter(
    (g) => limite.grupoIds.includes(g.id) || limite.areaIds.includes(s.areaDeGrupo[g.id] ?? "")
  );
  const personas = new Set(grupos.flatMap((g) => g.usuarioIds));
  return campanias.some((c) => campaniaIds.includes(c.id) && c.usuariosAsignados.some((u) => personas.has(u)));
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
