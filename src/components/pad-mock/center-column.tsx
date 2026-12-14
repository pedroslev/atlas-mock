"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Headset, Link2, Mail, MessageSquareText, MessagesSquare, MonitorUp, Phone, Video } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Kbd } from "@/components/ui/kbd";
import { ConversationPanel, formatoTamano, type AdjuntoExterno } from "@/components/pad-mock/conversation-panel";
import { ExternalPagePanel } from "@/components/pad-mock/external-page-panel";
import { InteractionControls } from "@/components/pad-mock/call-controls";
import {
  AvisoConferencia,
  ConferenciaPanel,
  SumarAlguienDialog,
  useConferencia,
  type ConferenciaGuardada,
} from "@/components/pad-mock/conferencia";
import { Button } from "@/components/ui/button";
import { IconoRol } from "@/components/pad-mock/icono-rol";
import { ChatInternoVentana } from "@/components/pad-mock/chat-interno-panel";
import { ConsultaEscrita, type VistaConsulta } from "@/components/pad-mock/consulta-escrita";
import { ConferenciaRecuadros, useParticipantes } from "@/components/pad-mock/conferencia-recuadros";
import { controlesCampaniaMock } from "@/lib/pad-mock/conferencia-data";
import { IndicadorHabla, useQuienHabla } from "@/components/pad-mock/vumetro";
import { PantallaClientePanel, VideoPanel, capturarCliente, type FuenteVideo } from "@/components/pad-mock/video-panel";
import {
  FIRMA_MAIL_EJEMPLO,
  paginasExternas,
  type CuentaSaliente,
  type DatosMail,
  type InteraccionEntrante,
  type PaginaExterna,
  type Tipificacion,
} from "@/lib/pad-mock/data";
import { ConversacionMail } from "@/components/pad-mock/conversacion-mail";
import { ALTO_CABECERA_COLUMNA } from "@/lib/pad-mock/layout";
import { useT } from "@/lib/i18n";
import { useIsMac } from "@/lib/pad-mock/use-is-mac";
import { useNow, formatDuration } from "@/lib/pad-mock/use-now";
import { cn } from "@/lib/utils";

// A pedido: por ahora el ícono de las páginas externas no es configurable
// por ítem — todas comparten este mismo genérico (mismo criterio que
// left-nav.tsx para accesos rápidos).
const ICONO_PAGINA_EXTERNA = Link2;
const SIN_PAGINAS: PaginaExterna[] = [];

