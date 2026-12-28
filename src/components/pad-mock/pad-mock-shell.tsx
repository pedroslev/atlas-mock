"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ConferenciaGuardada } from "@/components/pad-mock/conferencia";
import { LeftNav, type Modo } from "@/components/pad-mock/left-nav";
import { CenterColumn } from "@/components/pad-mock/center-column";
import { ContextColumn } from "@/components/pad-mock/context-column";
import { QuickAccessOverlay } from "@/components/pad-mock/quick-access-overlay";
import { InicioPanel } from "@/components/pad-mock/inicio-panel";
import { avisarInteraccionEntrante } from "@/components/notificaciones/enviar-notificacion";
import { LlamadaInternaEntrante } from "@/components/pad-mock/llamada-interna-entrante";
import { ChatEntranteAviso, ChatEntrantePanel } from "@/components/pad-mock/chat-entrante";
import { ConsultaRecibida } from "@/components/pad-mock/consulta-recibida";
import { AvisoFlotante, conRespuesta } from "@/components/pad-mock/conferencia";
import { respuestasConsultaMock } from "@/lib/pad-mock/conferencia-data";
import { ChatInternoVentana } from "@/components/pad-mock/chat-interno-panel";
import { AvisoConexionAudio, FranjaSinAudio, type Falta } from "@/components/pad-mock/conexion-audio";
import { useConexionAudio, useVigilarAudio } from "@/lib/pad-mock/conexion-audio";
import { cn } from "@/lib/utils";
import { setInteraccionEnCurso } from "@/components/reporte-error/reporte-error";
import { useT } from "@/lib/i18n";
import { VentanitaVideo, usePipNavegador, type FuenteVideo } from "@/components/pad-mock/video-panel";
import { formatDuration } from "@/lib/pad-mock/use-now";
import {
  accesosRapidosMock,
  agenteLlamadaEntrante,
  agenteQueConsulta,
  campaniasSalientesMock,
  CANAL_LABEL,
  entrantesMock,
  clienteMock,
  estadosForzados,
  estadosAgenteDisponibles,
  historialAgenteMock,
  historialPorCliente,
  ocupaAlAsesorEntero,
  tipificaciones,
  type AgenteDirectorio,
  type ConsultaDe,
  type CampaniaSaliente,
  type InteraccionEntrante,
  type CuentaSaliente,
  type FilaCola,
  type HistorialAgenteEntrada,
} from "@/lib/pad-mock/data";

// Cuánto "suena" una llamada interna saliente antes de que el otro agente
// atienda — en el mock siempre atiende.
const RING_INTERNO_MS = 3000;

// Cuánto tarda el sistema en derivar un chat después de que el agente pasa a
// Disponible.
const DERIVACION_CHAT_MS = 3000;

// Capacidad del asesor (Olimpo → Cuentas): una llamada, una webcall o una
// videollamada lo ocupan entero. Con una en curso no se le deriva nada; y
// una webcall o videollamada solo llega con el asesor libre.
// Un chat interno no ocupa capacidad: no cuenta para ninguna de las dos reglas.
function puedeLlegar(entrante: InteraccionEntrante, colaCompleta: FilaCola[]) {
  const cola = colaCompleta.filter((f) => !f.chatInterno);
  if (cola.some((f) => ocupaAlAsesorEntero(f.canal))) return false;
  return !(ocupaAlAsesorEntero(entrante.canal) && cola.length > 0);
}

