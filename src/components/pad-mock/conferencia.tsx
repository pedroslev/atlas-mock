"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  ArrowRightLeft,
  Forward,
  MessagesSquare,
  Search,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { ICONO_TIPO, IconoRol } from "@/components/pad-mock/icono-rol";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { sonarAviso } from "@/lib/pad-mock/sonido-aviso";
import { useIsMac } from "@/lib/pad-mock/use-is-mac";
import { ESTADOS_DIRECTORIO, type AdjuntoChat, type CanalMock, type MensajeChat } from "@/lib/pad-mock/data";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  destinosConferencia,
  alAtender,
  motivoNoElegible,
  puedeChatearCon,
  respuestasConsultaMock,
  type MotivoDestino,
  type DestinoConferencia,
  type TipoDestino,
} from "@/lib/pad-mock/conferencia-data";

// Conferencia y transferencia en Hermes.
//
// Un solo botón, "Transferir o agregar" (en la barra de controles,
// Ctrl/Cmd+Shift+P). El asesor elige primero a quién y después qué hacer:
// "Consultar" (Enter, la principal), "Agregar" (Ctrl/Cmd+Enter) o "Transferir"
// (Ctrl/Cmd+Shift+Enter). A un número externo solo se lo consulta.
// El botón y el modal ofrecen lo que permite la campaña. Con una conferencia
// en curso no se transfiere: el asesor agrega a otro o se retira.
//
// Voz (llamada, interna, webcall, videollamada):
// - Consultar: el cliente sigue hablando con el asesor mientras el tercero no
//   atiende. Cuando atiende, pasa a espera (la misma de la barra) y el
//   asesor habla a solas con el tercero. Termina en Unir, Transferir o
//   Terminar consulta. Mientras, puede alternar entre el cliente y el tercero.
//   Si el tercero no atiende, la consulta se cierra sola con un aviso.
// - Directo: el tercero suena y entra cuando atiende; el cliente sigue con el
//   asesor. Si no atiende, el intento se cancela con un aviso.
//
// Digital (chat, mail): la consulta es una conversación aparte, en la
// ventana del chat interno (ver ConsultaEscrita); el tercero ve el historial y el cliente no se entera. Termina en Sumar a la
// conversación, Transferir o Cerrar consulta. Directo: el tercero entra y el
// cliente lo ve.
//
// Durante la conferencia: lista de participantes con su tiempo, sacar a
// cualquiera, poner en espera a uno solo (la espera de la barra es para todos;
// la de cada uno sigue hasta que se lo retoma), Retirarme (si la campaña permite transferir: retirarse dejando al
// cliente con otro es una transferencia) y, con el botón de siempre, cortar para todos.
//
// MOCK: no hay audio ni otra persona del otro lado. La línea punteada de abajo
// hace que el tercero atienda, no atienda o responda; quién habla es al azar.
// REAL: cada uno es un participante de la misma interacción. El tiempo en
// consulta se registra aparte de la espera; al transferir o retirarse, la
// interacción pasa al destino y cada asesor tipifica su tramo.

export type MedioConferencia = "voz" | "digital";
export type AccionDestino = "consulta" | "agregar" | "transferir";

type Tercero = { destino: DestinoConferencia; estado: "llamando" | "conectado"; desde: number };
type Consulta = {
  destino: DestinoConferencia;
  /** atendio: ya atendió y espera que el asesor le hable (solo voz). */
  estado: "llamando" | "atendio" | "hablando";
  desde: number;
  /** Digital: lo escrito con el consultado. "cliente" es el otro lado. */
  mensajes: MensajeChat[];
  /** Cuántos de esos mensajes ya se vieron. */
  vistos?: number;
};
/** En espera por separado: "cliente" o el id del participante. */
type Retenido = { id: string; desde: number };

/** Lo que sobrevive a cambiar de interacción o ir a Inicio. */
export type ConferenciaGuardada = {
  terceros: Tercero[];
  consulta: Consulta | null;
  retenidos: Retenido[];
  /** Cambios hechos desde afuera (un mensaje que llega sin esta interacción a la
   *  vista): cada uno suma 1, y la pantalla toma la consulta guardada. */
  externa?: number;
};

/** Mensajes del consultado que todavía no se vieron. */
export function consultaSinLeer(c: ConferenciaGuardada | undefined) {
  return c?.consulta?.estado === "hablando" ? Math.max(0, c.consulta.mensajes.length - (c.consulta.vistos ?? 0)) : 0;
}

/** MOCK: suma una respuesta del consultado a una consulta guardada. */
export function conRespuesta(c: ConferenciaGuardada): ConferenciaGuardada {
  if (c.consulta?.estado !== "hablando") return c;
  const { mensajes } = c.consulta;
  const texto = respuestasConsultaMock[mensajes.length % respuestasConsultaMock.length];
  return {
    ...c,
    externa: (c.externa ?? 0) + 1,
    consulta: { ...c.consulta, mensajes: [...mensajes, { autor: "cliente", texto, hora: horaActual() }] },
  };
}

