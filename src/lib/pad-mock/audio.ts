"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createMockStore } from "@/lib/mock-store";
import { agentePad } from "@/lib/mock-pad";

// Audio del asesor (ATLAS-1713): volumen y dispositivo de las llamadas y de los
// avisos, y qué micrófono se usa. Se cambia desde el menú del usuario de Hermes.
//
// MOCK: usa los dispositivos reales de la computadora si el navegador ya dio
// permiso de micrófono; sin permiso no dice sus nombres, y se muestran unos de
// ejemplo. Las llamadas del mock no tienen audio: se escucha con Probar.
// REAL: Hermes ya tiene el permiso (sin él no se entra al Pad), así que la lista
// es siempre la real. Cada cambio se aplica en el momento a la llamada, webcall,
// videollamada o llamada interna en curso, sin cortarla.

/** "Según la computadora": lo que tenga elegido el sistema. */
export const PREDETERMINADO = "default";
/** Desde acá para abajo se avisa que el volumen está muy bajo. */
export const VOLUMEN_BAJO = 10;

/** El nombre se guarda para poder decir cuál falta cuando está desconectado. */
export type Dispositivo = { id: string; nombre: string };
export type Canal = "llamadas" | "avisos";
export type PreferenciasAudio = Record<Canal, { volumen: number; salida: Dispositivo }> & {
  microfono: Dispositivo;
};

const SISTEMA: Dispositivo = { id: PREDETERMINADO, nombre: "" };
const INICIALES: PreferenciasAudio = {
  llamadas: { volumen: 100, salida: SISTEMA },
  avisos: { volumen: 100, salida: SISTEMA },
  microfono: SISTEMA,
};

// Por persona y por computadora: la clave lleva al usuario y vive en este
// navegador. Los dispositivos son de cada puesto, y en un puesto compartido
// nadie hereda el volumen del turno anterior.
const store = createMockStore<PreferenciasAudio>(`atlas-mock-audio-${agentePad.id}`, INICIALES);

export const leerAudio = store.read;

export function useAudioDelAsesor() {
  const preferencias = useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
  return {
    preferencias,
    cambiarCanal: (canal: Canal, cambio: Partial<PreferenciasAudio[Canal]>) => {
      const actual = store.read();
      store.write({ ...actual, [canal]: { ...actual[canal], ...cambio } });
    },
    cambiarMicrofono: (microfono: Dispositivo) => store.write({ ...store.read(), microfono }),
    restablecer: () => store.write(INICIALES),
  };
}

// --- Dispositivos -----------------------------------------------------------

const DE_EJEMPLO = {
  salidas: [
    { id: "demo-auricular", nombre: "Auriculares Jabra Evolve2 (ejemplo)" },
    { id: "demo-parlantes", nombre: "Parlantes de la notebook (ejemplo)" },
  ],
  microfonos: [
    { id: "demo-mic-auricular", nombre: "Micrófono Jabra Evolve2 (ejemplo)" },
    { id: "demo-mic-notebook", nombre: "Micrófono de la notebook (ejemplo)" },
  ],
};
const esDeEjemplo = (id: string) => id.startsWith("demo-");

type Lista = { salidas: Dispositivo[]; microfonos: Dispositivo[]; reales: boolean };

/** Los dispositivos conectados; la lista se actualiza al enchufar o desenchufar. */
export function useDispositivos() {
  const [lista, setLista] = useState<Lista>({ ...DE_EJEMPLO, reales: false });
  const [eligeSalida, setEligeSalida] = useState(true);

  const actualizar = useCallback(async () => {
    const todos = (await navigator.mediaDevices?.enumerateDevices().catch(() => [])) ?? [];
    const de = (tipo: MediaDeviceKind) =>
      todos
        // "default" y "communications" repiten un dispositivo que ya está en la lista.
        .filter((d) => d.kind === tipo && d.label && d.deviceId !== "default" && d.deviceId !== "communications")
        .map((d) => ({ id: d.deviceId, nombre: d.label }));
    const microfonos = de("audioinput");
    setLista(microfonos.length ? { salidas: de("audiooutput"), microfonos, reales: true } : { ...DE_EJEMPLO, reales: false });
    // Algunos navegadores no dejan elegir por dónde se escucha.
    setEligeSalida("setSinkId" in HTMLMediaElement.prototype);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void actualizar();
    const medios = navigator.mediaDevices;
    medios?.addEventListener("devicechange", actualizar);
    return () => medios?.removeEventListener("devicechange", actualizar);
  }, [actualizar]);

  return { ...lista, eligeSalida, actualizar };
}

/**
 * Qué se usa de verdad: lo elegido si está conectado; si no, el de la
 * computadora. Lo elegido no se borra: al reconectarlo se vuelve a usar solo.
 */
export function resolverDispositivo(elegido: Dispositivo, conectados: Dispositivo[], reales: boolean) {
  if (elegido.id === PREDETERMINADO || (reales && esDeEjemplo(elegido.id))) return { enUso: PREDETERMINADO, falta: false };
  if (conectados.some((d) => d.id === elegido.id)) return { enUso: elegido.id, falta: false };
  return { enUso: PREDETERMINADO, falta: true };
}

/** Pedido de micrófono con el elegido por el asesor (lo usan Probar y las notas de voz). */
export function pedirMicrofono(id = store.read().microfono.id) {
  // `ideal`: si ese micrófono no está, el navegador usa el predeterminado.
  const propio = id !== PREDETERMINADO && !esDeEjemplo(id);
  return navigator.mediaDevices.getUserMedia({ audio: propio ? { deviceId: { ideal: id } } : true });
}