// Brief §2 — layout de tres columnas: menú izquierdo (con la cola integrada,
// ver LeftNav), centro (nunca colapsa) y contexto (colapsa a íconos, ancho
// ajustable). El navbar lo pone layout.tsx por encima de todo — acá solo
// arma lo que cambia según qué esté seleccionado en la cola.
//
// El estado de Hold (enEspera/holdStartedAt) vive ACÁ, no en InteractionControls:
// LeftNav también lo necesita, para mostrar el tiempo en espera en la fila de
// la cola de la interacción activa.
export function PadMockShell() {
  const t = useT();
  // A pedido: al ingresar no hay ninguna interacción activa — la cola
  // arranca vacía, no con los dos escenarios de ejemplo precargados. Recién
  // aparecen cuando el agente las crea (ver iniciarInteraccion) desde el "+"
  // de la cola o desde InicioPanel.
  const [cola, setCola] = useState<FilaCola[]>([]);
  const [modo, setModo] = useState<Modo>("interaccion");
  const [interaccionActivaId, setInteraccionActivaId] = useState<string | null>(null);
  const [contextoColapsada, setContextoColapsada] = useState(false);
  const [enEspera, setEnEspera] = useState(false);
  const [holdStartedAt, setHoldStartedAt] = useState<number | null>(null);
  const [accesoAbiertoId, setAccesoAbiertoId] = useState<string | null>(null);
  const nuevaFilaRef = useRef(1);
  // Llamada interna entrante sonando (aviso abajo a la derecha).
  const [entrante, setEntrante] = useState<AgenteDirectorio | null>(null);
  // Ventanas flotantes de chat interno abiertas (no minimizadas), en orden
  // de capa: la última es la que está encima. Un chat interno que no está acá
  // está minimizado: sigue en "Internas" del menú izquierdo.
  const [ventanasChat, setVentanasChat] = useState<string[]>([]);
  const abrirVentanaChat = useCallback(
    (id: string) =>
      setVentanasChat((cur) => (cur[cur.length - 1] === id ? cur : [...cur.filter((v) => v !== id), id])),
    []
  );
  const minimizarVentanaChat = useCallback(
    (id: string) => setVentanasChat((cur) => cur.filter((v) => v !== id)),
    []
  );
  // Historial del agente: las llamadas internas que terminan se suman arriba.
  // Los chats internos no dejan historial.
  const [historial, setHistorial] = useState<HistorialAgenteEntrada[]>(historialAgenteMock);

  // Estado del agente (Disponible/No disponible/Ausente/Aux; Ausente solo lo pone el sistema) — vive ACÁ
  // porque tanto el selector del menú (LeftNav) como la franja de estado de
  // InicioPanel tienen que leerlo y poder cambiarlo, no solo mostrarlo.
  // estadoAgenteDesde ancla el cronómetro que se ve en los dos lugares — se
  // resetea cada vez que cambia el estado.
  const [estadoAgenteId, setEstadoAgenteId] = useState("disponible");
  const [estadoAgenteDesde, setEstadoAgenteDesde] = useState<number>(() => Date.now());
  const cambiarEstadoAgente = useCallback((id: string) => {
    setEstadoAgenteId(id);
    setEstadoAgenteDesde(Date.now());
  }, []);

  // Fila de un chat sin atención forzada que llegó mientras el agente estaba
  // en otra interacción: su aviso flotante sigue visible hasta que lo acepte,
  // lo rechace o abra la fila.
  const [avisoChatFilaId, setAvisoChatFilaId] = useState<string | null>(null);
  // Cada vez que el agente pasa a Disponible el sistema le deriva una
  // interacción, recorriendo entrantesMock en orden: chat con atención
  // forzada, chat sin, webcall con chat (sin atención forzada) y webcall
  // solo audio (con atención forzada), para ver todos los casos.
  const proximoChatRef = useRef(0);
  // Al entrar al pad el agente ya está Disponible: eso no cuenta como "pasar
  // a Disponible", así que no deriva nada hasta que cambie de estado.
  const estadoInicialDesdeRef = useRef(estadoAgenteDesde);

  // Última campaña/cuenta contactada — a pedido, la pantalla de inicio (y el
  // modal del "+") precargan con el último valor usado, no siempre con el
  // primero del listado.
  const [ultimaCampaniaId, setUltimaCampaniaId] = useState<string | undefined>(
    campaniasSalientesMock[0]?.id
  );
  const [ultimaCuentaId, setUltimaCuentaId] = useState<string | undefined>(
    campaniasSalientesMock[0]?.cuentas[0]?.id
  );

  // Al volver a una llamada interna que quedó retenida por una atención
  // forzada, sigue en espera (con su tiempo) hasta que el agente la retome.
  // La que se deja en espera sigue en espera al salir de ella, y tocar la fila de
  // la que ya está abierta no la saca de espera.
  const seleccionarInteraccion = useCallback((id: string, retenidaDesde?: number) => {
    if (id === interaccionActivaId) {
      setModo("interaccion");
      setAccesoAbiertoId(null);
      return;
    }
    if (enEspera && holdStartedAt !== null) {
      setCola((cur) => cur.map((f) => (f.id === interaccionActivaId ? { ...f, retenidaDesde: holdStartedAt } : f)));
    }
    setInteraccionActivaId(id);
    setModo("interaccion");
    setEnEspera(retenidaDesde !== undefined);
    setHoldStartedAt(retenidaDesde ?? null);
    setAccesoAbiertoId(null);
    if (retenidaDesde !== undefined) {
      setCola((cur) => cur.map((f) => (f.id === id ? { ...f, retenidaDesde: undefined } : f)));
    }
  }, [interaccionActivaId, enEspera, holdStartedAt]);

  // Una fila de chat interno no cambia la interacción activa: abre su
  // ventana flotante (o la trae al frente) y deja de titilar.
  const seleccionarFila = useCallback(
    (id: string) => {
      const fila = cola.find((f) => f.id === id);
      if (fila?.chatInterno) {
        if (fila.chatSinVer) setCola((cur) => cur.map((f) => (f.id === id ? { ...f, chatSinVer: false } : f)));
        abrirVentanaChat(id);
      } else seleccionarInteraccion(id, fila?.retenidaDesde);
    },
    [cola, seleccionarInteraccion, abrirVentanaChat]
  );

  // "Contactar" (desde el modal del "+" o desde InicioPanel) — a
  // pedido: ahora sí crea una fila real en la cola y la deja activa. El
  // contenido de la interacción (cliente, tipificaciones) sigue viniendo
  // del único guion fijo que queda (clienteMock/tipificaciones) — este
  // mock no genera un cliente nuevo de verdad.
  const iniciarInteraccion = useCallback(
    (campania: CampaniaSaliente, cuenta: CuentaSaliente, numero: string) => {
      const id = `q-nueva-${nuevaFilaRef.current++}`;
      const fila: FilaCola = {
        id,
        numeroCliente: numero,
        canal: cuenta.canal,
        esperaSeg: 0,
        // Mail saliente manual: el centro abre el redactor con esta cuenta.
        ...(cuenta.canal === "mail" && { cuentaSaliente: cuenta, iniciadaEn: Date.now() }),
      };
      setCola((cur) => [...cur, fila]);
      setUltimaCampaniaId(campania.id);
      setUltimaCuentaId(cuenta.id);
      seleccionarInteraccion(id);
    },
    [seleccionarInteraccion]
  );

  // Llamada interna desde el directorio (modal "Nueva interacción" → Interno):
  // entra a la cola como una interacción más, sin campaña ni cuenta. Suena
  // hasta que el otro agente atiende (en el mock, siempre a los 3 segundos).
  const iniciarLlamadaInterna = useCallback(
    (agente: AgenteDirectorio) => {
      const id = `q-interna-${nuevaFilaRef.current++}`;
      setCola((cur) => [
        ...cur,
        { id, numeroCliente: agente.nombre, canal: "llamada", esperaSeg: 0, interno: true, sonando: true },
      ]);
      seleccionarInteraccion(id);
      window.setTimeout(() => {
        setCola((cur) =>
          cur.map((f) => (f.id === id ? { ...f, sonando: false, iniciadaEn: Date.now() } : f))
        );
      }, RING_INTERNO_MS);
    },
    [seleccionarInteraccion]
  );

  // Chat interno: no se acepta. Al iniciarlo queda abierto para los dos y ya
  // se puede escribir: entra a "Internas" del menú izquierdo sin tocar la
  // interacción activa. A quien lo inicia se le abre su ventana flotante; a
  // quien lo recibe no: su fila titila (chatSinVer) hasta que la toca, para
  // no taparle lo que está haciendo. No cambia el estado del agente ni frena
  // lo que le llega.
  // MOCK: cada "Chatear" abre una fila nueva aunque ya haya un chat con ese
  // agente; "Simular chat entrante" lo agrega como si el otro lo hubiera iniciado.
  // REAL: POST /api/internal-chats lo abre para los dos. Con un chat ya
  // abierto con ese agente, "Chatear" lleva a ese chat.
  const abrirChatInterno = useCallback(
    (agente: Pick<AgenteDirectorio, "nombre">, entrante = false, junto?: "izquierda" | "derecha") => {
      const id = `q-chat-interno-${nuevaFilaRef.current++}`;
      setCola((cur) => [
        ...cur,
        {
          id,
          numeroCliente: agente.nombre,
          canal: "chat",
          esperaSeg: 0,
          interno: true,
          chatInterno: true,
          chatSinVer: entrante,
          chatJunto: junto,
          iniciadaEn: Date.now(),
        },
      ]);
      if (!entrante) abrirVentanaChat(id);
    },
    [abrirVentanaChat]
  );

  // Saca un chat interno (cancelado, rechazado, finalizado o cerrado): se va
  // su fila y su ventana. No toca la interacción activa.
  const quitarChatInterno = useCallback((id: string) => {
    setCola((cur) => cur.filter((f) => f.id !== id));
    setVentanasChat((cur) => cur.filter((v) => v !== id));
  }, []);

  // Interacción derivada por el sistema. Con atención forzada entra a la
  // cola y pasa al frente. Sin atención forzada entra como "Por aceptar": si
  // el agente está libre (sin interacciones en curso) también pasa al frente,
  // y el centro la ofrece con sus dos botones, como una llamada; si ya está
  // en otra interacción (solo puede pasar con un chat), no lo saca de ahí:
  // queda la fila y el aviso flotante.
  const derivarEntrante = useCallback(
    (entrante: InteraccionEntrante, libre: boolean, consultaDe?: ConsultaDe) => {
      avisarInteraccionEntrante();
      const id = `q-${entrante.canal}-${nuevaFilaRef.current++}`;
      // Una consulta siempre se acepta: la atención forzada es para lo que deriva
      // el sistema, no para lo que manda un compañero.
      const porAceptar = !!consultaDe || !entrante.atencionForzada;
      setCola((cur) => [
        ...cur,
        {
          id,
          numeroCliente: entrante.nombre,
          canal: entrante.canal,
          esperaSeg: 0,
          entranteId: entrante.id,
          porAceptar,
          consultaDe,
        },
      ]);
      if (!porAceptar || libre) seleccionarInteraccion(id);
      else setAvisoChatFilaId(id);
    },
    [seleccionarInteraccion]
  );

  const aceptarChat = useCallback(
    (id: string) => {
      setCola((cur) =>
        cur.map((f) =>
          f.id === id ? { ...f, porAceptar: false, ...(f.consultaDe && { iniciadaEn: Date.now() }) } : f
        )
      );
      setAvisoChatFilaId((cur) => (cur === id ? null : cur));
      seleccionarInteraccion(id);
    },
    [seleccionarInteraccion]
  );

  // La cola actual, para leerla desde el timer de derivación sin reiniciarlo
  // cada vez que cambia.
  const colaRef = useRef(cola);
  useEffect(() => {
    colaRef.current = cola;
  }, [cola]);

  // "Chatear" desde una consulta o conferencia (ATLAS-1639): es el chat interno
  // de siempre. Si ya hay uno abierto con esa persona, vuelve a ese.
  const chatearDesdeLlamada = useCallback(
    (nombre: string, junto: "izquierda" | "derecha") => {
      const abierto = colaRef.current.find(
        (f) => f.chatInterno && f.numeroCliente === nombre && !f.finalizadoPorElOtro
      );
      if (abierto) abrirVentanaChat(abierto.id);
      else abrirChatInterno({ nombre }, false, junto);
    },
    [abrirChatInterno, abrirVentanaChat]
  );

  // Sin micrófono o sin parlante (ATLAS-1713): no entra ni sale nada nuevo, y lo
  // que se estaba ofreciendo vuelve a la cola para otro agente. Lo que está en
  // curso sigue.
  useVigilarAudio();
  const { faltaMicrofono, faltaParlante, marcarVozEnCurso } = useConexionAudio();
  const falta: Falta | null =
    faltaMicrofono && faltaParlante ? "ambos" : faltaMicrofono ? "microfono" : faltaParlante ? "parlante" : null;
  const faltaRef = useRef(falta);
  useEffect(() => {
    faltaRef.current = falta;
  }, [falta]);
  const [faltaVista, setFaltaVista] = useState(falta);
  if (falta !== faltaVista) {
    setFaltaVista(falta);
    if (falta) {
      setEntrante(null);
      setAvisoChatFilaId(null);
      if (cola.some((f) => f.porAceptar)) {
        const quedan = cola.filter((f) => !f.porAceptar);
        setCola(quedan);
        if (!quedan.some((f) => f.id === interaccionActivaId)) {
          const siguiente = quedan.find((f) => !f.chatInterno);
          setInteraccionActivaId(siguiente?.id ?? null);
          setEnEspera(false);
          setHoldStartedAt(null);
        }
      }
    }
  }

  useEffect(() => {
    if (estadoAgenteId !== "disponible" || estadoAgenteDesde === estadoInicialDesdeRef.current) return;
    const timer = window.setTimeout(() => {
      const entrante = entrantesMock[proximoChatRef.current % entrantesMock.length];
      const cola = colaRef.current;
      if (faltaRef.current) return;
      // Si no puede llegar (capacidad, ver puedeLlegar), sigue esperando: el
      // próximo paso a Disponible la vuelve a intentar.
      if (!puedeLlegar(entrante, cola)) return;
      proximoChatRef.current++;
      derivarEntrante(entrante, cola.every((f) => f.chatInterno));
    }, DERIVACION_CHAT_MS);
    return () => window.clearTimeout(timer);
    // estadoAgenteDesde: cada nuevo paso a Disponible deriva otra interacción.
  }, [estadoAgenteId, estadoAgenteDesde, derivarEntrante]);

  // Botones temporales de Inicio (solo para probar el mock, a pedido del PO):
  // hacen llegar ya una interacción puntual, sin cambiar de estado. Respetan
  // la misma regla de capacidad.
  const simularEntrante = useCallback(
    (id: string) => {
      const entrante = entrantesMock.find((e) => e.id === id);
      if (!entrante || faltaRef.current || !puedeLlegar(entrante, colaRef.current)) return;
      derivarEntrante(entrante, colaRef.current.every((f) => f.chatInterno));
    },
    [derivarEntrante]
  );

  // Otro asesor lo consulta (ATLAS-1639). En voz, al atender espera a que le
  // hable; en un chat o un mail la consulta empieza al aceptar.
  const [avisoConsulta, setAvisoConsulta] = useState<string | null>(null);
  const simularConsulta = useCallback(
    (id: string) => {
      const e = entrantesMock.find((x) => x.id === id);
      if (!e || !puedeLlegar(e, colaRef.current)) return;
      const digital = e.canal === "chat" || e.canal === "mail";
      derivarEntrante(e, colaRef.current.every((f) => f.chatInterno), {
        nombre: agenteQueConsulta.nombre,
        fase: digital ? "consulta" : "esperando",
        mensajes: digital
          ? [{ autor: "cliente", texto: t("conferencia.recibida.primerMensaje", { cliente: e.nombre }), hora: "" }]
          : [],
        vistos: 0,
      });
    },
    [derivarEntrante, t]
  );
  const cambiarConsulta = useCallback(
    (id: string, cambio: (c: ConsultaDe) => ConsultaDe) =>
      setCola((cur) => cur.map((f) => (f.id === id && f.consultaDe ? { ...f, consultaDe: cambio(f.consultaDe) } : f))),
    []
  );
  const leEscribenEnConsulta = useCallback(
    (id: string, enMs: number) =>
      window.setTimeout(
        () =>
          cambiarConsulta(id, (c) =>
            c.fase !== "consulta"
              ? c
              : {
                  ...c,
                  mensajes: [
                    ...c.mensajes,
                    {
                      autor: "cliente",
                      texto: respuestasConsultaMock[c.mensajes.length % respuestasConsultaMock.length],
                      hora: new Date().toLocaleTimeString("es-AR", { hour12: false }),
                    },
                  ],
                }
          ),
        enMs
      ),
    [cambiarConsulta]
  );
  const consultaActivaVista = useCallback(() => {
    if (interaccionActivaId) cambiarConsulta(interaccionActivaId, (c) => ({ ...c, vistos: c.mensajes.length }));
  }, [cambiarConsulta, interaccionActivaId]);

  const atenderEntrante = useCallback(() => {
    if (!entrante) return;
    const id = `q-interna-${nuevaFilaRef.current++}`;
    setCola((cur) => [
      ...cur,
      { id, numeroCliente: entrante.nombre, canal: "llamada", esperaSeg: 0, interno: true, iniciadaEn: Date.now() },
    ]);
    setEntrante(null);
    seleccionarInteraccion(id);
  }, [entrante, seleccionarInteraccion]);

  // El otro agente rechaza la llamada interna saliente: sin aviso, el que
  // llama vuelve a la pantalla de inicio (definición del PO).
  const rechazarSaliente = useCallback((id: string) => {
    setCola((cur) => cur.filter((f) => f.id !== id));
    setInteraccionActivaId(null);
    setEnEspera(false);
    setHoldStartedAt(null);
    setModo("inicio");
  }, []);

  // Entra una llamada de cliente con atención forzada durante la llamada
  // interna activa: la interna queda en espera y la del cliente pasa al frente.
  const simularAtencionForzada = useCallback(() => {
    avisarInteraccionEntrante();
    const internaId = interaccionActivaId;
    const retenidaDesde = enEspera && holdStartedAt !== null ? holdStartedAt : Date.now();
    setCola((cur) => cur.map((f) => (f.id === internaId ? { ...f, retenidaDesde } : f)));
    const campania = campaniasSalientesMock[0];
    const id = `q-forzada-${nuevaFilaRef.current++}`;
    setCola((cur) => [
      ...cur,
      { id, numeroCliente: clienteMock.telefono, canal: campania.cuentas[0].canal, esperaSeg: 0 },
    ]);
    seleccionarInteraccion(id);
  }, [interaccionActivaId, enEspera, holdStartedAt, seleccionarInteraccion]);

  // "Cerrar interacción" (segundo paso del botón, ver call-controls.tsx —
  // solo se llega acá con tipificación ya cargada): saca la fila de la
  // cola y, si era la activa, pasa a la próxima que quede o vuelve a
  // InicioPanel si no queda ninguna.
  const cerrarInteraccion = useCallback(
    (id: string) => {
      const fila = cola.find((f) => f.id === id);
      // Llamada interna atendida: queda en el historial del agente.
      if (fila?.interno && !fila.chatInterno && fila.iniciadaEn) {
        const inicio = new Date(fila.iniciadaEn);
        const entrada: HistorialAgenteEntrada = {
          id: `ha-${id}`,
          fecha: inicio.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }),
          hora: inicio.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false }),
          canal: "llamada",
          numeroCliente: fila.numeroCliente,
          duracion: formatDuration(Math.max(0, Math.floor((Date.now() - fila.iniciadaEn) / 1000))),
          tipificacion: "—",
          interno: true,
        };
        setHistorial((cur) => [entrada, ...cur]);
      }
      setCola((cur) => cur.filter((f) => f.id !== id));
      if (interaccionActivaId !== id) return;
      const siguiente = cola.find((f) => f.id !== id && !f.chatInterno);
      if (siguiente) {
        seleccionarInteraccion(siguiente.id, siguiente.retenidaDesde);
      } else {
        setInteraccionActivaId(null);
        setEnEspera(false);
        setHoldStartedAt(null);
      }
    },
    [cola, interaccionActivaId, seleccionarInteraccion]
  );

  // Rechazar un chat entrante: sale de la cola (el sistema se lo deriva a
  // otro agente) sin pasar por el historial.
  const rechazarChat = useCallback(
    (id: string) => {
      setAvisoChatFilaId((cur) => (cur === id ? null : cur));
      cerrarInteraccion(id);
    },
    [cerrarInteraccion]
  );

  // Consultas y conferencias en curso, por interacción: viven acá para no
  // perderse al ir a Inicio o a otra, y para mostrarlas en la lista.
  const [conferencias, setConferencias] = useState<Record<string, ConferenciaGuardada>>({});
  const guardarConferencia = useCallback(
    (c: ConferenciaGuardada) => {
      if (interaccionActivaId) setConferencias((cur) => ({ ...cur, [interaccionActivaId]: c }));
    },
    [interaccionActivaId]
  );

  // MOCK: el consultado responde en unos segundos, aunque el asesor se haya ido a
  // otra interacción o a Inicio.
  function respondeLuego(id: string) {
    window.setTimeout(() => setConferencias((cur) => (cur[id] ? { ...cur, [id]: conRespuesta(cur[id]) } : cur)), 5000);
  }

  const toggleEspera = useCallback(() => {
    setEnEspera((prev) => {
      const next = !prev;
      setHoldStartedAt(next ? Date.now() : null);
      return next;
    });
  }, []);

  function cambiarModo(m: Modo) {
    setModo(m);
    setAccesoAbiertoId(null);
  }

  // El menú izquierdo muestra primero las interacciones de cliente y debajo
  // las internas (llamadas y chats); Alt+N sigue ese orden.
  const colaOrdenada = useMemo(() => [...cola.filter((f) => !f.interno), ...cola.filter((f) => f.interno)], [cola]);
  const chatsInternos = cola.filter((f) => f.chatInterno);

  // Alt+1, Alt+2… salta directo a esa fila de la cola — Alt y no Ctrl/Cmd
  // porque Ctrl/Cmd+número ya lo usan Chrome/Firefox para cambiar de pestaña
  // del navegador. Funciona en cualquier modo (también sirve para volver a
  // una interacción desde Inicio).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (
        el &&
        (el.isContentEditable ||
          el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT")
      ) {
        return;
      }
      const idx = Number(e.key) - 1;
      if (Number.isNaN(idx) || idx < 0 || idx >= colaOrdenada.length) return;
      e.preventDefault();
      seleccionarFila(colaOrdenada[idx].id);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [colaOrdenada, seleccionarFila]);

  // Videollamada o webcall en curso (ya atendida; hay una sola a la vez por
  // la capacidad del asesor). Lo que el asesor mira en ella sigue a la vista aunque no esté
  // en su solapa: dentro del pad, con la ventanita (VentanitaVideo); fuera
  // del pad, con el Picture-in-Picture del navegador. Las dos vuelven a la
  // solapa.
  // - Videollamada: siempre, con lo fijado en el recuadro grande.
  // - Webcall: solo mientras el cliente comparte su pantalla, con la
  //   pantalla.
  // Qué cliente comparte y el pin viven acá (no en CenterColumn, que se
  // vuelve a armar al cambiar de interacción) para que la ventanita y el
  // Picture-in-Picture los sigan desde cualquier parte del pad. En el mock,
  // de a un cliente por vez.
  const [comparteFilaId, setComparteFilaId] = useState<string | null>(null);
  // El asesor comparte su pantalla en esta interacción (webcall o
  // videollamada); también acá para que no se corte al cambiar de interacción.
  const [asesorComparteFilaId, setAsesorComparteFilaId] = useState<string | null>(null);
  // Interacciones ya cortadas (o con el chat finalizado) que esperan la
  // tipificación para cerrarse: muestran que terminaron, dejan de compartir
  // y no tienen ventanita ni Picture-in-Picture.
  const [finalizadas, setFinalizadas] = useState<string[]>([]);
  const filaVideo =
    cola.find(
      (f) => (f.canal === "videollamada" || f.canal === "webcall") && !f.porAceptar && !f.consultaDe && !finalizadas.includes(f.id)
    );
  const filaVideoEsVideo = filaVideo?.canal === "videollamada";
  const nombreVideo = filaVideo ? (entrantesMock.find((e) => e.id === filaVideo.entranteId)?.nombre ?? null) : null;
  const clienteComparte = !!filaVideo && filaVideo.id === comparteFilaId;
  const [fijado, setFijado] = useState<FuenteVideo>("cliente");
  const [filaVideoVista, setFilaVideoVista] = useState(filaVideo?.id);
  if (filaVideo?.id !== filaVideoVista) {
    setFilaVideoVista(filaVideo?.id);
    setFijado("cliente");
  }
  // Al empezar a compartir, la pantalla pasa sola al recuadro grande; al
  // terminar, si estaba fijada, vuelve la cámara del cliente.
  function alternarClienteComparte(filaId: string) {
    const comparte = comparteFilaId === filaId;
    if (comparte) setFijado((f) => (f === "pantalla" ? "cliente" : f));
    else setFijado("pantalla");
    setComparteFilaId(comparte ? null : filaId);
  }
  function finalizar(filaId: string) {
    setFinalizadas((cur) => (cur.includes(filaId) ? cur : [...cur, filaId]));
    if (comparteFilaId === filaId) setComparteFilaId(null);
    if (asesorComparteFilaId === filaId) setAsesorComparteFilaId(null);
  }
  const sigueALaVista = filaVideoEsVideo || clienteComparte;
  const fuenteALaVista: FuenteVideo = filaVideoEsVideo ? fijado : "pantalla";
  const [solapaVideoVisible, setSolapaVideoVisible] = useState(false);
  const [pedidoSolapaVideo, setPedidoSolapaVideo] = useState(0);
  const [pedidoSolapaVideoVisto, setPedidoSolapaVideoVisto] = useState(0);
  const volverAlVideo = useCallback(() => {
    if (!filaVideo) return;
    setAccesoAbiertoId(null);
    // Si ya es la interacción activa, no se toca su espera.
    if (filaVideo.id === interaccionActivaId) setModo("interaccion");
    else seleccionarInteraccion(filaVideo.id, filaVideo.retenidaDesde);
    setPedidoSolapaVideo((n) => n + 1);
  }, [filaVideo, interaccionActivaId, seleccionarInteraccion]);
  const pip = usePipNavegador(
    sigueALaVista ? nombreVideo : null,
    fuenteALaVista,
    t("padMock.video.tuCamara"),
    volverAlVideo
  );

  const hayInteraccionActiva = interaccionActivaId !== null;
  const accesoActivo = accesosRapidosMock.find((a) => a.id === accesoAbiertoId);
  // Inicio se ve tanto si el agente lo eligió desde el menú como si
  // simplemente no hay ninguna interacción activa (mismo criterio que
  // left-nav.tsx para marcar el botón "Inicio" como activo).
  const mostrarInicio = modo === "inicio" || !hayInteraccionActiva;
  const filaActiva = cola.find((f) => f.id === interaccionActivaId);
  const entranteActivo = entrantesMock.find((c) => c.id === filaActiva?.entranteId);
  // Le pasa al diálogo "Reportar un problema" del header la interacción
  // abierta (ATLAS-1864). El chat interno con otro agente no cuenta.
  const interaccionReportable =
    filaActiva && !filaActiva.chatInterno ? `${CANAL_LABEL[filaActiva.canal]} · ${filaActiva.numeroCliente}` : null;
  useEffect(() => {
    setInteraccionEnCurso(interaccionReportable);
    return () => setInteraccionEnCurso(null);
  }, [interaccionReportable]);
  const filaAvisoChat = cola.find((f) => f.id === avisoChatFilaId && f.porAceptar);
  const avisoChat = entrantesMock.find((c) => c.id === filaAvisoChat?.entranteId);
  // Estado forzado por la interacción activa (ADR-BD-004, ATLAS-736): sonando
  // o marcando → Conectando (bloqueado); cortada y sin cerrar → ACW; en curso →
  // Conectado (también la interna y el chat). Con una llamada, el selector
  // elige el estado de después; con solo un chat, cambia el estado actual
  // (ADR-IDIGITALES-007). El cronómetro arranca con la interacción
  // (iniciadaEn); sin eso no se muestra.
  const estadoForzado = (() => {
    // El chat interno no fuerza ningún estado: el agente sigue en el suyo.
    if (!filaActiva || filaActiva.porAceptar || filaActiva.chatInterno) return undefined;
    const desde = filaActiva.iniciadaEn;
    // El mail se maneja como el chat: no ocupa al asesor entero.
    const eligeDespues = filaActiva.canal !== "chat" && filaActiva.canal !== "mail";
    if (filaActiva.sonando) return { ...estadosForzados.conectando, desde, eligeDespues };
    if (finalizadas.includes(filaActiva.id)) return { ...estadosForzados.acw, desde, eligeDespues };
    return { ...estadosForzados.conectado, desde, eligeDespues };
  })();

  // Un chat interno no retiene: no es una atención.
  const hayEnCurso = cola.some((f) => !f.chatInterno);
  // Sin audio y sin nada en curso: Ausente forzado (ATLAS-1713). El estado
  // elegido no se toca: al conectar lo que falta se vuelve a ver, que es volver
  // solo al estado anterior. Si faltó durante una llamada, el anterior es el que
  // eligió para después de la posllamada.
  // REAL: lo hace el servidor de Hermes con una transición de sistema y guarda
  // el estado anterior; mientras falte, no deja salir de Ausente.
  const ausenteForzado = falta !== null && !hayEnCurso;
  const [ausenteDesde, setAusenteDesde] = useState<number | null>(null);
  // El cronómetro cuenta desde que pasó a Ausente y, al volver, desde que volvió.
  const huboAusente = useRef(false);
  useEffect(() => {
    if (ausenteForzado === huboAusente.current) return;
    huboAusente.current = ausenteForzado;
    // Fuera del render: la hora del cambio no es parte de lo que se dibuja.
    const id = window.setTimeout(() => {
      const ahora = Date.now();
      setAusenteDesde(ausenteForzado ? ahora : null);
      if (!ausenteForzado) setEstadoAgenteDesde(ahora);
    });
    return () => window.clearTimeout(id);
  }, [ausenteForzado]);
  const estadoSistema = ausenteForzado
    ? { ...estadosForzados.ausenteSinAudio, desde: ausenteDesde ?? undefined }
    : estadoForzado;
  const estadoAnterior = estadosAgenteDisponibles.find((e) => e.id === estadoAgenteId)?.nombre ?? estadoAgenteId;
  // La llamada que se queda sin audio (en posllamada ya no lo necesita).
  // Con una interna retenida y un cliente en línea, importa la que está al aire.
  const filasVoz = cola.filter(
    (f) => !f.chatInterno && f.canal !== "chat" && f.canal !== "mail" && !finalizadas.includes(f.id)
  );
  const filaVoz =
    filasVoz.find((f) => f.id === interaccionActivaId) ??
    filasVoz.find((f) => f.retenidaDesde === undefined) ??
    filasVoz[0];
  const vozALaVista = !!filaVoz && filaVoz.id === interaccionActivaId;
  // Audio vive en el header: le dice si la prueba del micrófono se puede usar.
  const hayVoz = !!filaVoz;
  useEffect(() => marcarVozEnCurso(hayVoz), [hayVoz, marcarVozEnCurso]);

  return (
    <div className="relative flex h-full min-h-0 min-w-0 flex-1 flex-col">
    <AvisoConexionAudio enEspera={enEspera} />
    <AvisoFlotante aviso={avisoConsulta} onCerrar={() => setAvisoConsulta(null)} />
    {falta && hayEnCurso && (
      <FranjaSinAudio
        falta={falta}
        voz={filaVoz ? (filaVoz.interno ? "interna" : "cliente") : null}
        enEspera={vozALaVista ? enEspera : filaVoz?.retenidaDesde !== undefined}
        // MOCK: se ofrece siempre. REAL: solo si la campaña permite la espera.
        onPonerEnEspera={vozALaVista && !filaVoz.sonando ? toggleEspera : undefined}
      />
    )}
    {ausenteForzado && <FranjaSinAudio falta={falta} voz={null} enEspera={false} vuelveA={estadoAnterior} />}
    {/* min-w-0: que el contenido (por ejemplo, el historial de Inicio) no
        estire el pad más allá del ancho de la ventana. */}
    <div className="flex min-h-0 min-w-0 flex-1">
      <LeftNav
        sinNuevas={falta !== null}
        modo={modo}
        onModo={cambiarModo}
        cola={colaOrdenada}
        conferencias={conferencias}
        finalizadas={finalizadas}
        chatsInternosAbiertos={ventanasChat}
        interaccionActivaId={interaccionActivaId}
        onSeleccionarInteraccion={seleccionarFila}
        onIniciarInteraccion={iniciarInteraccion}
        onLlamarInterno={iniciarLlamadaInterna}
        onChatearInterno={abrirChatInterno}
        accesoActivoId={accesoAbiertoId}
        onAbrirAcceso={setAccesoAbiertoId}
        enEspera={enEspera}
        holdStartedAt={holdStartedAt}
        estadoAgenteId={estadoAgenteId}
        estadoAgenteDesde={estadoAgenteDesde}
        onEstadoAgenteChange={cambiarEstadoAgente}
        ultimaCampaniaId={ultimaCampaniaId}
        ultimaCuentaId={ultimaCuentaId}
        estadoSistema={estadoSistema}
      />

      {accesoActivo ? (
        <QuickAccessOverlay pagina={accesoActivo} onClose={() => setAccesoAbiertoId(null)} />
      ) : mostrarInicio ? (
        // Con algo en curso y sin audio, desde Inicio no se puede iniciar nada.
        <div inert={falta !== null} className={cn("flex min-h-0 min-w-0 flex-1", falta && "opacity-60")}>
        <InicioPanel
          estadoAgenteId={ausenteForzado ? "ausente" : estadoAgenteId}
          estadoAgenteDesde={estadoAgenteDesde}
          onEstadoAgenteChange={cambiarEstadoAgente}
          campaniaIdInicial={ultimaCampaniaId}
          cuentaIdInicial={ultimaCuentaId}
          onContactar={iniciarInteraccion}
          onLlamarInterno={iniciarLlamadaInterna}
          onChatearInterno={abrirChatInterno}
          onSimularEntrante={() => {
            avisarInteraccionEntrante();
            setEntrante(agenteLlamadaEntrante);
          }}
          onSimularChatEntrante={() => abrirChatInterno(agenteLlamadaEntrante, true)}
          entrantesSimulables={entrantesMock.map((e) => ({ entrante: e, disponible: puedeLlegar(e, cola) }))}
          onSimularEntranteCliente={simularEntrante}
          onSimularConsulta={simularConsulta}
          historial={historial}
        />
        </div>
      ) : (
        <>
          {filaActiva?.porAceptar && entranteActivo ? (
            <ChatEntrantePanel
              chat={entranteActivo}
              consultaDe={filaActiva.consultaDe?.nombre}
              onAceptar={() => aceptarChat(filaActiva.id)}
              onRechazar={() => rechazarChat(filaActiva.id)}
            />
          ) : filaActiva?.consultaDe && entranteActivo ? (
            <ConsultaRecibida
              key={`consulta-${filaActiva.id}`}
              entrante={entranteActivo}
              consulta={filaActiva.consultaDe}
              iniciadaEn={filaActiva.iniciadaEn}
              onFase={(fase) => cambiarConsulta(filaActiva.id, (c) => ({ ...c, fase }))}
              onEscribir={(m) =>
                cambiarConsulta(filaActiva.id, (c) => ({ ...c, mensajes: [...c.mensajes, m], vistos: c.mensajes.length + 1 }))
              }
              onVistos={consultaActivaVista}
              onLeEscribe={(enMs) => leEscribenEnConsulta(filaActiva.id, enMs)}
              onQuedarse={() => {
                // Pasa a ser una interacción suya, con la pantalla de siempre.
                setAvisoConsulta(
                  t("conferencia.recibida.quedoConUsted", {
                    nombre: filaActiva.consultaDe?.nombre ?? "",
                    cliente: entranteActivo.nombre,
                  })
                );
                setCola((cur) => cur.map((f) => (f.id === filaActiva.id ? { ...f, consultaDe: undefined, recibidaDeOtro: true } : f)));
              }}
              onTermina={() => {
                setAvisoConsulta(
                  t(
                    filaActiva.consultaDe?.fase === "conferencia"
                      ? "conferencia.recibida.loSacaron"
                      : "conferencia.recibida.termino",
                    { nombre: filaActiva.consultaDe?.nombre ?? "" }
                  )
                );
                cerrarInteraccion(filaActiva.id);
              }}
              onSalir={() => cerrarInteraccion(filaActiva.id)}
              onChatear={chatearDesdeLlamada}
            />
          ) : (
            <CenterColumn
              key={`centro-${interaccionActivaId}`}
              tipificaciones={tipificaciones}
              tipificacionObligatoria={!entranteActivo?.tipificacionOpcional}
              enEspera={enEspera}
              holdStartedAt={holdStartedAt}
              onToggleEspera={toggleEspera}
              onCerrarInteraccion={() => interaccionActivaId && cerrarInteraccion(interaccionActivaId)}
              entrante={entranteActivo}
              interno={filaActiva?.interno}
              sonando={filaActiva?.sonando}
              nombreInterno={filaActiva?.interno ? filaActiva.numeroCliente : undefined}
              nombreCliente={filaActiva?.numeroCliente}
              conferencia={interaccionActivaId ? conferencias[interaccionActivaId] : undefined}
              onConferencia={guardarConferencia}
              onChatear={chatearDesdeLlamada}
              sinSaludo={filaActiva?.recibidaDeOtro}
              onRespondeLuego={() => interaccionActivaId && respondeLuego(interaccionActivaId)}
              onSimularForzada={filaActiva?.interno ? simularAtencionForzada : undefined}
              onSimularRechazo={
                filaActiva?.sonando ? () => rechazarSaliente(filaActiva.id) : undefined
              }
              pip={pip}
              compartiendo={asesorComparteFilaId !== null && asesorComparteFilaId === interaccionActivaId}
              onAlternarCompartiendo={() =>
                setAsesorComparteFilaId((cur) => (cur === interaccionActivaId ? null : interaccionActivaId))
              }
              clienteComparte={comparteFilaId !== null && comparteFilaId === interaccionActivaId}
              onAlternarClienteComparte={() => interaccionActivaId && alternarClienteComparte(interaccionActivaId)}
              fijado={fijado}
              onFijar={setFijado}
              onSolapaVideoVisible={setSolapaVideoVisible}
              pedidoSolapaVideo={pedidoSolapaVideo}
              pedidoSolapaVideoVisto={pedidoSolapaVideoVisto}
              onPedidoSolapaVideoVisto={setPedidoSolapaVideoVisto}
              finalizada={interaccionActivaId !== null && finalizadas.includes(interaccionActivaId)}
              onFinalizar={() => interaccionActivaId && finalizar(interaccionActivaId)}
              mailSaliente={
                filaActiva?.cuentaSaliente ? { cuenta: filaActiva.cuentaSaliente, para: filaActiva.numeroCliente } : undefined
              }
            />
          )}
          {/* Llamada interna: no hay cliente, así que no se muestra el contexto. */}
          {!filaActiva?.interno && (
            <ContextColumn
              key={`contexto-${interaccionActivaId}`}
              colapsada={contextoColapsada}
              onToggle={() => setContextoColapsada((v) => !v)}
              cliente={
                entranteActivo ? { nombre: entranteActivo.nombre, campania: entranteActivo.campania } : clienteMock
              }
              historial={
                historialPorCliente[entranteActivo ? entranteActivo.claveHistorial : clienteMock.numeroCliente] ?? []
              }
            />
          )}
        </>
      )}

      {avisoChat && avisoChatFilaId !== interaccionActivaId && (
        <ChatEntranteAviso
          chat={avisoChat}
          consultaDe={filaAvisoChat?.consultaDe?.nombre}
          onAceptar={() => aceptarChat(avisoChatFilaId!)}
          onRechazar={() => rechazarChat(avisoChatFilaId!)}
        />
      )}

      {nombreVideo && sigueALaVista && !solapaVideoVisible && !pip.activo && (
        <VentanitaVideo
          enEspera={
            (filaVideo?.id === interaccionActivaId ? enEspera : filaVideo?.retenidaDesde !== undefined) ||
            !!(filaVideo && conferencias[filaVideo.id]?.retenidos.some((x) => x.id === "cliente"))
          }
          nombre={nombreVideo}
          fuente={fuenteALaVista}
          webcall={!filaVideoEsVideo}
          onVolver={volverAlVideo}
        />
      )}

      {/* Chats internos: una ventana flotante por chat, encima del pad. Las
          minimizadas siguen montadas (ocultas) para conservar el hilo. Van por
          debajo de los avisos de entrante (z-50). */}
      {chatsInternos.map((f, i) => (
        <ChatInternoVentana
          key={f.id}
          nombre={f.numeroCliente}
          finalizadoPorElOtro={!!f.finalizadoPorElOtro}
          minimizada={!ventanasChat.includes(f.id)}
          orden={i}
          junto={f.chatJunto}
          capa={30 + ventanasChat.indexOf(f.id)}
          onEnfocar={() => abrirVentanaChat(f.id)}
          onMinimizar={() => minimizarVentanaChat(f.id)}
          onFinalizar={() => quitarChatInterno(f.id)}
          onSimularFinDelOtro={() =>
            setCola((cur) => cur.map((x) => (x.id === f.id ? { ...x, finalizadoPorElOtro: true } : x)))
          }
        />
      ))}

      {entrante && (
        <LlamadaInternaEntrante
          agente={entrante}
          onAtender={atenderEntrante}
          onRechazar={() => setEntrante(null)}
        />
      )}
    </div>
    </div>
  );
}
