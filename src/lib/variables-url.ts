// MOCK: catálogo y validación de las variables de una URL de Hermes en el navegador; las de cliente
// salen del catálogo de plantillas filtrado por el grupo de trabajo del usuario de ejemplo.
// REAL: olimpo-api entrega el catálogo (las de cliente filtradas por el permiso Ver del grupo) y
// repite la misma regla al guardar, rechazando la fila con el error en el campo URL.

import {
  usuarioActualId,
  variablesPlantilla,
  variablesVisiblesPara,
  type VariablePlantilla,
} from "@/lib/plantillas";

// Variable del catálogo de plantillas, para no repetir las que ya existen ahí.
const dePlantillas = (clave: string) => variablesPlantilla.find((v) => v.clave === clave)!;

// Variables del asesor: las únicas de un acceso rápido (no hay interacción).
const VARIABLES_ASESOR: VariablePlantilla[] = [
  { clave: "asesor.id", origen: "asesor", ejemplo: "usr-1024" },
  dePlantillas("asesor.nombre"),
];

/** Variables de un acceso rápido (grupo → Config. Hermes). */
export const VARIABLES_URL_ACCESO_RAPIDO: VariablePlantilla[] = VARIABLES_ASESOR;

/**
 * Variables de una URL por interacción (campaña → URLs externas): asesor,
 * interacción, campaña y los campos del cliente que ofrecen las plantillas,
 * con el mismo filtro por el permiso Ver del grupo de trabajo.
 */
export const VARIABLES_URL_INTERACCION: VariablePlantilla[] = [
  ...VARIABLES_ASESOR,
  { clave: "interaccion.id", origen: "interaccion", ejemplo: "int-58213" },
  { clave: "interaccion.numero", origen: "interaccion", ejemplo: "541145678900" },
  { clave: "campania.id", origen: "campania", ejemplo: "camp-1" },
  dePlantillas("campania.nombre"),
  ...variablesVisiblesPara(usuarioActualId).filter((v) => v.origen.startsWith("cliente")),
];

export type ErrorUrlVariables = { tipo: "reservada" } | { tipo: "variable"; variable: string };

/**
 * Primer error de la URL o null si es válida.
 * - "reservada": contiene agent_token en cualquier parte (parámetro, fragment o {{agent_token}});
 *   el token se agrega solo con el tilde "Enviar token del asesor".
 * - "variable": la primera {{x}} que no está en `catalogo`.
 */
export function errorUrlVariables(url: string, catalogo: VariablePlantilla[]): ErrorUrlVariables | null {
  if (/agent_token/i.test(url)) return { tipo: "reservada" };
  for (const [, variable] of url.matchAll(/\{\{\s*([^{}]*?)\s*\}\}/g)) {
    if (!catalogo.some((v) => v.clave === variable)) return { tipo: "variable", variable };
  }
  return null;
}

/** ¿Es una variable que solo tiene sentido con una interacción (interacción, campaña o cliente)? */
export function esVariableDeInteraccion(variable: string): boolean {
  return /^(interaccion|campania|cliente)\./.test(variable);
}
