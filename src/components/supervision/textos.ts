// Cómo se escribe una asignación: la usan el listado, el formulario y las consultas.

import { campanias, gruposTrabajo, proyectos } from "@/lib/mock-data";
import type { Supervision } from "@/lib/mock-supervision";
import { esGeneral, type Regla } from "@/lib/mock-supervision";

type T = (k: string, v?: Record<string, string | number>) => string;

export function textoPersonas(t: T, s: Supervision, r: Pick<Regla, "personas">) {
  if (!r.personas) return t("supervision.todos");
  return (
    [
      ...r.personas.areaIds.map((id) => t("supervision.area.una", { nombre: s.areas.find((a) => a.id === id)?.nombre ?? id })),
      ...r.personas.grupoIds.map((id) => t("supervision.grupo", { nombre: gruposTrabajo.find((g) => g.id === id)?.nombre ?? id })),
    ].join(", ") || "…"
  );
}

export function textoCampanias(t: T, r: Pick<Regla, "campanias">) {
  if (!r.campanias) return t("supervision.todas");
  return (
    [
      ...r.campanias.proyectoIds.map((id) => t("supervision.proyecto", { nombre: proyectos.find((p) => p.id === id)?.nombre ?? id })),
      ...r.campanias.campaniaIds.map((id) => t("supervision.campania", { nombre: campanias.find((c) => c.id === id)?.nombre ?? id })),
    ].join(", ") || "…"
  );
}

/** Qué supervisa una asignación, en una línea. */
export function textoAsignacion(t: T, s: Supervision, r: Regla) {
  if (esGeneral(r)) return t("supervision.general");
  return `${textoPersonas(t, s, r)} · ${textoCampanias(t, r)}`;
}
