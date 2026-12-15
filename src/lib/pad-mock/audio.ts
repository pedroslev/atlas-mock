"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createMockStore } from "@/lib/mock-store";
import { agentePad } from "@/lib/mock-pad";

// Audio del asesor (ATLAS-1713): volumen y dispositivo de las llamadas y de los
// avisos, y volumen y dispositivo del micrófono. Se cambia desde el menú del
// usuario de Hermes; en Olimpo, solo los avisos. Cada aplicativo tiene su
// propio ajuste: lo que se cambia en uno no cambia el otro.
//
// MOCK: usa los dispositivos reales de la computadora si el navegador ya dio
// permiso de micrófono; sin permiso no dice sus nombres, y se muestran unos de
// ejemplo. Las llamadas del mock no tienen audio: se escucha con Probar.
// REAL: en Olimpo no se pide ese permiso. Si el navegador no informa los
// dispositivos, no se muestra el selector: los avisos suenan por el de la
// computadora, y el volumen y Probar siguen.
// REAL: Hermes ya tiene el permiso (sin él no se entra al Pad), así que la lista
// es siempre la real. Cada cambio se aplica en el momento a la llamada, webcall,
// videollamada o llamada interna en curso, sin cortarla.

/** "Predeterminado": lo que tenga elegido el sistema. */
export const PREDETERMINADO = "default";
/** 100 es el volumen normal; hasta 200 amplifica, para un equipo que suena bajo. */
export const VOLUMEN_NORMAL = 100;
export const VOLUMEN_MAXIMO = 200;
/**
 * Ninguno llega a cero: un volumen olvidado en cero se reporta como una falla.
 * `bajo`: desde ahí para abajo se avisa.
 */
export const LIMITES = {
  llamadas: { minimo: 20, bajo: 30 },
  avisos: { minimo: 20, bajo: 30 },
  microfono: { minimo: 50, bajo: 60 },
};

/** El nombre se guarda para poder decir cuál falta cuando está desconectado. */
export type Dispositivo = { id: string; nombre: string };
export type Canal = "llamadas" | "avisos";
export type PreferenciasAudio = Record<Canal, { volumen: number; salida: Dispositivo }> & {
  microfono: { volumen: number; dispositivo: Dispositivo };
  /**
   * Segundo dispositivo del timbre (null: apagado), por si el asesor se sacó el
   * auricular. Va aparte de `avisos` porque es solo de Hermes.
   * REAL: solo el timbre, con el volumen de avisos, y solo si no hay una llamada,
   * webcall, videollamada o llamada interna en curso: por los parlantes lo oiría
   * la otra persona. La muestra de Avisos sigue la misma regla.
   */
  timbreTambienEn: Dispositivo | null;
};

const SISTEMA: Dispositivo = { id: PREDETERMINADO, nombre: "" };
const INICIALES: PreferenciasAudio = {
  llamadas: { volumen: 100, salida: SISTEMA },
  avisos: { volumen: 100, salida: SISTEMA },
  microfono: { volumen: 100, dispositivo: SISTEMA },
  timbreTambienEn: null,
};

// Por persona y por computadora: la clave lleva al usuario y vive en este
// navegador. Los dispositivos son de cada puesto, y en un puesto compartido
// nadie hereda el volumen del turno anterior. Si se borran los datos del
// navegador, se arranca con los valores iniciales.
// Hermes y Olimpo guardan cada uno lo suyo, con claves distintas.
export type Aplicativo = "hermes" | "olimpo";
const stores = {
  hermes: createMockStore<PreferenciasAudio>(`atlas-mock-audio-v2-${agentePad.id}`, INICIALES),
  olimpo: createMockStore<PreferenciasAudio>(`atlas-mock-audio-olimpo-v1-${agentePad.id}`, INICIALES),
};
/** El de Hermes: el único con llamadas y micrófono. */
const store = stores.hermes;

export const leerAudio = store.read;