// Brief §4 — el centro nunca se colapsa. Solapa fija (no se cierra) — dice
// "Llamada" con ícono de teléfono, "Conversación" en un chat o "Webcall" con
// ícono de auricular. Las
// demás son páginas externas configurables, embebidas o "pestaña aparte"
// (§4.2). w-full en TabsList para que la línea de abajo llegue hasta el
// borde con la columna de contexto, no solo hasta donde terminan las
// solapas. min-w-0 en el contenedor y en Tabs: sin esto, la columna no se
// achica cuando el contexto crece y el layout se rompe.
//
// El cronómetro de la interacción vive ACÁ (antes en InteractionControls) y
// se muestra al lado del título de la solapa fija — a pedido, sacado de la
// barra de controles de abajo.
//
// InteractionControls vive FUERA del Tabs (a pedido: la barra de controles
// de la interacción queda visible siempre, no solo en la solapa Llamada).
//
// Ctrl/Cmd+Alt+N salta a la solapa N (1 = Llamada, 2… = cada integración) —
// mismo "número = posición" que Alt+N en la cola, con un modificador extra
// para no chocar con ese atajo ni con nada del navegador.
//
// Videollamada: la solapa fija es "Video" y, si la cuenta suma chat, hay una
// segunda solapa fija "Chat" (Ctrl/Cmd+Alt+2; las páginas externas corren un
// lugar). Webcall: mientras el cliente comparte su pantalla, con chat la
// segunda solapa fija es "Pantalla del cliente"; sin chat, la pantalla va
// en la primera. El chat queda montado al cambiar de solapa, para no perder lo que
// se estaba escribiendo. La captura de imagen vive acá porque la usan la
// barra de controles, la solapa del video y la del chat. Quién comparte su
// pantalla (el asesor o el cliente, también en el chat), el
// Picture-in-Picture y la ventanita del video viven en pad-mock-shell.tsx,
// porque siguen al cambiar de interacción, en Inicio o en un acceso rápido:
// por eso esta columna avisa si la solapa Video está a la vista
// (onSolapaVideoVisible) y vuelve a ella cuando se lo piden (pedidoSolapaVideo).
//
// Llamada interna (interno): sin páginas externas (CRM, tickets, etc.) — no
// hay cliente sobre el que trabajar.
export function CenterColumn({
  tipificaciones,
  tipificacionObligatoria = true,
  enEspera,
  holdStartedAt,
  onToggleEspera,
  onCerrarInteraccion,
  entrante,
  interno = false,
  sonando = false,
  nombreInterno,
  onSimularForzada,
  onSimularRechazo,
  pip,
  onSolapaVideoVisible,
  pedidoSolapaVideo = 0,
  pedidoSolapaVideoVisto = 0,
  onPedidoSolapaVideoVisto,
  compartiendo = false,
  onAlternarCompartiendo,
  clienteComparte = false,
  onAlternarClienteComparte,
  fijado = "cliente",
  onFijar,
  finalizada = false,
  onFinalizar,
  nombreCliente,
  mailSaliente,
  conferencia,
  onConferencia,
  onChatear,
}: {
  tipificaciones: Tipificacion[];
  /** La campaña exige tipificar antes de cerrar (badge Obligatoria/Opcional). */
  tipificacionObligatoria?: boolean;
  enEspera: boolean;
  holdStartedAt: number | null;
  onToggleEspera: () => void;
  onCerrarInteraccion: () => void;
  /** Chat o webcall en curso; sin esto, es una llamada. */
  entrante?: InteraccionEntrante;
  interno?: boolean;
  sonando?: boolean;
  /** Nombre del otro agente en una llamada interna. */
  nombreInterno?: string;
  onSimularForzada?: () => void;
  onSimularRechazo?: () => void;
  /** Videollamada: Picture-in-Picture del navegador. */
  pip?: { activo: boolean; alternar: () => void };
  onSolapaVideoVisible?: (visible: boolean) => void;
  /** El asesor comparte su pantalla (webcall y videollamada). */
  compartiendo?: boolean;
  onAlternarCompartiendo?: () => void;
  /** El cliente comparte su pantalla (webcall y videollamada). */
  clienteComparte?: boolean;
  onAlternarClienteComparte?: () => void;
  /** Videollamada: lo que se ve en el recuadro grande. */
  fijado?: FuenteVideo;
  onFijar?: (f: FuenteVideo) => void;
  /** Cada vez que cambia, vuelve a la solapa Video (o a Pantalla del
   *  cliente, en la webcall). */
  pedidoSolapaVideo?: number;
  /** Último pedido de volver a la solapa que ya se atendió. */
  pedidoSolapaVideoVisto?: number;
  onPedidoSolapaVideoVisto?: (n: number) => void;
  /** Después de Cortar o Finalizar chat (vive en pad-mock-shell.tsx, que
   *  apaga la ventanita, el Picture-in-Picture y lo compartido). */
  finalizada?: boolean;
  onFinalizar?: () => void;
  /** Número o nombre del cliente de una llamada (en chat, webcall y
   *  videollamada sale de entrante). Lo usa la conferencia (ATLAS-1639). */
  nombreCliente?: string;
  /** Consulta o conferencia en curso: vive en pad-mock-shell.tsx para no
   *  perderse al ir a Inicio o a otra interacción. */
  conferencia?: ConferenciaGuardada;
  onConferencia?: (c: ConferenciaGuardada) => void;
  /** Abre el chat interno con alguien de la llamada, de ese lado. */
  onChatear?: (nombre: string, junto: "izquierda" | "derecha") => void;
  /** Mail saliente manual: la cuenta de email de la campaña y la dirección del cliente. */
  mailSaliente?: { cuenta: CuentaSaliente; para: string };
}) {
  const t = useT();
  const isMac = useIsMac();
  const chat = entrante?.canal === "chat";
  const webcall = entrante?.canal === "webcall";
  const video = entrante?.canal === "videollamada";
  // Mail: el entrante trae su hilo; el saliente manual arranca sin hilo, desde
  // la cuenta de email elegida en la campaña.
  const datosMail: DatosMail | undefined =
    entrante?.mail ??
    (mailSaliente && {
      casilla: mailSaliente.cuenta.identificador,
      remitente: mailSaliente.cuenta.nombre,
      firma: FIRMA_MAIL_EJEMPLO,
      hilo: [],
      errorEnvio: mailSaliente.cuenta.errorEnvio,
    });
  const mail = datosMail !== undefined;
  const paraMail = mailSaliente?.para ?? entrante?.datosCliente?.["cliente.email"] ?? "";
  // La solapa muestra el chat en un chat y en una webcall cuya cuenta suma
  // chat durante la llamada; si no, el cuerpo de una llamada. En la
  // videollamada el chat va en su propia solapa.
  const conChat = chat || (webcall && entrante?.chatEnLlamada === true);
  const solapaChat = video && entrante?.chatEnLlamada === true;
  // El cliente comparte su pantalla (en el mock, con el simulador de abajo;
  // el estado vive en pad-mock-shell.tsx). En la webcall con chat aparece
  // la solapa "Pantalla del cliente" mientras dure; sin chat, la pantalla
  // ocupa la primera solapa en lugar del cuerpo de la llamada. El chat solo
  // no comparte pantalla: no tiene Room.
  const solapaPantalla = webcall && clienteComparte && conChat;

  // ATLAS-1639: conferencia. Llamadas, internas, webcall y videollamada son
  // voz; el chat es digital. Si la campaña no la permite en este tipo de
  // contacto, el botón no ofrece agregar.
  // Mail: no se agrega a nadie; se consulta a otra persona o se transfiere.
  const medioConferencia = chat || mail ? "digital" : "voz";
  const conferenciaPermitida = controlesCampaniaMock.allowConference && !mail;
  // Transferencia: no aplica a la llamada interna, que no tiene cliente.
  const transferenciaPermitida = controlesCampaniaMock.allowTransfer && !interno;
  const nombreOtro = (interno ? nombreInterno : entrante?.nombre ?? (mail ? paraMail : nombreCliente)) ?? "";
  const conf = useConferencia({
    nombreOtro,
    interno,
    medio: medioConferencia,
    permiteConferencia: conferenciaPermitida,
    permiteTransferencia: transferenciaPermitida,
    permiteRetirarse: controlesCampaniaMock.allowTransfer,
    enEspera,
    onToggleEspera,
    onFinalizar: interno ? onCerrarInteraccion : onFinalizar,
    guardada: conferencia,
    onCambio: onConferencia,
    onChatear: onChatear && ((nombre) => onChatear(nombre, video ? "izquierda" : "derecha")),
  });
  const pantallaEnPrimera = webcall && clienteComparte && !conChat;
  // Consulta en un chat o un mail: la conversación con el consultado, en una
  // solapa al lado. La ventana queda para comparar en el mock: en pantallas
  // medianas tapa el botón Enviar del cliente. No le saca el foco a lo
  // que se está escribiendo: suena y avisa.
  const [vistaConsulta, setVistaConsulta] = useState<VistaConsulta>("solapa");
  const [consultaMinimizada, setConsultaMinimizada] = useState(false);
  const consultaEscrita =
    medioConferencia === "digital" && !finalizada && conf.consulta?.estado === "hablando" ? conf.consulta : undefined;
  const solapaConsulta = !!consultaEscrita && vistaConsulta === "solapa";
  const fijas = solapaChat || solapaPantalla || solapaConsulta ? 2 : 1;
  // Captura de imagen (solo videollamada con chat): destella el video, queda
  // adjunta en el redactor del chat como "Captura-HH:MM" y lleva a la solapa
  // Chat; el asesor decide si la envía o la quita.
  const [captura, setCaptura] = useState<AdjuntoExterno | undefined>();
  const [flash, setFlash] = useState(false);
  const flashTimer = useRef<number | undefined>(undefined);
  function capturar() {
    if (!entrante) return;
    const hora = new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false });
    const { url, bytes } = capturarCliente(entrante.nombre);
    setCaptura((cur) => ({
      id: (cur?.id ?? 0) + 1,
      adjunto: { nombre: `Captura-${hora}`, tamano: formatoTamano(bytes), esImagen: true, url },
    }));
    setFlash(true);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => {
      setFlash(false);
      setTab("chat");
    }, 250);
  }
  const [tab, setTab] = useState("conversacion");
  // Quién habla (webcall y videollamada): para que el asesor vea si hay
  // sonido de cada lado. Silenciar vive acá para mostrarlo al lado.
  const [silenciado, setSilenciado] = useState(false);
  const habla = useQuienHabla((webcall || video) && !enEspera && !finalizada, silenciado);
  // Recuadros de la consulta o la conferencia de voz: en el centro cuando la
  // solapa a la vista es la de la llamada; si la ocupa otra cosa (chat, video,
  // CRM), compactos en la franja de abajo.
  const conRecuadros = medioConferencia === "voz" && !finalizada && (!!conf.consulta || conf.terceros.length > 0);
  const recuadrosEnElCentro = conRecuadros && tab === "conversacion" && !conChat && !video && !pantallaEnPrimera;
  // Las páginas externas necesitan el lugar: ahí solo queda lo que dice la
  // solapa de la interacción.
  const enPaginaExterna = paginasExternas.some((x) => x.id === tab);
  const participantes = useParticipantes({
    conf,
    activo: conRecuadros,
    nombreCliente: nombreOtro,
    interno,
    silenciado,
    holdStartedAt,
  });
  const recuadros = { conf, participantes, nombreCliente: nombreOtro };
  // Videollamada: los demás participantes se ven con su cámara en el video.
  const { turno } = participantes;
  const invitados = conRecuadros
    ? [...participantes.conversando, ...participantes.enPausa]
        .filter((x) => x.tipo !== "usted" && x.tipo !== "cliente")
        .map((x) => ({ ...x, nivel: turno.id === x.id ? turno.nivel : 0 }))
    : [];
  const clienteEnLlamada = [...participantes.conversando, ...participantes.enPausa].find((x) => x.id === "cliente");
  const hablaVideo = conRecuadros
    ? {
        cliente: turno.id === "cliente" ? turno.nivel : 0,
        asesor: turno.id === "usted" ? turno.nivel : 0,
      }
    : habla;
  // Si el cliente deja de compartir con su solapa a la vista, vuelve a la
  // primera.
  if (tab === "pantalla" && !solapaPantalla) setTab("conversacion");
  if (tab === "consulta" && !solapaConsulta) setTab("conversacion");
  if (consultaMinimizada && !consultaEscrita) setConsultaMinimizada(false);
  // Mensajes del consultado que todavía no se vieron.
  const [consultaVistos, setConsultaVistos] = useState(conferencia?.consulta?.mensajes.length ?? 0);
  const consultaALaVista = solapaConsulta ? tab === "consulta" : !consultaMinimizada;
  const consultaMensajes = consultaEscrita?.mensajes.length ?? 0;
  if ((consultaALaVista || consultaMensajes === 0) && consultaVistos !== consultaMensajes) setConsultaVistos(consultaMensajes);
  const consultaSinLeer = consultaALaVista ? 0 : consultaMensajes - consultaVistos;
  const contenidoConsulta = consultaEscrita && (
    <ConsultaEscrita
      nombre={consultaEscrita.destino.nombre}
      nombreCliente={nombreOtro}
      mensajes={consultaEscrita.mensajes}
      onEnviar={conf.enviarConsulta}
    />
  );
  const sinLeer = consultaSinLeer > 0 && (
    <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[0.65rem] font-semibold text-primary-foreground">
      {consultaSinLeer}
    </span>
  );
  // Arranca desde el último pedido ya atendido (no desde el actual): si la
  // columna se vuelve a armar por un pedido (por ejemplo, "Volver a la
  // pantalla" desde Inicio), lo atiende igual.
  const [pedidoAtendido, setPedidoAtendido] = useState(pedidoSolapaVideoVisto);
  if (pedidoSolapaVideo !== pedidoAtendido) {
    setPedidoAtendido(pedidoSolapaVideo);
    setTab(solapaPantalla ? "pantalla" : "conversacion");
  }
  useEffect(() => {
    onPedidoSolapaVideoVisto?.(pedidoAtendido);
  }, [pedidoAtendido, onPedidoSolapaVideoVisto]);
  // La solapa que siguen la ventanita y el Picture-in-Picture: Video en la
  // videollamada; en la webcall, la que muestra la pantalla del cliente.
  const solapaVideoVisible =
    ((video || pantallaEnPrimera) && tab === "conversacion") || (solapaPantalla && tab === "pantalla");
  useEffect(() => {
    onSolapaVideoVisible?.(solapaVideoVisible);
  }, [solapaVideoVisible, onSolapaVideoVisible]);
  useEffect(() => () => onSolapaVideoVisible?.(false), [onSolapaVideoVisible]);
  const [startedAt] = useState(() => Date.now());
  const paginas = interno ? SIN_PAGINAS : paginasExternas;
  // Terminada, el cronómetro queda quieto.
  const now = useNow(!finalizada);
  const elapsedTotal = Math.max(0, Math.floor((now - startedAt) / 1000));
  const elapsedHold = holdStartedAt ? Math.max(0, Math.floor((now - holdStartedAt) / 1000)) : 0;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod || !e.altKey || e.shiftKey || e.repeat) return;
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
      if (Number.isNaN(idx) || idx < 0 || idx >= paginas.length + fijas) return;
      e.preventDefault();
      // Posición 1 = Llamada/Conversación (siempre una solapa). Del resto,
      // las "pestana" (solo externas) no se seleccionan — abren su link
      // aparte, igual que al clickearlas.
      if (idx === 0) {
        setTab("conversacion");
        return;
      }
      if (idx === 1 && fijas === 2) {
        setTab(solapaConsulta ? "consulta" : solapaPantalla ? "pantalla" : "chat");
        return;
      }
      const p = paginas[idx - fijas];
      if (!p) return;
      if (p.modo === "pestana") {
        window.open(p.url, "_blank", "noopener,noreferrer");
      } else {
        setTab(p.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paginas, fijas, solapaPantalla, solapaConsulta]);

  const shortcutMod = isMac ? "⌘⌥" : "Ctrl Alt";

  return (
    <div className="relative flex h-full min-h-0 w-0 flex-1 flex-col bg-background">
      <Tabs value={tab} onValueChange={setTab} className="min-h-0 w-full flex-1 gap-0">
        {/* ALTO_CABECERA_COLUMNA: mismo alto que la cabecera "Contexto" de
            ContextColumn (fuente única compartida — ver layout.ts), para
            que las dos columnas arranquen alineadas. La solapa fija
            (Llamada/Conversación) queda sticky a la izquierda con su propio
            fondo — a pedido, no se va con el resto cuando el overflow-x-auto
            hace scroll por la cantidad de páginas externas.
            pr-3 y pl-0 acá (NO px-3): un padding-left en el propio TabsList
            deja un hueco entre el borde y la solapa sticky que "left-0" no
            cubre (sticky se pega al borde interno del padding, no al del
            contenedor) — por ese hueco se veía pasar el texto de las demás
            solapas al scrollear. pl-0 explícito porque la base de TabsList
            ya trae "p-[3px]" (padding en los 4 lados) — sin pisarlo
            puntualmente quedaban esos 3px como el mismo hueco, más chico
            pero con el mismo problema. El padding izquierdo se movió
            DENTRO de la solapa sticky (pl-7 más abajo), que sí tiene fondo
            opaco. */}
        <TabsList
          variant="line"
          className={cn(
            ALTO_CABECERA_COLUMNA,
            "no-scrollbar w-full shrink-0 justify-start gap-1 overflow-x-auto overflow-y-hidden border-b border-border pr-3 pl-0"
          )}
        >
          {/* flex-none: la base de TabsTrigger trae flex-1 (pensada para
              tabs tipo segmented control que reparten el ancho disponible) —
              acá cada solapa mide lo que mide su contenido, si no se
              estiraba y el contenido quedaba centrado a mitad del sobrante.
              bg-background! (con !important): sin forzarlo, pierde contra
              las variantes data-active/dark de TabsTrigger y se veían las
              solapas de atrás pasando por detrás del texto al hacer scroll.
              A pedido, esta barra (y las páginas externas de abajo) se
              agrandaron: texto/íconos más grandes y más padding, además del
              alto ya crecido en ALTO_CABECERA_COLUMNA. pl-7 (no px-4 parejo):
              absorbe también el padding izquierdo que le sacamos al
              TabsList de arriba. */}
          <TabsTrigger
            value="conversacion"
            className="sticky left-0 z-10 flex-none gap-2 bg-background! py-3 pr-4 pl-7 text-sm"
          >
            {mail ? (
              <Mail className="size-5" />
            ) : chat ? (
              <MessageSquareText className="size-5" />
            ) : video ? (
              <Video className="size-5" />
            ) : webcall ? (
              <Headset className="size-5" />
            ) : (
              <Phone className="size-5" />
            )}
            <span className="flex flex-col items-start gap-0.5">
            <span className="flex items-center gap-2">
            {mail
              ? t("padMock.centerColumn.mail")
              : chat
              ? t("padMock.centerColumn.conversacion")
              : video
                ? t("padMock.centerColumn.video")
                : webcall
                ? t("padMock.centerColumn.webcall")
                : interno
                  ? t("padMock.llamadaInterna.titulo")
                  : t("padMock.centerColumn.llamada")}
            {/* min-w-[5ch]: la solapa no cambia de ancho al pasar de "—"
                (sonando) a "0:00" ni de "9:59" a "10:00". */}
            <span
              className={cn(
                "min-w-[5ch] font-mono text-sm font-bold tabular-nums",
                enEspera ? "text-warning" : "text-foreground"
              )}
            >
              {sonando ? "—" : formatDuration(enEspera && !finalizada ? elapsedHold : elapsedTotal)}
            </span>
            </span>
            {conf.resumen && !finalizada && (
              <Badge role="status" variant={conf.resumen.tono} className="h-4.5 max-w-44 px-1.5 text-[0.65rem]">
                <span className="truncate">{conf.resumen.texto}</span>
              </Badge>
            )}
            </span>
            <Kbd className="ml-1">{shortcutMod} 1</Kbd>
          </TabsTrigger>
          {solapaChat && (
            <TabsTrigger value="chat" className="flex-none gap-2 px-4 py-3 text-sm">
              <MessageSquareText className="size-5" />
              {t("padMock.centerColumn.chat")}
              <Kbd className="ml-1">{shortcutMod} 2</Kbd>
            </TabsTrigger>
          )}
          {solapaPantalla && (
            <TabsTrigger value="pantalla" className="flex-none gap-2 px-4 py-3 text-sm">
              <MonitorUp className="size-5" />
              {t("padMock.centerColumn.pantallaCliente")}
              <Kbd className="ml-1">{shortcutMod} 2</Kbd>
            </TabsTrigger>
          )}
          {solapaConsulta && (
            <TabsTrigger value="consulta" className="flex-none gap-2 px-4 py-3 text-sm">
              <MessagesSquare className="size-5" />
              {t("conferencia.hermes.consultaSolapa", { nombre: consultaEscrita.destino.nombre })}
              {sinLeer}
              <Kbd className="ml-1">{shortcutMod} 2</Kbd>
            </TabsTrigger>
          )}
          {paginas.map((p, i) =>
            p.modo === "pestana" ? (
              // Solo externa ("blank"): no es una solapa seleccionable — un
              // click abre pagina.url directo en pestaña nueva y no queda
              // marcada como activa (a pedido: "no deje seleccionado el
              // botón como si se posicionara allí").
              <button
                key={p.id}
                type="button"
                onClick={() => window.open(p.url, "_blank", "noopener,noreferrer")}
                className="relative inline-flex h-[calc(100%-1px)] flex-none items-center justify-center gap-2 rounded-md border border-transparent px-4 py-3 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all hover:bg-muted/60 hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
              >
                <ICONO_PAGINA_EXTERNA className="size-5" />
                {p.nombre}
                <ExternalLink className="size-3.5 text-muted-foreground" />
                <Kbd className="ml-1">
                  {shortcutMod} {i + 1 + fijas}
                </Kbd>
              </button>
            ) : (
              <TabsTrigger key={p.id} value={p.id} className="flex-none gap-2 px-4 py-3 text-sm">
                <ICONO_PAGINA_EXTERNA className="size-5" />
                {p.nombre}
                <Kbd className="ml-1">
                  {shortcutMod} {i + 1 + fijas}
                </Kbd>
              </TabsTrigger>
            )
          )}
        </TabsList>

        {/* Chat y mail no se desmontan al pasar a la consulta: se conserva lo
            que se estaba escribiendo. */}
        <TabsContent
          value="conversacion"
          forceMount={chat || mail ? true : undefined}
          className="min-h-0 flex-1 overflow-hidden data-[state=inactive]:hidden"
        >
          {mail && datosMail ? (
            <ConversacionMail
              mail={datosMail}
              para={paraMail}
              datosCliente={entrante?.datosCliente}
              campania={entrante?.campania}
              finalizada={finalizada}
            />
          ) : video && entrante && finalizada ? (
            <ConversationPanel
              tiempo={formatDuration(elapsedTotal)}
              enEspera={false}
              videollamada
              finalizada
            />
          ) : video && entrante ? (
            <VideoPanel
              nombre={entrante.nombre}
              compartiendo={compartiendo}
              onDejarDeCompartir={() => onAlternarCompartiendo?.()}
              clienteComparte={clienteComparte}
              fijado={fijado}
              onFijar={onFijar ?? (() => {})}
              pip={pip?.activo ?? false}
              onCerrarPip={() => pip?.alternar()}
              flash={flash}
              habla={hablaVideo}
              asesorSilenciado={silenciado}
              invitados={invitados}
              clienteEnEspera={enEspera || (conRecuadros && clienteEnLlamada?.estado === "espera")}
              cliente={conRecuadros ? clienteEnLlamada : undefined}
              consultadoId={conRecuadros && participantes.aparte ? conf.consulta?.destino.id : undefined}
            />
          ) : pantallaEnPrimera && entrante ? (
            <PantallaClientePanel
              nombre={entrante.nombre}
              pip={pip?.activo ?? false}
              onCerrarPip={() => pip?.alternar()}
            />
          ) : (
            <div className="flex h-full min-h-0 flex-col">
              {/* Webcall con chat: la llamada no se ve en la solapa (la ocupa
                  el chat), así que una barra arriba muestra quién habla. */}
              {webcall && conChat && entrante && !conRecuadros && (
                <div className="flex shrink-0 items-center gap-4 border-b border-border px-4 py-2 text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
                    <Headset className="size-4" />
                    {finalizada
                      ? t("padMock.conversationPanel.webcallFinalizada")
                      : enEspera
                        ? t("padMock.conversationPanel.enEspera")
                        : t("padMock.conversationPanel.webcallEnCurso")}
                  </span>
                  <span className="flex items-center gap-1.5">
                    {entrante.nombre}
                    <IndicadorHabla nivel={habla.cliente} />
                  </span>
                  <span className="flex items-center gap-1.5">
                    <IconoRol tipo="usted" className="size-3.5 text-primary" />
                    {t("padMock.video.tuCamara")}
                    <IndicadorHabla nivel={habla.asesor} silenciado={silenciado} />
                  </span>
                </div>
              )}
              <div className="min-h-0 flex-1">
                {recuadrosEnElCentro ? (
                  <ConferenciaRecuadros {...recuadros} />
                ) : (
                <ConversationPanel
                  tiempo={formatDuration(enEspera && !finalizada ? elapsedHold : elapsedTotal)}
                  enEspera={enEspera}
                  mensajesChat={conChat ? entrante?.mensajes : undefined}
                  enElChat={conf.enElChat}
                  nombreCliente={nombreOtro}
                  datosCliente={entrante?.datosCliente}
                  interno={interno}
                  sonando={sonando}
                  nombreInterno={nombreInterno}
                  onSimularForzada={onSimularForzada}
                  onSimularRechazo={onSimularRechazo}
                  webcall={webcall}
                  finalizada={finalizada}
                />
                )}
              </div>
            </div>
          )}
        </TabsContent>
        {solapaChat && (
          <TabsContent
            value="chat"
            forceMount
            className="min-h-0 flex-1 overflow-hidden data-[state=inactive]:hidden"
          >
            <ConversationPanel
              tiempo={formatDuration(enEspera && !finalizada ? elapsedHold : elapsedTotal)}
              enEspera={enEspera}
              mensajesChat={entrante?.mensajes}
              enElChat={conf.enElChat}
              nombreCliente={nombreOtro}
              datosCliente={entrante?.datosCliente}
              adjuntoNuevo={captura}
              finalizada={finalizada}
            />
          </TabsContent>
        )}
        {solapaConsulta && (
          <TabsContent value="consulta" forceMount className="min-h-0 flex-1 overflow-hidden data-[state=inactive]:hidden">
            {contenidoConsulta}
          </TabsContent>
        )}
        {solapaPantalla && entrante && (
          <TabsContent value="pantalla" className="min-h-0 flex-1 overflow-hidden">
            <PantallaClientePanel
              nombre={entrante.nombre}
              pip={pip?.activo ?? false}
              onCerrarPip={() => pip?.alternar()}
            />
          </TabsContent>
        )}
        {paginas
          .filter((p) => p.modo === "embebido")
          .map((p) => (
            <TabsContent key={p.id} value={p.id} className="min-h-0 flex-1 overflow-hidden">
              <ExternalPagePanel pagina={p} />
            </TabsContent>
          ))}
      </Tabs>

      {/* Solo para probar el mock: que el cliente empiece o deje de
          compartir su pantalla. No es parte de la pantalla. */}
      {(webcall || video) && !finalizada && (
        <div className="flex shrink-0 items-center gap-2 border-t border-dashed border-border px-4 py-1.5 text-xs text-muted-foreground">
          {t("padMock.simularComparte.titulo")}
          <button
            type="button"
            onClick={onAlternarClienteComparte}
            className="inline-flex items-center gap-1 underline-offset-2 hover:text-foreground hover:underline"
          >
            <MonitorUp className="size-3.5" />
            {clienteComparte ? t("padMock.simularComparte.termina") : t("padMock.simularComparte.empieza")}
          </button>
        </div>
      )}

      {(conferenciaPermitida || transferenciaPermitida) && (
        <>
          <AvisoConferencia conf={conf} aLaVista={!enPaginaExterna} />
          <ConferenciaPanel
            conf={conf}
            nombreCliente={nombreOtro}
            finalizada={finalizada}
            detalle={!recuadrosEnElCentro && !enPaginaExterna}
            simulador={!enPaginaExterna}
            verConsulta={
              consultaEscrita &&
              !solapaConsulta &&
              consultaMinimizada && (
                <Button size="sm" variant="outline" onClick={() => setConsultaMinimizada(false)}>
                  <MessagesSquare className="size-3.5" />
                  {t("conferencia.hermes.consultaVer")}
                  {sinLeer}
                </Button>
              )
            }
            opcionMock={
              <button
                type="button"
                onClick={() => {
                  setVistaConsulta(solapaConsulta ? "ventana" : "solapa");
                  setConsultaMinimizada(false);
                  setTab(solapaConsulta ? "conversacion" : "consulta");
                }}
                className="font-medium text-foreground underline underline-offset-2"
              >
                {t(solapaConsulta ? "conferencia.simular.verVentana" : "conferencia.simular.verSolapa")}
              </button>
            }
          >
            {conRecuadros && !video && <ConferenciaRecuadros {...recuadros} compacto />}
          </ConferenciaPanel>
          {consultaEscrita && !solapaConsulta && (
            <ChatInternoVentana
              nombre={consultaEscrita.destino.nombre}
              subtitulo={t("conferencia.hermes.consultaSubtitulo", { cliente: nombreOtro })}
              finalizadoPorElOtro={false}
              minimizada={consultaMinimizada}
              orden={0}
              capa={30}
              junto="derecha"
              onEnfocar={() => {}}
              onMinimizar={() => setConsultaMinimizada(true)}
              onFinalizar={() => {}}
            >
              {contenidoConsulta}
            </ChatInternoVentana>
          )}
          <SumarAlguienDialog conf={conf} yaEnLlamada={interno ? nombreInterno : undefined} />
        </>
      )}

      <InteractionControls
        tipificaciones={tipificaciones}
        tipificacionObligatoria={tipificacionObligatoria}
        enEspera={enEspera}
        enConsulta={!!conf.consulta && medioConferencia === "voz"}
        etiquetaEspera={
          conf.hablarCon
            ? [conf.hablarCon.texto, conf.hablarCon.rol].filter(Boolean).join(" · ")
            : conf.enConferencia && !conf.consulta
              ? t(enEspera ? "conferencia.hermes.retomarTodos" : "conferencia.hermes.esperaTodos")
              : undefined
        }
        alSalir={finalizada ? undefined : conf.alSalir}
        onToggleEspera={medioConferencia === "voz" && conf.consulta?.estado === "atendio" ? conf.alternar : onToggleEspera}
        onCerrarInteraccion={onCerrarInteraccion}
        chat={chat || mail}
        mail={mail}
        llamadaWeb={webcall || video}
        {...(medioConferencia === "voz" && { silenciado, onToggleSilenciado: () => setSilenciado((v) => !v) })}
        video={
          webcall || video
            ? {
                compartiendo,
                onToggleCompartir: () => onAlternarCompartiendo?.(),
                ...(video && {
                  ...(solapaChat && { onCaptura: capturar }),
                }),
                // Picture-in-Picture: el video en la videollamada; la
                // pantalla del cliente en la webcall, mientras la comparte.
                ...(pip && (video || (webcall && clienteComparte)) && { pip: pip.activo, onTogglePip: pip.alternar }),
              }
            : undefined
        }
        interno={interno}
        sonando={sonando}
        {...((conferenciaPermitida || transferenciaPermitida) &&
          !sonando && {
            derivar: {
              label: conf.etiqueta,
              soloTransferir: !conferenciaPermitida,
              onClick: () => conf.setDialogAbierto(true),
              disabledReason: conf.motivoNoAbrir,
              atajoUnir: conf.atajoUnir,
              atajoTransferir: conf.atajoTransferir,
            },
          })}
        {...(!interno && onFinalizar && { cortada: finalizada, onCortar: onFinalizar })}
      />

    </div>
  );
}