// Qué está pasando, en pocas palabras: en la solapa de la interacción y en su
// fila de "Interacciones en curso".
export function resumirConferencia(
  t: (clave: string, vars?: Record<string, string | number>) => string,
  { consulta, terceros, retenidos }: Pick<ConferenciaGuardada, "consulta" | "terceros" | "retenidos">,
  /** digital: no hay una llamada que suene. corto: sin el nombre, para la lista. */
  { digital = false, corto = false }: { digital?: boolean; corto?: boolean } = {}
) {
  if (consulta) {
    const clave = ({
      llamando: consulta.destino.tipo === "cola" ? "resumenEnCola" : digital ? "resumenEsperando" : "resumenLlamando",
      atendio: "resumenAtendio",
      hablando: "consultaTitulo",
    } as const)[consulta.estado];
    const tono = { llamando: "info", atendio: "success", hablando: "warning" } as const;
    if (corto) {
      const claveCorta = { resumenEnCola: "corto.enCola", resumenEsperando: "corto.esperando", resumenLlamando: "corto.llamando", resumenAtendio: "corto.atendio", consultaTitulo: "enConsulta" }[clave];
      return { texto: t(`conferencia.hermes.${claveCorta}`), tono: tono[consulta.estado] };
    }
    return { texto: t(`conferencia.hermes.${clave}`, { nombre: consulta.destino.nombre }), tono: tono[consulta.estado] };
  }
  // Agregado directo que todavía no atendió: aún no es una conferencia.
  const conectados = terceros.filter((x) => x.estado === "conectado");
  const pendiente = terceros.find((x) => x.estado === "llamando");
  if (pendiente && conectados.length === 0) {
    const enCola = pendiente.destino.tipo === "cola";
    const clave = enCola
      ? corto ? "corto.enCola" : "resumenEnCola"
      : digital
        ? corto ? "corto.esperando" : "resumenEsperando"
        : corto ? "corto.llamando" : "resumenLlamando";
    return { texto: t(`conferencia.hermes.${clave}`, { nombre: pendiente.destino.nombre }), tono: "info" as const };
  }
  // Que haya alguien esperando se ve también desde otra solapa o interacción.
  if (terceros.length > 0 && retenidos.length > 0)
    return {
      texto: t(corto ? "conferencia.hermes.corto.retenidos" : "conferencia.hermes.resumenRetenidos", { n: retenidos.length }),
      tono: "warning" as const,
    };
  if (terceros.length > 0)
    return {
      texto: corto
        ? t("conferencia.hermes.corto.conferencia")
        : t("conferencia.hermes.resumenConferencia", { n: 2 + conectados.length }),
      tono: "success" as const,
    };
  return undefined;
}

export type OpcionSalir = {
  id: string;
  label: string;
  desc: string;
  disabled?: boolean;
  destructiva?: boolean;
  onClick: () => void;
};

/** Rol de un participante: "Asesor", "Asesor de {cola}", "Supervisor"… */
export function rolDestino(t: (clave: string, vars?: Record<string, string | number>) => string, d: DestinoConferencia) {
  return d.cola ? t("conferencia.hermes.rol.agenteDe", { cola: d.cola }) : t(`conferencia.hermes.rol.${d.tipo}`);
}

const horaActual = () => new Date().toLocaleTimeString("es-AR", { hour12: false });