export function useAudioDelAsesor(aplicativo: Aplicativo = "hermes") {
  const store = stores[aplicativo];
  const preferencias = useSyncExternalStore(store.subscribe, store.read, store.serverSnapshot);
  return {
    preferencias,
    cambiarCanal: (canal: Canal, cambio: Partial<PreferenciasAudio[Canal]>) => {
      const actual = store.read();
      store.write({ ...actual, [canal]: { ...actual[canal], ...cambio } });
    },
    cambiarMicrofono: (cambio: Partial<PreferenciasAudio["microfono"]>) => {
      const actual = store.read();
      store.write({ ...actual, microfono: { ...actual.microfono, ...cambio } });
    },
    cambiarSegundoTimbre: (timbreTambienEn: Dispositivo | null) => store.write({ ...store.read(), timbreTambienEn }),
    /** Vuelve a los valores iniciales solo en este aplicativo. */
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

type Lista = {
  salidas: Dispositivo[];
  microfonos: Dispositivo[];
  reales: boolean;
  /**
   * Cuál de las salidas es hoy la de la computadora, si el navegador lo dice. Si
   * no lo dice, el segundo dispositivo del timbre las ofrece todas.
   */
  salidaDelSistema?: string;
};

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
    const sistema = todos.find((d) => d.kind === "audiooutput" && d.deviceId === "default");
    const salidaDelSistema = todos.find(
      (d) => d.kind === "audiooutput" && sistema?.groupId && d.groupId === sistema.groupId && d.deviceId !== "default" && d.deviceId !== "communications"
    )?.deviceId;
    setLista(
      microfonos.length
        ? { salidas: de("audiooutput"), microfonos, reales: true, salidaDelSistema }
        : { ...DE_EJEMPLO, reales: false }
    );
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

// --- Volumen por encima de 100 ----------------------------------------------

// El volumen propio de un audio del navegador llega hasta 100; para pasarlo se
// amplifica la señal. El limitador evita que los picos se rompan.
// REAL: el audio de la llamada y el micrófono que se publica pasan por lo mismo.
function amplificar(ctx: AudioContext, volumen: number) {
  const ganancia = ctx.createGain();
  ganancia.gain.value = volumen / 100;
  const limitador = ctx.createDynamicsCompressor();
  limitador.threshold.value = -3;
  limitador.knee.value = 0;
  limitador.ratio.value = 20;
  limitador.attack.value = 0.002;
  limitador.release.value = 0.1;
  ganancia.connect(limitador);
  return { ganancia, limitador };
}

/**
 * El micrófono elegido por el asesor, ya con su volumen aplicado. Lo usan la
 * prueba y las notas de voz. `cerrar` lo libera.
 */
export async function abrirMicrofono(id = store.read().microfono.dispositivo.id) {
  // `ideal`: si ese micrófono no está, el navegador usa el predeterminado.
  const propio = id !== PREDETERMINADO && !esDeEjemplo(id);
  const original = await navigator.mediaDevices.getUserMedia({ audio: propio ? { deviceId: { ideal: id } } : true });
  const ctx = new AudioContext();
  const { ganancia, limitador } = amplificar(ctx, store.read().microfono.volumen);
  const destino = ctx.createMediaStreamDestination();
  const analizador = ctx.createAnalyser();
  ctx.createMediaStreamSource(original).connect(ganancia);
  limitador.connect(destino);
  limitador.connect(analizador);
  const dejarDeSeguir = store.subscribe(() => {
    ganancia.gain.value = store.read().microfono.volumen / 100;
  });
  return {
    flujo: destino.stream,
    analizador,
    cerrar: () => {
      dejarDeSeguir();
      original.getTracks().forEach((p) => p.stop());
      void ctx.close();
    },
  };
}

/**
 * Antes de cambiar de dispositivo, se prueba que se pueda abrir. Si no se
 * puede, se sigue con el anterior. No mide si el micrófono toma voz.
 * MOCK: los de ejemplo no existen y se dan por buenos.
 */
export async function dispositivoFunciona(tipo: "microfono" | "salida", id: string) {
  if (id === PREDETERMINADO || esDeEjemplo(id)) return true;
  try {
    if (tipo === "microfono") {
      const flujo = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: { exact: id } } });
      flujo.getTracks().forEach((p) => p.stop());
    } else {
      const salida = new Audio();
      if ("setSinkId" in salida) await salida.setSinkId(id);
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * El volumen que se aplica de verdad. Si el dispositivo elegido se desconectó y
 * suena por el de la computadora, no pasa de 100: un auricular amplificado
 * aturdiría por los parlantes. Lo guardado no cambia.
 */
export const volumenAplicado = (volumen: number, enReemplazo: boolean) =>
  enReemplazo ? Math.min(volumen, VOLUMEN_NORMAL) : volumen;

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

/** Lo que está sonando: la muestra de un canal o lo que el asesor acaba de decir. */
type Sonido = Canal | "voz";

/**
 * Probar cómo se escucha, con el volumen y el dispositivo elegidos. Uno a la
 * vez. Un canal puede sonar por más de un dispositivo (el timbre). `sinAmplificar`:
 * el canal está en un reemplazo, que no pasa de 100 (ver volumenAplicado).
 */
export function useMuestra(
  salidas: Record<Canal, string[]>,
  sinAmplificar: Record<Canal, boolean>,
  aplicativo: Aplicativo = "hermes"
) {
  const store = stores[aplicativo];
  const [sonando, setSonando] = useState<Sonido | null>(null);
  const cortar = useRef<(() => void) | null>(null);

  const detener = useCallback(() => {
    cortar.current?.();
    cortar.current = null;
    setSonando(null);
  }, []);
  useEffect(() => detener, [detener]);

  async function reproducir(que: Sonido, url: string) {
    detener();
    // La propia voz se escucha como una llamada.
    const canal: Canal = que === "voz" ? "llamadas" : que;
    const ctx = new AudioContext();
    const { ganancia, limitador } = amplificar(ctx, volumenAplicado(store.read()[canal].volumen, sinAmplificar[canal]));
    const origen = new Audio(url);
    const destino = ctx.createMediaStreamDestination();
    ctx.createMediaElementSource(origen).connect(ganancia);
    limitador.connect(destino);
    // MOCK: un dispositivo de ejemplo no existe; el primero suena por el de la
    // computadora y el segundo no suena.
    const parlantes = salidas[canal]
      .filter((id, i) => i === 0 || !esDeEjemplo(id))
      .map((id) => {
        const salida = new Audio();
        salida.srcObject = destino.stream;
        return { id, salida };
      });
    // Mover el volumen mientras suena se escucha en el momento.
    const dejarDeSeguir = store.subscribe(() => {
      ganancia.gain.value = volumenAplicado(store.read()[canal].volumen, sinAmplificar[canal]) / 100;
    });
    const esteCorte = () => {
      dejarDeSeguir();
      origen.pause();
      parlantes.forEach(({ salida }) => salida.pause());
      URL.revokeObjectURL(url);
      void ctx.close();
    };
    cortar.current = esteCorte;
    const terminar = () => {
      if (cortar.current === esteCorte) detener();
    };
    origen.onended = terminar;
    setSonando(que);
    try {
      await Promise.all(
        parlantes.map(async ({ id, salida }) => {
          if ("setSinkId" in salida && !esDeEjemplo(id)) await salida.setSinkId(id === PREDETERMINADO ? "" : id);
        })
      );
      if (cortar.current !== esteCorte) return;
      await Promise.all([...parlantes.map(({ salida }) => salida.play()), origen.play()]);
    } catch {
      terminar();
    }
  }

  return {
    sonando,
    detener,
    probar: (canal: Canal) => void reproducir(canal, crearMuestra(canal)),
    escucharVoz: (voz: Blob) => void reproducir("voz", URL.createObjectURL(voz)),
  };
}

// --- Prueba del micrófono ---------------------------------------------------

/** Segundos sin sonido antes de sugerir qué revisar. */
const SEGUNDOS_SIN_VOZ = 4;
/** La prueba se corta sola y pasa a escucharse. */
const SEGUNDOS_DE_PRUEBA = 10;

/**
 * Prueba del micrófono: muestra el nivel de voz en vivo (0 a 1) y, al terminar,
 * entrega lo dicho para que el asesor se escuche como lo escuchan. No se
 * escucha mientras habla, para que con parlantes no se acople. Lo grabado queda
 * en la memoria del navegador y se descarta al terminar de escucharlo.
 * REAL: no toca el micrófono de la llamada en curso: si el asesor estaba
 * silenciado, sigue silenciado; si no, la otra persona lo oye hablar.
 */
export function usePruebaMicrofono(id: string, alTenerPermiso: () => void, alTerminar: (voz: Blob) => void) {
  const [probando, setProbando] = useState(false);
  const [nivel, setNivel] = useState(0);
  const [sinVoz, setSinVoz] = useState(false);
  const [error, setError] = useState<"permiso" | "fallo" | null>(null);
  const terminar = useRef<(() => void) | null>(null);
  const alTerminarRef = useRef(alTerminar);
  useEffect(() => {
    alTerminarRef.current = alTerminar;
  }, [alTerminar]);

  useEffect(() => {
    if (!probando) return;
    let vigente = true;
    let limpiar = () => {};
    (async () => {
      try {
        const { flujo, analizador, cerrar } = await abrirMicrofono(id);
        if (!vigente) return cerrar();
        alTenerPermiso();
        const datos = new Float32Array(analizador.fftSize);
        let ultimaVoz = Date.now();
        let huboVoz = false;
        const grabador = new MediaRecorder(flujo);
        const trozos: Blob[] = [];
        grabador.ondataavailable = (e) => trozos.push(e.data);
        grabador.onstop = () => {
          cerrar();
          // Si se cerró el panel o se cambió de micrófono, se descarta.
          if (!vigente) return;
          if (huboVoz) alTerminarRef.current(new Blob(trozos, { type: grabador.mimeType }));
          setProbando(false);
        };
        grabador.start();
        const reloj = window.setInterval(() => {
          analizador.getFloatTimeDomainData(datos);
          const rms = Math.sqrt(datos.reduce((s, x) => s + x * x, 0) / datos.length);
          // En decibeles, que es como se percibe: -55 dB es silencio y -15 dB, voz fuerte.
          const n = Math.max(0, Math.min(1, (20 * Math.log10(rms || 1e-6) + 55) / 40));
          if (n > 0.15) {
            ultimaVoz = Date.now();
            huboVoz = true;
          }
          setNivel(n);
          setSinVoz(Date.now() - ultimaVoz > SEGUNDOS_SIN_VOZ * 1000);
        }, 80);
        const parar = () => {
          if (grabador.state === "recording") grabador.stop();
        };
        // Sin voz no hay nada para escuchar: la prueba sigue hasta que la detengan.
        const tope = window.setInterval(() => {
          if (huboVoz) parar();
        }, SEGUNDOS_DE_PRUEBA * 1000);
        terminar.current = parar;
        limpiar = () => {
          window.clearInterval(reloj);
          window.clearInterval(tope);
          terminar.current = null;
          parar();
        };
      } catch (e) {
        if (!vigente) return;
        setError(e instanceof DOMException && e.name === "NotAllowedError" ? "permiso" : "fallo");
        setProbando(false);
      }
    })();
    return () => {
      vigente = false;
      limpiar();
      setNivel(0);
      setSinVoz(false);
    };
  }, [probando, id, alTenerPermiso]);

  return {
    probando,
    nivel,
    sinVoz,
    error,
    empezar: () => {
      setError(null);
      setProbando(true);
    },
    /** La corta sin escuchar lo dicho. */
    cancelar: () => setProbando(false),
    // Si todavía no abrió el micrófono, solo cancela.
    terminar: () => (terminar.current ? terminar.current() : setProbando(false)),
  };
}
