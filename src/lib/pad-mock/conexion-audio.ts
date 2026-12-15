"use client";

import { useEffect, useSyncExternalStore } from "react";
import { leerAudio, PREDETERMINADO, type Canal, type Dispositivo } from "@/lib/pad-mock/audio";

// Qué pasa cuando se desconecta un auricular, un micrófono o un parlante
// (ATLAS-1713). Mientras quede otro, la atención sigue con el de la computadora.
// Sin ninguno: lo que está en curso sigue y no entra nada nuevo; sin nada en
// curso, el asesor pasa a Ausente forzado y vuelve solo a su estado anterior al
// conectar lo que falta. Perder el permiso del micrófono sigue la misma regla.
//
// MOCK: escucha las desconexiones reales, y además se pueden simular desde Audio.
// No fuerza Ausente si la computadora nunca tuvo micrófono, para poder recorrer el mock.
// REAL: el PAD avisa qué falta al servidor de Hermes, que hace la transición de
// sistema a Ausente y no deja salir de ahí mientras falte. La sesión no se cierra
// y la interacción en curso no se corta.

/** Solo para probar el mock. */
export type Simulado = "sinAuricular" | "sinMicrofono" | "sinParlante" | "sinNada" | null;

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
  /**
   * Canales que suenan por un reemplazo: se desconectó el que usaban, elegido a
   * mano o el de la computadora. Vale mientras no se elija otro (`elegido`).
   */
  reemplazos: Partial<Record<Canal, { elegido: string; perdido: string }>>;
  /** Hay una llamada, webcall, videollamada o llamada interna en curso: la prueba del micrófono no se usa. */
  vozEnCurso: boolean;
};

const INICIAL: Conexion = {
  faltaMicrofono: false,
  faltaParlante: false,
  simulado: null,
  aviso: null,
  reemplazos: {},
  vozEnCurso: false,
};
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

/** Devuelve si volvió el audio: faltaba algo y ya no. */
function actualizarFaltantes(faltaMicrofono: boolean, faltaParlante: boolean) {
  const faltaba = estado.faltaMicrofono || estado.faltaParlante;
  const falta = faltaMicrofono || faltaParlante;
  if (faltaMicrofono === estado.faltaMicrofono && faltaParlante === estado.faltaParlante) return false;
  // Sin alguno, lo dice la pantalla: el aviso chico sobra.
  cambiar({ faltaMicrofono, faltaParlante, ...(falta && { aviso: null }) });
  if (!faltaba || falta) return false;
  avisar({ tipo: "listo" });
  return true;
}

/** Solo para probar el mock: deja la computadora como si faltara algo. */
function simular(simulado: Simulado) {
  const antes = estado.simulado;
  if (simulado === antes) return;
  const { llamadas, avisos } = leerAudio();
  const reemplazo = (elegido: string) => ({ elegido, perdido: "simulado" });
  cambiar({
    simulado,
    reemplazos:
      simulado === "sinAuricular"
        ? { llamadas: reemplazo(llamadas.salida.id), avisos: reemplazo(avisos.salida.id) }
        : {},
  });
  actualizarFaltantes(
    simulado === "sinMicrofono" || simulado === "sinNada",
    simulado === "sinParlante" || simulado === "sinNada"
  );
  if (simulado === "sinAuricular") avisar({ tipo: "paso", nombre: AURICULAR_DE_EJEMPLO, microfono: true, salida: true });
  if (antes === "sinAuricular" && simulado === null) avisar({ tipo: "volvio", nombre: AURICULAR_DE_EJEMPLO });
}

/** Lo marca el shell del pad: Audio vive en el header y no ve la cola. */
function marcarVozEnCurso(vozEnCurso: boolean) {
  if (vozEnCurso !== estado.vozEnCurso) cambiar({ vozEnCurso });
}

// --- Desconexiones reales ---------------------------------------------------

type Tipo = "audioinput" | "audiooutput";
const esAlias = (id: string) => id === "default" || id === "communications";

let previa: MediaDeviceInfo[] | null = null;
/** El que se usaba y se desconectó, para avisar cuando se lo vuelve a usar. */
const perdidos: Partial<Record<Tipo, { id: string; nombre: string }>> = {};
/** El micrófono y el parlante de un mismo auricular pueden llegar por separado. */
const JUNTOS_MS = 2000;
let ultimoPaso = 0;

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
  const volvioElAudio = actualizarFaltantes(sinMicrofono, sinParlante);

  const preferencias = leerAudio();
  const sigue = (id: string) => lista.some((d) => d.deviceId === id);
  const elegidos = { audioinput: preferencias.microfono.dispositivo, audiooutput: preferencias.llamadas.salida };
  const faltan = { audioinput: sinMicrofono, audiooutput: sinParlante };

  const reemplazos = { ...estado.reemplazos };
  (["llamadas", "avisos"] as const).forEach((canal) => {
    const elegido = preferencias[canal].salida;
    const usado = enUso(antes, "audiooutput", elegido);
    if (usado && !sigue(usado.deviceId)) reemplazos[canal] ??= { elegido: elegido.id, perdido: usado.deviceId };
    if (enUso(lista, "audiooutput", elegido)?.deviceId === reemplazos[canal]?.perdido) delete reemplazos[canal];
  });
  cambiar({ reemplazos });

  let nombre = "";
  let volvio = "";
  const paso = { microfono: false, salida: false };
  (["audioinput", "audiooutput"] as const).forEach((tipo) => {
    const usado = enUso(antes, tipo, elegidos[tipo]);
    if (usado?.label && !sigue(usado.deviceId)) {
      perdidos[tipo] ??= { id: usado.deviceId, nombre: usado.label };
      // Si de este tipo no queda ninguno, no hay reemplazo: lo dice la pantalla.
      if (!faltan[tipo]) {
        nombre ||= usado.label;
        paso[tipo === "audioinput" ? "microfono" : "salida"] = true;
      }
    }
    const perdido = perdidos[tipo];
    if (perdido && enUso(lista, tipo, elegidos[tipo])?.deviceId === perdido.id) {
      delete perdidos[tipo];
      volvio = perdido.nombre;
    }
  });
  if (nombre) {
    const junto = estado.aviso?.tipo === "paso" && Date.now() - ultimoPaso < JUNTOS_MS ? estado.aviso : null;
    ultimoPaso = Date.now();
    avisar({
      tipo: "paso",
      nombre: junto?.nombre ?? nombre,
      microfono: paso.microfono || !!junto?.microfono,
      salida: paso.salida || !!junto?.salida,
    });
  } else if (volvio && !volvioElAudio && !sinMicrofono && !sinParlante) {
    avisar({ tipo: "volvio", nombre: volvio });
  }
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
  return {
    ...conexion,
    simular,
    revisar,
    cerrarAviso: () => cambiar({ aviso: null }),
    marcarVozEnCurso,
  };
}