export function useConferencia({
  nombreOtro,
  interno = false,
  medio,
  permiteConferencia,
  permiteTransferencia,
  permiteRetirarse,
  enEspera,
  onToggleEspera,
  onFinalizar,
  guardada,
  onCambio,
  onChatear,
}: {
  /** Con quién es la interacción: el cliente o, en una interna, otro asesor. */
  nombreOtro: string;
  interno?: boolean;
  medio: MedioConferencia;
  /** "Permitir conferencia" de la campaña. En mail, nunca: se consulta o se
   *  transfiere, pero no se agrega a nadie. Sin esto, la consulta no ofrece Unir. */
  permiteConferencia: boolean;
  /** "Permitir transferencia" de la campaña. No aplica a la llamada interna. */
  permiteTransferencia: boolean;
  /** Lo decide el mismo parámetro: retirarse deja al cliente con otro. */
  permiteRetirarse: boolean;
  enEspera: boolean;
  onToggleEspera: () => void;
  onFinalizar?: () => void;
  /** Con qué arranca: lo que había al salir de esta interacción. */
  guardada?: ConferenciaGuardada;
  onCambio?: (c: ConferenciaGuardada) => void;
  /** Abre el chat interno con un compañero, sin salir de la interacción. */
  onChatear?: (nombre: string) => void;
}) {
  const t = useT();
  const [terceros, setTerceros] = useState<Tercero[]>(guardada?.terceros ?? []);
  const [consulta, setConsulta] = useState<Consulta | null>(guardada?.consulta ?? null);
  const [retenidos, setRetenidos] = useState<Retenido[]>(guardada?.retenidos ?? []);
  const [externa, setExterna] = useState(guardada?.externa ?? 0);
  if (guardada && (guardada.externa ?? 0) > externa) {
    setExterna(guardada.externa ?? 0);
    setConsulta(guardada.consulta);
  }
  useEffect(
    () => onCambio?.({ terceros, consulta, retenidos, externa }),
    [onCambio, terceros, consulta, retenidos, externa]
  );
  const [aviso, setAviso] = useState<string | null>(null);
  const [dialogAbierto, setDialogAbierto] = useState(false);
  const enConferencia = terceros.length > 0;
  // En una conferencia no se transfiere: para dejar al cliente con los demás
  // está Retirarme.
  const puedeTransferir = permiteTransferencia && !enConferencia;
  const [respuestas, setRespuestas] = useState(0);

  // Cliente y asesor + terceros (y el de la consulta, que ocupa lugar).
  const ocupados = 2 + terceros.length + (consulta ? 1 : 0);

  function ponerEnEspera(v: boolean) {
    if (medio !== "voz") return;
    if (v !== enEspera) onToggleEspera();
  }

  function elegir(destino: DestinoConferencia, accion: AccionDestino) {
    setDialogAbierto(false);
    setAviso(null);
    if (accion === "consulta") {
      setConsulta({ destino, estado: "llamando", desde: Date.now(), mensajes: [] });
      return;
    }
    if (accion === "transferir") {
      if (!puedeTransferir) return;
      // Transferencia sin consultar (ciega): el cliente pasa al destino y el
      // asesor sale a tipificar su tramo.
      setTerceros([]);
      ponerEnEspera(false);
      setAviso(t("conferencia.hermes.transferirConfirma", { nombre: destino.nombre }));
      onFinalizar?.();
      return;
    }
    // También en un chat: entra recién cuando acepta.
    setTerceros((cur) => [...cur, { destino, estado: "llamando", desde: Date.now() }]);
  }

  function simularAtiende() {
    if (consulta?.estado === "llamando") {
      // El cliente sigue con el asesor: quien atendió espera a que le hable, así
      // puede avisarle antes de dejarlo en espera. Si ya estaba en espera, o en
      // un chat, la consulta empieza en el momento.
      const destino = alAtender(consulta.destino);
      const empieza = medio === "digital" || enEspera;
      setConsulta({ ...consulta, destino, estado: empieza ? "hablando" : "atendio", desde: Date.now() });
      if (!empieza) setAviso(t("conferencia.hermes.avisoAtendio", { nombre: destino.nombre }));
      if (medio === "digital") setAviso(t("conferencia.hermes.avisoAcepto", { nombre: destino.nombre }));
      sonarAviso();
      return;
    }
    const pendiente = terceros.find((x) => x.estado === "llamando");
    if (!pendiente) return;
    const destino = alAtender(pendiente.destino);
    setTerceros((cur) =>
      cur.map((x) => (x === pendiente ? { destino, estado: "conectado", desde: Date.now() } : x))
    );
    setAviso(
      t(medio === "voz" ? "conferencia.hermes.sumadoLlamada" : "conferencia.hermes.sumado", { nombre: destino.nombre })
    );
    sonarAviso();
  }

  function simularNoAtiende() {
    if (consulta?.estado === "llamando") {
      setConsulta(null);
      setAviso(
        t(medio === "voz" ? "conferencia.hermes.consultaNoAtendio" : "conferencia.hermes.consultaRechazada", {
          nombre: consulta.destino.nombre,
        })
      );
      return;
    }
    const pendiente = terceros.find((x) => x.estado === "llamando");
    if (!pendiente) return;
    setTerceros((cur) => cur.filter((x) => x !== pendiente));
    setAviso(
      t(medio === "voz" ? "conferencia.hermes.directoNoAtendio" : "conferencia.hermes.directoRechazo", {
        nombre: pendiente.destino.nombre,
      })
    );
  }

  function simularResponde() {
    if (!consulta || consulta.estado !== "hablando") return;
    const texto = respuestasConsultaMock[respuestas % respuestasConsultaMock.length];
    setRespuestas((n) => n + 1);
    setConsulta({ ...consulta, mensajes: [...consulta.mensajes, { autor: "cliente", texto, hora: horaActual() }] });
  }

  function marcarConsultaVista() {
    setConsulta((cur) => cur && { ...cur, vistos: cur.mensajes.length });
  }

  function enviarConsulta(texto: string, adjuntos: AdjuntoChat[]) {
    setConsulta(
      (cur) =>
        cur && {
          ...cur,
          mensajes: [
            ...cur.mensajes,
            { autor: "agente", texto, hora: horaActual(), adjuntos: adjuntos.length > 0 ? adjuntos : undefined },
          ],
        }
    );
  }

  // Voz: cambia con quién se habla sin terminar la consulta. Es la misma espera
  // de la barra: en espera el cliente, se habla con el consultado; sin espera,
  // con el cliente (y el consultado espera).
  function alternar() {
    if (!consulta || consulta.estado === "llamando") return;
    if (consulta.estado === "atendio") {
      // Empieza la consulta: recién ahora el cliente pasa a espera.
      setConsulta({ ...consulta, estado: "hablando", desde: Date.now() });
      setAviso(null);
      ponerEnEspera(true);
      return;
    }
    onToggleEspera();
  }

  function unir() {
    if (!consulta) return;
    setTerceros((cur) => [...cur, { destino: consulta.destino, estado: "conectado", desde: Date.now() }]);
    if (medio === "digital") setAviso(t("conferencia.hermes.sumado", { nombre: consulta.destino.nombre }));
    setConsulta(null);
    ponerEnEspera(false);
  }

  function transferir() {
    if (!consulta) return;
    const nombre = consulta.destino.nombre;
    setConsulta(null);
    setTerceros([]);
    ponerEnEspera(false);
    setAviso(t("conferencia.hermes.transferirConfirma", { nombre }));
    onFinalizar?.();
  }

  function volverConCliente() {
    // Si la consulta no había empezado, la espera no es suya: queda como estaba.
    if (consulta?.estado === "hablando") ponerEnEspera(false);
    setConsulta(null);
  }

  // Espera de un solo participante. Con él en espera, el asesor habla con los
  // demás sin que escuche ni lo escuchen.
  function alternarEspera(id: string) {
    setRetenidos((cur) => (cur.some((x) => x.id === id) ? cur.filter((x) => x.id !== id) : [...cur, { id, desde: Date.now() }]));
  }

  function sacar(tercero: Tercero) {
    const quedan = terceros.filter((x) => x !== tercero);
    setTerceros(quedan);
    const clienteRetenido = retenidos.some((x) => x.id === "cliente");
    if (quedan.length > 0) {
      setRetenidos((cur) => cur.filter((x) => x.id !== tercero.destino.id));
    } else {
      // Vuelve a ser una llamada de dos: si el cliente esperaba, sigue en la
      // espera de siempre.
      setRetenidos([]);
      if (clienteRetenido) ponerEnEspera(true);
    }
    if (tercero.estado === "llamando") {
      setAviso(t("conferencia.hermes.agregarCancelado", { nombre: tercero.destino.nombre }));
      return;
    }
    setAviso(
      medio === "digital"
        ? t("conferencia.hermes.salio", { nombre: tercero.destino.nombre })
        : t("conferencia.hermes.sacado", { nombre: tercero.destino.nombre })
    );
  }

  const conectados = terceros.filter((x) => x.estado === "conectado");
  // Retirarse deja al cliente con otro: es una transferencia. La decide
  // "Permitir transferencia", también si queda con un número externo. Sin ese
  // permiso, el asesor sigue en la conferencia o corta para todos.
  const motivoNoRetirarse = permiteRetirarse ? undefined : t("conferencia.hermes.retirarmeNoTransferencia");

  function retirarme() {
    if (motivoNoRetirarse || conectados.length === 0) return;
    setTerceros([]);
    // Nadie queda en espera: ya no habría quién lo retome.
    setRetenidos([]);
    ponerEnEspera(false);
    setAviso(t("conferencia.hermes.retirado"));
    onFinalizar?.();
  }

  function cortarTodo() {
    setConsulta(null);
    setTerceros([]);
    setRetenidos([]);
    setAviso(null);
    ponerEnEspera(false);
    onFinalizar?.();
  }

  // Con más de una persona, "Cortar" es ambiguo: puede ser irse o terminar la
  // llamada del cliente. El botón rojo abre estas opciones en lugar de cortar.
  const alSalir: OpcionSalir[] | undefined =
    consulta || conectados.length > 0
      ? [
          consulta
            ? {
                id: "consulta",
                label:
                  consulta.estado === "llamando"
                    ? t("conferencia.hermes.cancelarConsulta")
                    : t("conferencia.hermes.terminarConsulta"),
                desc: t(medio === "voz" ? "conferencia.hermes.terminarConsultaMenu" : "conferencia.hermes.terminarConsultaMenuDigital", { nombre: consulta.destino.nombre }),
                onClick: volverConCliente,
              }
            : {
                id: "retirarme",
                label: t("conferencia.hermes.retirarme"),
                desc: motivoNoRetirarse ?? t("conferencia.hermes.retirarmeDesc"),
                disabled: !!motivoNoRetirarse,
                onClick: retirarme,
              },
          {
            id: "todo",
            label: t(medio === "voz" ? "conferencia.hermes.cortarTodo" : "conferencia.hermes.finalizarTodo"),
            desc: t("conferencia.hermes.cortarTodoDesc"),
            destructiva: true,
            onClick: cortarTodo,
          },
        ]
      : undefined;

  const resumen = resumirConferencia(t, { consulta, terceros, retenidos }, { digital: medio === "digital" });

  // A quién se pasa a hablar al cambiar en una consulta. Con el rol: en el video
  // o en un chat no hay un recuadro al lado que aclare si es cliente o asesor.
  const destinoConsulta = consulta?.destino;
  const hablarCon =
    !consulta || consulta.estado === "llamando" || medio !== "voz" || !destinoConsulta
      ? undefined
      : enEspera && enConferencia
        ? { texto: t("conferencia.hermes.hablarConTodos"), rol: undefined, tipo: undefined }
        : enEspera
          ? interno
            ? {
                texto: t("conferencia.hermes.hablarCon", { nombre: nombreOtro }),
                rol: t("conferencia.hermes.rol.agente"),
                tipo: "agente" as const,
              }
            : // Cliente hay uno solo: se lo nombra por lo que es.
              { texto: t("conferencia.hermes.hablarConCliente"), rol: undefined, tipo: undefined }
          : {
              texto: t("conferencia.hermes.hablarCon", { nombre: destinoConsulta.nombre }),
              rol: rolDestino(t, destinoConsulta),
              tipo: destinoConsulta.tipo,
            };

  // Hablar por escrito sin que el cliente vea: en la consulta y en la conferencia.
  const chatearCon = (d: DestinoConferencia) =>
    onChatear && puedeChatearCon(d) ? () => onChatear(d.nombre) : undefined;

  // El chat del cliente en una consulta o conferencia: quién se sumó (lee y
  // escribe) y quién solo lo lee. Un número externo tiene solo audio.
  const enElChat = {
    escriben: conectados.filter((x) => x.destino.tipo !== "numero").map((x) => x.destino.nombre),
    lee:
      consulta && consulta.estado !== "llamando" && consulta.destino.tipo !== "numero" ? consulta.destino.nombre : undefined,
  };

  const motivoNoAbrir = consulta ? t("conferencia.hermes.abrirDeshabilitadoConsulta") : undefined;
  // El botón y el título del modal dicen lo que se puede hacer.
  const etiqueta = t(
    !puedeTransferir
      ? "conferencia.hermes.sumar"
      : permiteConferencia
        ? "conferencia.hermes.transferirOAgregar"
        : "conferencia.hermes.transferirBoton"
  );

  return {
    medio,
    enEspera,
    permiteConferencia,
    puedeTransferir,
    enConferencia,
    hayConectados: conectados.length > 0,
    hablarCon,
    chatearCon,
    enElChat,
    etiqueta,
    terceros,
    retenidos,
    alternarEspera,
    consulta,
    aviso,
    setAviso,
    dialogAbierto,
    setDialogAbierto,
    ocupados,
    motivoNoAbrir,
    elegir,
    simularAtiende,
    simularNoAtiende,
    simularResponde,
    enviarConsulta,
    marcarConsultaVista,
    alternar,
    unir,
    transferir,
    volverConCliente,
    sacar,
    // Con la consulta en curso, los atajos de la barra terminan la consulta en
    // lugar de abrir el modal: agregar al consultado, o transferirle.
    atajoUnir: consulta?.estado === "hablando" && permiteConferencia ? unir : undefined,
    atajoTransferir: consulta?.estado === "hablando" && puedeTransferir ? transferir : undefined,
    alSalir,
    resumen,
  };
}