// --- Muestras de sonido -----------------------------------------------------

// REAL: en Llamadas, una voz grabada; en Avisos, el timbre Clásico.
const NOTAS: Record<Canal, { hz: number[]; desde: number; hasta: number }[]> = {
  llamadas: [
    { hz: [262, 330], desde: 0, hasta: 0.5 },
    { hz: [330, 392], desde: 0.5, hasta: 1 },
    { hz: [392, 523], desde: 1, hasta: 1.8 },
  ],
  avisos: [
    { hz: [440, 480], desde: 0, hasta: 0.6 },
    { hz: [440, 480], desde: 0.8, hasta: 1.4 },
  ],
};

function crearMuestra(canal: Canal): string {
  const tasa = 16000;
  const notas = NOTAS[canal];
  const total = Math.round(notas[notas.length - 1].hasta * tasa);
  const v = new DataView(new ArrayBuffer(44 + total * 2));
  const txt = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  txt(0, "RIFF");
  v.setUint32(4, 36 + total * 2, true);
  txt(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, tasa, true);
  v.setUint32(28, tasa * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  txt(36, "data");
  v.setUint32(40, total * 2, true);
  for (const { hz, desde, hasta } of notas) {
    for (let i = Math.round(desde * tasa); i < Math.min(total, Math.round(hasta * tasa)); i++) {
      const s = i / tasa;
      // Entrada y salida suaves, para que no haga "clic".
      const borde = Math.min(1, (s - desde) / 0.03, (hasta - s) / 0.08);
      const onda = hz.reduce((suma, f) => suma + Math.sin(2 * Math.PI * f * s), 0) / hz.length;
      v.setInt16(44 + i * 2, onda * borde * 12000, true);
    }
  }
  return URL.createObjectURL(new Blob([v.buffer as ArrayBuffer], { type: "audio/wav" }));
}

/** Probar un canal: suena con su volumen y por su dispositivo. Uno a la vez. */
export function useMuestra(volumenes: Record<Canal, number>, salidas: Record<Canal, string>) {
  const [sonando, setSonando] = useState<Canal | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  const detener = useCallback(() => {
    if (audio.current) {
      audio.current.pause();
      URL.revokeObjectURL(audio.current.src);
      audio.current = null;
    }
    setSonando(null);
  }, []);
  useEffect(() => detener, [detener]);

  // Mover el volumen mientras suena se escucha en el momento.
  const volumen = sonando ? volumenes[sonando] : null;
  useEffect(() => {
    if (audio.current && volumen !== null) audio.current.volume = volumen / 100;
  }, [volumen]);

  async function probar(canal: Canal) {
    detener();
    const a = new Audio(crearMuestra(canal));
    audio.current = a;
    a.volume = leerAudio()[canal].volumen / 100;
    a.onended = () => {
      if (audio.current === a) detener();
    };
    setSonando(canal);
    try {
      if ("setSinkId" in a && !esDeEjemplo(salidas[canal])) {
        await a.setSinkId(salidas[canal] === PREDETERMINADO ? "" : salidas[canal]);
      }
      if (audio.current === a) await a.play();
    } catch {
      if (audio.current === a) detener();
    }
  }

  return { sonando, probar, detener };
}

// --- Prueba del micrófono ---------------------------------------------------

/** Segundos sin sonido antes de sugerir qué revisar. */
const SEGUNDOS_SIN_VOZ = 4;

/** Nivel de voz en vivo (0 a 1). No se graba ni lo escucha nadie. */
export function usePruebaMicrofono(id: string, alTenerPermiso: () => void) {
  const [probando, setProbando] = useState(false);
  const [nivel, setNivel] = useState(0);
  const [sinVoz, setSinVoz] = useState(false);
  const [error, setError] = useState<"permiso" | "fallo" | null>(null);

  useEffect(() => {
    if (!probando) return;
    let vigente = true;
    let cerrar = () => {};
    (async () => {
      try {
        const flujo = await pedirMicrofono(id);
        const soltar = () => flujo.getTracks().forEach((p) => p.stop());
        if (!vigente) return soltar();
        alTenerPermiso();
        const ctx = new AudioContext();
        const analizador = ctx.createAnalyser();
        ctx.createMediaStreamSource(flujo).connect(analizador);
        const datos = new Float32Array(analizador.fftSize);
        let ultimaVoz = Date.now();
        const reloj = window.setInterval(() => {
          analizador.getFloatTimeDomainData(datos);
          const rms = Math.sqrt(datos.reduce((s, x) => s + x * x, 0) / datos.length);
          // En decibeles, que es como se percibe: -55 dB es silencio y -15 dB, voz fuerte.
          const n = Math.max(0, Math.min(1, (20 * Math.log10(rms || 1e-6) + 55) / 40));
          if (n > 0.15) ultimaVoz = Date.now();
          setNivel(n);
          setSinVoz(Date.now() - ultimaVoz > SEGUNDOS_SIN_VOZ * 1000);
        }, 80);
        cerrar = () => {
          window.clearInterval(reloj);
          soltar();
          void ctx.close();
        };
      } catch (e) {
        if (!vigente) return;
        setError(e instanceof DOMException && e.name === "NotAllowedError" ? "permiso" : "fallo");
        setProbando(false);
      }
    })();
    return () => {
      vigente = false;
      cerrar();
      setNivel(0);
      setSinVoz(false);
    };
  }, [probando, id, alTenerPermiso]);

  return {
    probando,
    nivel,
    sinVoz,
    error,
    alternar: () => {
      setError(null);
      setProbando((p) => !p);
    },
  };
}
