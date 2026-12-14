"use client";

import { useCallback, useMemo } from "react";
import { useAutocompletadoVariables } from "@/components/plantillas/autocompletado-variables";
import { marcadorFaltante, usuarioActualId, variablesVisiblesPara, type DatosVariables } from "@/lib/plantillas";

// «{{» (o «cliente.») en un campo del redactor de Hermes: ofrece las variables
// que el grupo del asesor ve y, al elegir una, escribe el dato ya resuelto. Si
// el dato falta, escribe su marcador ([NOMBRE]), que bloquea Enviar hasta que
// el asesor lo complete a mano, igual que una plantilla con faltantes.
// MOCK: variables del catálogo local filtradas por el grupo del usuario de ejemplo.
// REAL: hermes-worker entrega las variables y los datos ya filtrados por el permiso Ver del grupo.
export function useVariablesHermes(datos: DatosVariables, setValor: (valor: string) => void) {
  const variables = useMemo(() => variablesVisiblesPara(usuarioActualId), []);
  const formato = useCallback((clave: string) => datos[clave] || marcadorFaltante(clave), [datos]);
  return useAutocompletadoVariables({ setValor, variables, formato });
}