export type ConferenciaState = ReturnType<typeof useConferencia>;

// ---------------------------------------------------------------------------
// Modal "Transferir o agregar"
// ---------------------------------------------------------------------------
//
// Pensado para usarse con el teclado:
// - Se abre con Ctrl/Cmd+Shift+P (desde la barra de controles) y el foco
//   queda en el buscador.
// - ↑ ↓ eligen; Enter consulta; Ctrl/Cmd+Enter agrega; Ctrl/Cmd+Shift+Enter
//   transfiere; Esc cierra. A un número externo solo se lo consulta.
// - Si lo escrito es un número (solo en
//   voz), aparece primero "Llamar al <número>".
//
// Estados: cada asesor y supervisor muestra su estado en un chip, y la lista
// se ordena por estado (ver ordenarPorEstado en conferencia-data.ts). La regla de quién se puede elegir es la
// misma para consultar, agregar y transferir: ver motivoNoElegible en
// conferencia-data.ts. Lo que no se puede elegir se ve grisado, con el motivo.
//
// Cada acción es un botón y solo aparece cuando se puede usar. Transferir va
// separado, a la izquierda: es la única que deja al asesor sin el cliente.

export function SumarAlguienDialog({
  conf,
  yaEnLlamada,
  canal,
}: {
  conf: ConferenciaState;
  /** Canal de la interacción: las colas se filtran por él. Sin canal (llamada
   *  interna), no hay colas. */
  canal?: CanalMock;
  /** Llamada interna: el asesor con el que ya se habla no se ofrece. */
  yaEnLlamada?: string;
}) {
  const t = useT();
  const isMac = useIsMac();
  const mod = isMac ? "⌘" : "Ctrl";
  const { medio } = conf;
  const [busqueda, setBusqueda] = useState("");
  const [indice, setIndice] = useState(0);

  const yaEstan = new Set(conf.terceros.map((x) => x.destino.id));
  const q = busqueda.trim().toLowerCase();
  const digitos = busqueda.replace(/\D/g, "");
  const permiteNumero = medio === "voz";
  const esNumero = permiteNumero && digitos.length >= 6 && /^[\d+\s()-]+$/.test(busqueda.trim());

  // Lista plana y en orden, para moverse con las flechas.
  const opciones = useMemo(() => {
    const lista = destinosConferencia(canal).filter(
      (d) => !yaEstan.has(d.id) && d.nombre !== yaEnLlamada && (!q || d.nombre.toLowerCase().includes(q))
    );
    const numero: DestinoConferencia[] = esNumero
      ? [{ id: `num-${digitos}`, nombre: busqueda.trim(), tipo: "numero" }]
      : [];
    return [...numero, ...lista];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, esNumero, digitos, conf.terceros, yaEnLlamada, canal]);

  const elegido = opciones[Math.min(indice, opciones.length - 1)];
  // A un número externo siempre se lo consulta primero.
  const directoPermitido = elegido?.tipo !== "numero";

  // Deja a la vista al elegido solo cuando cambia (flechas o búsqueda). Esta
  // columna se vuelve a dibujar cada segundo por el reloj de la llamada: si se
  // hiciera en cada dibujo, la lista volvería sola al elegido al desplazarla.
  const elegidoId = elegido?.id;
  useEffect(() => {
    if (conf.dialogAbierto && elegidoId) {
      document.getElementById(`ap-${elegidoId}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [conf.dialogAbierto, elegidoId]);

  // Regla del destino: la misma para los dos botones y para las dos formas.
  const textoMotivo = (m: MotivoDestino) =>
    t(`conferencia.hermes.motivo.${m.clave}`, "estado" in m ? { estado: m.estado } : undefined);
  const bloqueo = elegido ? motivoNoElegible(elegido) : undefined;
  const alerta = bloqueo ? textoMotivo(bloqueo) : null;
  const puedeElegirse = !!elegido && !bloqueo;
  const ofrece: Record<AccionDestino, boolean> = {
    consulta: true,
    agregar: directoPermitido && conf.permiteConferencia,
    transferir: directoPermitido && conf.puedeTransferir,
  };

  function cerrar(open: boolean) {
    conf.setDialogAbierto(open);
    if (!open) {
      setBusqueda("");
      setIndice(0);
    }
  }

  function confirmar(accion: AccionDestino) {
    if (!elegido || !puedeElegirse || !ofrece[accion]) return;
    conf.elegir(elegido, accion);
    setBusqueda("");
    setIndice(0);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndice((i) => Math.min(i + 1, Math.max(0, opciones.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndice((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      confirmar(e.ctrlKey || e.metaKey ? (e.shiftKey ? "transferir" : "agregar") : "consulta");
    }
  }

  let grupoAnterior: TipoDestino | null = null;
  const tituloGrupo: Record<TipoDestino, string> = {
    numero: t("conferencia.hermes.grupo.numero"),
    agente: t("conferencia.hermes.grupo.agentes"),
    supervisor: t("conferencia.hermes.grupo.supervisores"),
    cola: t("conferencia.hermes.grupo.colas"),
  };

  return (
    <Dialog open={conf.dialogAbierto} onOpenChange={cerrar}>
      <DialogContent className="gap-3 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{conf.etiqueta}</DialogTitle>
          <DialogDescription>
            {permiteNumero ? t("conferencia.hermes.dialogDesc") : t("conferencia.hermes.dialogDescSinNumero")}
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setIndice(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={permiteNumero ? t("conferencia.hermes.buscarConNumero") : t("conferencia.hermes.buscar")}
            className="pl-8"
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls="agregar-participante-lista"
            aria-activedescendant={elegido ? `ap-${elegido.id}` : undefined}
          />
        </div>

        <div id="agregar-participante-lista" role="listbox" className="flex max-h-64 flex-col overflow-y-auto pr-1">
          {opciones.length === 0 && (
            <p className="px-1 py-4 text-center text-sm text-muted-foreground">{t("conferencia.hermes.sinResultados")}</p>
          )}
          {opciones.map((d, i) => {
            const cabecera = d.tipo !== grupoAnterior ? tituloGrupo[d.tipo] : null;
            grupoAnterior = d.tipo;
            const Icono = ICONO_TIPO[d.tipo];
            const sel = elegido?.id === d.id;
            const est = d.estadoId ? ESTADOS_DIRECTORIO[d.estadoId] : undefined;
            const noElegible = !!motivoNoElegible(d);
            return (
              <div key={d.id}>
                {cabecera && <p className="px-1 pt-2 pb-1 text-xs font-medium text-muted-foreground">{cabecera}</p>}
                <button
                  id={`ap-${d.id}`}
                  type="button"
                  role="option"
                  aria-selected={sel}
                  tabIndex={-1}
                  onClick={() => setIndice(i)}
                  onDoubleClick={() => {
                    setIndice(i);
                    if (!noElegible) conf.elegir(d, "consulta");
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors",
                    sel ? "bg-primary/10 ring-1 ring-primary/40" : "hover:bg-muted/60",
                    noElegible && "text-muted-foreground"
                  )}
                >
                  <Icono className="size-4 shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate">
                    {d.tipo === "numero" ? t("conferencia.hermes.llamarNumero", { numero: d.nombre }) : d.nombre}
                  </span>
                  {est && (
                    <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                      <span className={cn("size-2 rounded-full", est.dotClass)} />
                      {est.nombre}
                    </span>
                  )}
                  {d.tipo === "cola" && (
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {t("conferencia.hermes.esperaEnCola", { n: d.enEspera ?? 0 })}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {alerta && (
          <p className="rounded-md bg-warning/15 px-2.5 py-1.5 text-xs text-[color-mix(in_oklab,var(--warning),black_45%)] dark:text-warning">
            {alerta}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> {t("conferencia.hermes.atajoElegir")}
          </span>
          <span className="flex items-center gap-1">
            <Kbd>Enter</Kbd> {t("conferencia.hermes.atajoConsultar")}
          </span>
          {ofrece.agregar && (
            <span className="flex items-center gap-1">
              <KbdGroup>
                <Kbd>{mod}</Kbd>
                <Kbd>Enter</Kbd>
              </KbdGroup>{" "}
              {t("conferencia.hermes.atajoAgregar")}
            </span>
          )}
          {ofrece.transferir && (
            <span className="flex items-center gap-1">
              <KbdGroup>
                <Kbd>{mod}</Kbd>
                <Kbd>⇧</Kbd>
                <Kbd>Enter</Kbd>
              </KbdGroup>{" "}
              {t("conferencia.hermes.atajoTransferir")}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Kbd>Esc</Kbd> {t("conferencia.hermes.atajoCerrar")}
          </span>
        </div>

        <DialogFooter>
          {ofrece.transferir && (
            <ActionTooltip side="top" label={t("conferencia.hermes.accion.transferirDesc")}>
              <Button variant="outline" className="sm:mr-auto" disabled={!puedeElegirse} onClick={() => confirmar("transferir")}>
                <Forward className="size-4" />
                {t("conferencia.hermes.transferir")}
              </Button>
            </ActionTooltip>
          )}
          {ofrece.agregar && (
            <ActionTooltip side="top" label={t("conferencia.hermes.accion.agregarDesc")}>
              <Button variant="outline" disabled={!puedeElegirse} onClick={() => confirmar("agregar")}>
                {t("conferencia.hermes.agregar")}
              </Button>
            </ActionTooltip>
          )}
          <ActionTooltip side="top" label={t("conferencia.hermes.accion.consultarDesc")}>
            <Button disabled={!puedeElegirse} onClick={() => confirmar("consulta")}>
              {t("conferencia.hermes.confirmarConsultar")}
            </Button>
          </ActionTooltip>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Panel de consulta y conferencia (arriba de la barra de controles)
// ---------------------------------------------------------------------------

// Pasar a hablar con quien espera, sin terminar la consulta. Cuando recién
// atendieron es lo principal: la consulta empieza al tocarlo.
export function CambiarConQuien({ conf }: { conf: ConferenciaState }) {
  const { consulta, hablarCon } = conf;
  if (!consulta || !hablarCon) return null;
  return (
    <Button size="sm" variant={consulta.estado === "atendio" ? "default" : "outline"} onClick={conf.alternar} className="w-fit">
      <ArrowRightLeft className="size-3.5" />
      {hablarCon.texto}
      {hablarCon.rol && (
        <span className="flex items-center gap-1 rounded bg-current/10 px-1.5 py-0.5 text-xs">
          {hablarCon.tipo && <IconoRol tipo={hablarCon.tipo} atendio className="size-3" />}
          {hablarCon.rol}
        </span>
      )}
    </Button>
  );
}

// Salidas de la consulta. Unir va primero y resaltada; si la campaña no
// permite conferencia, Transferir. En una conferencia no se transfiere. Terminar corta con el consultado y retoma al cliente.
export function AccionesConsulta({
  conf,
  nombreCliente,
  conCambio = false,
}: {
  conf: ConferenciaState;
  nombreCliente: string;
  /** Suma "Hablar con…", cuando no está junto a los recuadros. */
  conCambio?: boolean;
}) {
  const t = useT();
  const isMac = useIsMac();
  const { consulta, medio } = conf;
  if (!consulta) return null;
  const hablando = consulta.estado === "hablando";
  const salidas = ["unir", "transferir"].filter((x) => (x === "unir" ? conf.permiteConferencia : conf.puedeTransferir));
  // Mismos atajos que en la barra: agregar a la llamada y transferir. En la
  // franja de abajo, solo si entran sin pasar a otro renglón.
  const atajo = (x: string) => (
    <KbdGroup className={cn("ml-0.5 opacity-80", conCambio && "hidden @4xl:inline-flex")}>
      <Kbd>{isMac ? "⌘⇧" : "Ctrl ⇧"}</Kbd>
      <Kbd>{x === "unir" ? "P" : "X"}</Kbd>
    </KbdGroup>
  );
  const terminar = consulta.estado !== "llamando" ? t("conferencia.hermes.terminarConsulta") : t("conferencia.hermes.cancelarConsulta");
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {conCambio && <CambiarConQuien conf={conf} />}
      {hablando &&
        salidas.map((x, i) => (
          <Button
            key={x}
            size="sm"
            variant={i === 0 ? "default" : "outline"}
            onClick={x === "unir" ? conf.unir : conf.transferir}
          >
            {x === "unir" ? <Users className="size-3.5" /> : <Forward className="size-3.5" />}
            {x === "transferir"
              ? t("conferencia.hermes.transferir")
              : medio === "voz"
                ? t("conferencia.hermes.unir")
                : t("conferencia.hermes.unirDigital")}
            {atajo(x)}
          </Button>
        ))}
      <ActionTooltip
        side="top"
        label={
          medio === "voz" && hablando
            ? t("conferencia.hermes.terminarConsultaDesc", {
                nombre: consulta.destino.nombre,
                cliente: nombreCliente,
              })
            : terminar
        }
      >
        <Button size="sm" variant="outline" onClick={conf.volverConCliente}>
          <X className="size-3.5" />
          {terminar}
        </Button>
      </ActionTooltip>
    </div>
  );
}

// Arriba de la barra de controles, cuando el centro está ocupado por otra cosa
// (la conversación, el video): participantes y acciones. Con los recuadros en
// el centro no hace falta, y en las páginas externas (CRM) tampoco: ahí alcanza
// con lo que dice la solapa de la interacción. Los avisos se ven siempre.
export function ConferenciaPanel({
  conf,
  nombreCliente,
  finalizada,
  detalle,
  simulador,
  verConsulta,
  onRespondeLuego,
  children,
}: {
  conf: ConferenciaState;
  nombreCliente: string;
  finalizada: boolean;
  /** Muestra participantes y acciones. */
  detalle: boolean;
  /** Solo para probar el mock: la línea que hace actuar al tercero. */
  simulador: boolean;
  /** Digital: abre la conversación con el consultado cuando no está a la vista. */
  verConsulta?: ReactNode;
  /** Solo para probar el mock: que responda dentro de unos segundos. */
  onRespondeLuego?: () => void;
  children?: ReactNode;
}) {
  const t = useT();
  const { consulta, terceros, medio } = conf;
  const activo = !finalizada && (!!consulta || terceros.length > 0);

  const pendienteDirecto = terceros.some((x) => x.estado === "llamando");
  const hablando = consulta?.estado === "hablando";
  const simula =
    activo && simulador && (consulta?.estado === "llamando" || pendienteDirecto || (medio === "digital" && hablando));

  // La línea para probar el mock va aparte: no es parte de la pantalla.
  const linea = simula && (
    <div className="flex shrink-0 items-center gap-3 border-t border-dashed border-border px-4 py-1.5 text-xs text-muted-foreground">
      {t("conferencia.simular.titulo")}
      {!(medio === "digital" && hablando) && (
        <>
          <button type="button" onClick={conf.simularAtiende} className="underline-offset-2 hover:text-foreground hover:underline">
            {t("conferencia.simular.atiende")}
          </button>
          <button type="button" onClick={conf.simularNoAtiende} className="underline-offset-2 hover:text-foreground hover:underline">
            {t("conferencia.simular.noAtiende")}
          </button>
        </>
      )}
      {medio === "digital" && hablando && (
        <button type="button" onClick={conf.simularResponde} className="underline-offset-2 hover:text-foreground hover:underline">
          {t("conferencia.simular.responde")}
        </button>
      )}
      {medio === "digital" && hablando && onRespondeLuego && (
        <button type="button" onClick={onRespondeLuego} className="underline-offset-2 hover:text-foreground hover:underline">
          {t("conferencia.simular.respondeLuego")}
        </button>
      )}
    </div>
  );

  if (!(activo && detalle) || !(children || consulta || medio === "digital")) return linea || null;

  return (
    <>
    <div className="@container flex shrink-0 flex-col gap-2 border-t border-border bg-muted/30 px-4 py-2.5">
      {children}

      {consulta && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* En voz ya lo dice la solapa; en digital encabeza la charla aparte. */}
          {medio === "digital" && <p className="min-w-0 truncate text-sm font-medium">{conf.resumen?.texto}</p>}
          <div className="flex flex-wrap items-center gap-2">
            {verConsulta}
            <AccionesConsulta conf={conf} nombreCliente={nombreCliente} conCambio />
          </div>
        </div>
      )}

      {/* Digital: no hay audio. Los participantes van en una línea y la
          consulta es una conversación aparte: ver ConsultaEscrita. */}
      {medio === "digital" && !consulta && (
        <ul className="flex flex-wrap gap-1.5">
          {[
            { id: "usted", nombre: t("conferencia.hermes.tu"), tipo: "usted" as const, tercero: undefined },
            { id: "cliente", nombre: nombreCliente, tipo: "cliente" as const, tercero: undefined },
            ...terceros.map((x) => ({ id: x.destino.id, nombre: x.destino.nombre, tipo: x.destino.tipo, tercero: x })),
          ].map((p) => (
            <li key={p.id} className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm">
              <IconoRol tipo={p.tipo} atendio={p.tercero?.estado === "conectado"} className="size-3.5 text-primary" />
              <span className="max-w-44 truncate">{p.nombre}</span>
              {p.tercero?.estado === "llamando" && (
                <span className="text-xs text-muted-foreground">
                  {t(p.tercero.destino.tipo === "cola" ? "conferencia.hermes.enCola" : "conferencia.hermes.esperando")}
                </span>
              )}
              {p.tercero?.estado === "conectado" && conf.chatearCon(p.tercero.destino) && (
                <ActionTooltip label={t("conferencia.hermes.chatearCon", { nombre: p.nombre })}>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="-mr-1.5 size-6"
                    aria-label={t("conferencia.hermes.chatearCon", { nombre: p.nombre })}
                    onClick={conf.chatearCon(p.tercero.destino)}
                  >
                    <MessagesSquare className="size-3.5" />
                  </Button>
                </ActionTooltip>
              )}
              {p.tercero && (
                <ActionTooltip label={t("conferencia.hermes.sacarA", { nombre: p.nombre })}>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="-mr-1.5 size-6"
                    aria-label={t("conferencia.hermes.sacarA", { nombre: p.nombre })}
                    onClick={() => p.tercero && conf.sacar(p.tercero)}
                  >
                    <X className="size-3.5" />
                  </Button>
                </ActionTooltip>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
    {linea}
    </>
  );
}

// Algo que acaba de pasar ("… no atendió"): flota sobre la pantalla y se va
// solo. No ocupa un lugar fijo. Va arriba: abajo taparía lo que se escribe.
export function AvisoConferencia({ conf, aLaVista }: { conf: ConferenciaState; aLaVista: boolean }) {
  // Que atendieron ya se ve en la pantalla de la interacción: el aviso es para
  // quien está en otra solapa.
  const oculto = aLaVista && conf.consulta?.estado === "atendio";
  return <AvisoFlotante aviso={conf.aviso} oculto={oculto} onCerrar={() => conf.setAviso(null)} />;
}

export function AvisoFlotante({
  aviso,
  oculto = false,
  onCerrar,
}: {
  aviso: string | null;
  oculto?: boolean;
  onCerrar: () => void;
}) {
  const t = useT();
  const cerrarRef = useRef(onCerrar);
  useEffect(() => {
    cerrarRef.current = onCerrar;
  });
  useEffect(() => {
    if (!aviso) return;
    const id = window.setTimeout(() => cerrarRef.current(), 6000);
    return () => window.clearTimeout(id);
  }, [aviso]);
  return (
    <div className="pointer-events-none absolute inset-x-4 top-19 z-20 flex justify-center" role="status">
      {aviso && !oculto && (
        <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-lg border border-border bg-popover py-2 pr-2 pl-3.5 text-sm text-popover-foreground shadow-lg">
          {aviso}
          <button
            type="button"
            aria-label={t("conferencia.hermes.cerrarAviso")}
            onClick={onCerrar}
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
