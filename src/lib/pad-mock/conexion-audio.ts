"use client";

import { useEffect, useSyncExternalStore } from "react";
import { leerAudio, PREDETERMINADO, type Dispositivo } from "@/lib/pad-mock/audio";

// Qué pasa cuando se desconecta un auricular, un micrófono o un parlante
// (ATLAS-1713). Mientras quede otro, la atención sigue con el de la computadora.
// Sin ninguno: lo que está en curso sigue y no entra nada nuevo; sin nada en
// curso, Hermes se bloquea igual que sin permiso de micrófono.
//
// MOCK: escucha las desconexiones reales, y además se pueden simular desde Audio.
// No bloquea si la computadora nunca tuvo micrófono, para poder recorrer el mock.
// REAL: al entrar sin micrófono ya se bloquea hoy; esto suma lo que pasa durante
// el turno. Al faltar uno: la interacción en curso no se corta ni se cierra la
// sesión, y el agente deja de recibir interacciones nuevas.

/** Solo para probar el mock. */
export type Simulado = "sinAuricular" | "sinMicrofono" | "sinParlante" | null;

export type AvisoDeAudio =
  /** Se desconectó el que usaba y sigue con el de la computadora. */
  | { id: number; tipo: "paso"; nombre: string; microfono: boolean; salida: boolean }
  /** Reconectó el elegido: se vuelve a usar solo. */
  | { id: number; tipo: "volvio"; nombre: string }
  /** No quedaba ninguno y ahora hay. */
  | { id: number; tipo: "listo" };

type SinId<T> = T extends unknown ? Omit<T, "id"> : never;

type Conexion = {
  faltaMicrofono: boolean;
  faltaParlante: boolean;
  simulado: Simulado;
  aviso: AvisoDeAudio | null;
};

const INICIAL: Conexion = { faltaMicrofono: false, faltaParlante: false, simulado: null, aviso: null };
const AURICULAR_DE_EJEMPLO = "Auriculares Jabra Evolve2";

// En memoria: al recargar se vuelve a mirar qué hay conectado.
let estado = INICIAL;
let proximoAviso = 1;
const oyentes = new Set<() => void>();
function cambiar(cambio: Partial<Conexion>) {
  estado = { ...estado, ...cambio };
  oyentes.forEach((avisar) => avisar());
}
const avisar = (aviso: SinId<AvisoDeAudio>) => cambiar({ aviso: { ...aviso, id: proximoAviso++ } as AvisoDeAudio });

function actualizarFaltantes(faltaMicrofono: boolean, faltaParlante: boolean) {
  const faltaba = estado.faltaMicrofono || estado.faltaParlante;
  const falta = faltaMicrofono || faltaParlante;
  if (faltaMicrofono === estado.faltaMicrofono && faltaParlante === estado.faltaParlante) return;
  // Sin ninguno, lo dice la pantalla: el aviso chico sobra.
  cambiar({ faltaMicrofono, faltaParlante, ...(falta && { aviso: null }) });
  if (faltaba && !falta) avisar({ tipo: "listo" });
}

/** Solo para probar el mock: deja la computadora como si faltara algo. */
function simular(simulado: Simulado) {
  const antes = estado.simulado;
  if (simulado === antes) return;
  cambiar({ simulado });
  actualizarFaltantes(simulado === "sinMicrofono", simulado === "sinParlante");
  if (simulado === "sinAuricular") avisar({ tipo: "paso", nombre: AURICULAR_DE_EJEMPLO, microfono: true, salida: true });
  if (antes === "sinAuricular" && simulado === null) avisar({ tipo: "volvio", nombre: AURICULAR_DE_EJEMPLO });
}

// --- Desconexiones reales ---------------------------------------------------

type Tipo = "audioinput" | "audiooutput";
const esAlias = (id: string) => id === "default" || id === "communications";

let previa: MediaDeviceInfo[] | null = null;
/** El elegido que se desconectó, para avisar cuando vuelve. */
const perdidos: Partial<Record<Tipo, string>> = {};

/** El que se está usando: el elegido si está conectado; si no, el de la computadora. */
function enUso(lista: MediaDeviceInfo[], tipo: Tipo, elegido: Dispositivo) {
  const deEsteTipo = lista.filter((d) => d.kind === tipo);
  const propio = deEsteTipo.find((d) => elegido.id !== PREDETERMINADO && d.deviceId === elegido.id);
  if (propio) return propio;
  const sistema = deEsteTipo.find((d) => d.deviceId === "default");
  return deEsteTipo.find((d) => !esAlias(d.deviceId) && !!sistema?.groupId && d.groupId === sistema.groupId);
}

async function revisar() {
  const lista = await navigator.mediaDevices?.enumerateDevices().catch(() => null);
  if (!lista) return;
  const antes = previa;
  previa = lista;
  if (!antes || estado.simulado) return;

  const hay = (l: MediaDeviceInfo[], tipo: Tipo) => l.some((d) => d.kind === tipo);
  // Algunos navegadores no informan los parlantes: solo falta si antes había.
  const falta = (tipo: Tipo, faltaba: boolean) => !hay(lista, tipo) && (faltaba || hay(antes, tipo));
  const sinMicrofono = falta("audioinput", estado.faltaMicrofono);
  const sinParlante = falta("audiooutput", estado.faltaParlante);
  actualizarFaltantes(sinMicrofono, sinParlante);
  if (sinMicrofono || sinParlante) return;

  const preferencias = leerAudio();
  const elegidos = { audioinput: preferencias.microfono.dispositivo, audiooutput: preferencias.llamadas.salida };
  const sigue = (id: string) => lista.some((d) => d.deviceId === id);
  let nombre = "";
  const paso = { microfono: false, salida: false };
  (["audioinput", "audiooutput"] as const).forEach((tipo) => {
    const usado = enUso(antes, tipo, elegidos[tipo]);
    if (usado?.label && !sigue(usado.deviceId)) {
      nombre ||= usado.label;
      paso[tipo === "audioinput" ? "microfono" : "salida"] = true;
      if (usado.deviceId === elegidos[tipo].id) perdidos[tipo] = usado.deviceId;
    }
    const perdido = perdidos[tipo];
    if (perdido && sigue(perdido)) {
      delete perdidos[tipo];
      if (elegidos[tipo].id === perdido) avisar({ tipo: "volvio", nombre: elegidos[tipo].nombre });
    }
  });
  if (!nombre) return;
  // El micrófono y el parlante de un mismo auricular pueden llegar por separado.
  const abierto = estado.aviso?.tipo === "paso" ? estado.aviso : null;
  avisar({
    tipo: "paso",
    nombre: abierto?.nombre ?? nombre,
    microfono: paso.microfono || !!abierto?.microfono,
    salida: paso.salida || !!abierto?.salida,
  });
}

/** Mira las conexiones mientras el pad está abierto. Va una sola vez, en el shell. */
export function useVigilarAudio() {
  useEffect(() => {
    void revisar();
    const medios = navigator.mediaDevices;
    medios?.addEventListener("devicechange", revisar);
    return () => medios?.removeEventListener("devicechange", revisar);
  }, []);
}

export function useConexionAudio() {
  const conexion = useSyncExternalStore(
    (oyente) => {
      oyentes.add(oyente);
      return () => oyentes.delete(oyente);
    },
    () => estado,
    () => INICIAL
  );
  return { ...conexion, simular, revisar, cerrarAviso: () => cambiar({ aviso: null }) };
}
