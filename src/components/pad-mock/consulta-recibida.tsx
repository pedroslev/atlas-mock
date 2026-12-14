"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Headset, LogOut, Mail, MessageSquareText, MessagesSquare, Mic, MicOff, Phone, PhoneOff, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ControlButton } from "@/components/pad-mock/call-controls";
import { ChatInternoVentana } from "@/components/pad-mock/chat-interno-panel";
import { ConsultaEscrita } from "@/components/pad-mock/consulta-escrita";
import { Recuadro, useTurnosDeHabla, type Participante } from "@/components/pad-mock/conferencia-recuadros";
import { ConversationPanel } from "@/components/pad-mock/conversation-panel";
import { TarjetaMail } from "@/components/pad-mock/conversacion-mail";
import { VideoPanel, type FuenteVideo } from "@/components/pad-mock/video-panel";
import { ALTO_CABECERA_COLUMNA } from "@/lib/pad-mock/layout";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { puedeChatearCon } from "@/lib/pad-mock/conferencia-data";
import type { AdjuntoChat, ConsultaDe, InteraccionEntrante, MensajeChat } from "@/lib/pad-mock/data";
import { useIsMac } from "@/lib/pad-mock/use-is-mac";
import { formatDuration, useNow } from "@/lib/pad-mock/use-now";

// ATLAS-1639: cómo ve la consulta quien la RECIBE. Está en "Interacciones en
// curso", a la par de las suyas, con la etiqueta "Consulta" (definición del PO,
// 2026-12-14): en "Internas" perdería prioridad, y hay un cliente esperando.
//
// El cliente sigue siendo de quien consulta: acá no se tipifica, no se transfiere
// ni se agrega a nadie. Las páginas externas de la campaña (CRM) tampoco están:
// son de quien tiene la interacción a cargo, también en la conferencia
// (definición del PO, 2026-12-14). Solo hablar, ver el contexto del cliente y salir. Si le
// pasan el cliente, la fila pasa a ser una interacción suya, con la pantalla de
// siempre (CenterColumn).
//
// Fases: "esperando" (atendió y el otro todavía está con el cliente; solo voz),
// "consulta" (hablan a solas) y "conferencia" (también con el cliente).
//
// MOCK: lo que hace el otro asesor se simula con la línea de abajo.
// REAL: las fases cambian con lo que hace quien está a cargo. Al pasarle el
// cliente, la interacción cambia de asesor: no se crea una nueva.
export function ConsultaRecibida({
  entrante,
  consulta,
  iniciadaEn,
  onFase,
  onQuedarse,
  onTermina,
  onSalir,
  onChatear,
  onEscribir,
  onVistos,
  onLeEscribe,
}: {
  entrante: InteraccionEntrante;
  consulta: ConsultaDe;
  iniciadaEn?: number;
  onFase: (f: ConsultaDe["fase"]) => void;
  /** El otro asesor transfiere o se retira: el cliente queda con este asesor. */
  onQuedarse: () => void;
  /** El otro asesor termina la consulta o lo saca de la conferencia. */
  onTermina: () => void;
  onSalir: () => void;
  onChatear: (nombre: string, junto: "izquierda" | "derecha") => void;
  onEscribir: (m: MensajeChat) => void;
  onVistos: () => void;
  /** MOCK: el otro asesor escribe, ya o dentro de unos milisegundos. */
  onLeEscribe: (enMs: number) => void;
}) {
  const t = useT();
  const isMac = useIsMac();
  const now = useNow(true);
  const { nombre, fase, mensajes } = consulta;
  const { canal } = entrante;
  const video = canal === "videollamada";
  const webcall = canal === "webcall";
  const mail = canal === "mail";
  const digital = canal === "chat" || mail;
  const conferencia = fase === "conferencia";
  const conChat = canal === "chat" || (webcall && entrante.chatEnLlamada === true);
  const solapaChat = video && entrante.chatEnLlamada === true;

  const [silenciado, setSilenciado] = useState(false);
  const [fijado, setFijado] = useState<FuenteVideo>("cliente");
  const [minimizada, setMinimizada] = useState(false);
  const [desdeFase, setDesdeFase] = useState(() => iniciadaEn);

  function cambiarFase(f: ConsultaDe["fase"]) {
    setDesdeFase(now);
    onFase(f);
  }
  // Con la ventana a la vista, lo que llega ya se ve.
  const sinLeer = mensajes.length - consulta.vistos;
  const enVentana = digital && !conferencia;
  useEffect(() => {
    if (enVentana && !minimizada && sinLeer > 0) onVistos();
  }, [enVentana, minimizada, sinLeer, onVistos]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      const key = e.key.toLowerCase();
      if (key === "e") {
        e.preventDefault();
        onSalir();
      } else if (key === "m" && !digital) {
        e.preventDefault();
        setSilenciado((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [digital, onSalir]);

  // Chat interno con quien consulta, para hablar sin que el cliente vea.
  const chatear = puedeChatearCon({ id: "otro", nombre, tipo: "agente" })
    ? () => onChatear(nombre, video ? "izquierda" : "derecha")
    : undefined;
  const usted: Participante = {
    id: "usted",
    nombre: t("conferencia.hermes.tu"),
    rol: t("conferencia.hermes.rol.agente"),
    tipo: "usted",
    estado: "activo",
    silenciado,
  };
  const otro: Participante = {
    id: "otro",
    nombre,
    rol: t("conferencia.recibida.aCargo"),
    tipo: "agente",
    estado: "activo",
    desde: fase === "esperando" ? undefined : desdeFase,
    onChatear: chatear,
  };
  const cliente: Participante = {
    id: "cliente",
    nombre: entrante.nombre,
    rol: t("conferencia.hermes.cliente"),
    tipo: "cliente",
    estado: fase === "consulta" ? "espera" : "activo",
    desde: fase === "consulta" ? desdeFase : undefined,
  };
  const hablan = digital
    ? []
    : fase === "esperando"
      ? []
      : [usted, otro, ...(conferencia ? [cliente] : [])].filter((p) => !p.silenciado).map((p) => p.id);
  const turno = useTurnosDeHabla(hablan);
  const nivel = (id: string) => (turno.id === id ? turno.nivel : 0);

  const grupo = (titulo: string | undefined, lista: Participante[], compacto: boolean) => (
    <section className={cn("flex flex-col", compacto ? "gap-1" : "items-center gap-2.5")}>
      {titulo && <h3 className="text-xs font-medium text-muted-foreground">{titulo}</h3>}
      <ul className={cn("flex flex-wrap", compacto ? "gap-1.5" : "justify-center gap-3")}>
        {lista.map((p) => (
          <Recuadro key={p.id} p={p} nivel={nivel(p.id)} now={now} compacto={compacto} />
        ))}
      </ul>
    </section>
  );
  const recuadros = (compacto: boolean): ReactNode =>
    conferencia ? (
      grupo(undefined, [usted, cliente, otro], compacto)
    ) : fase === "esperando" ? (
      <>
        {grupo(t("conferencia.recibida.grupoEspera"), [{ ...usted, estado: "espera" }], compacto)}
        {grupo(t("conferencia.recibida.grupoConCliente"), [otro, cliente], compacto)}
      </>
    ) : (
      <>
        {grupo(t("conferencia.hermes.enConversacion"), [usted, otro], compacto)}
        {grupo(t("conferencia.hermes.enEsperaGrupo"), [cliente], compacto)}
      </>
    );

  const chatCliente = (
    <ConversationPanel
      tiempo=""
      enEspera={false}
      mensajesChat={entrante.mensajes}
      datosCliente={entrante.datosCliente}
      enElChat={{ escriben: [nombre] }}
      nombreCliente={entrante.nombre}
      sinSaludo
      soloLectura={conferencia ? undefined : t("conferencia.recibida.soloLectura", { nombre })}
    />
  );

  const Icono = mail ? Mail : canal === "chat" ? MessageSquareText : video ? Video : webcall ? Headset : Phone;
  const simular = (clave: string, onClick: () => void) => (
    <button key={clave} type="button" onClick={onClick} className="underline-offset-2 hover:text-foreground hover:underline">
      {t(`conferencia.recibida.simular.${clave}`)}
    </button>
  );
  const textoSalir = t(conferencia ? "conferencia.recibida.salirConferencia" : "conferencia.recibida.salirConsulta");

  return (
    <div className="relative flex h-full min-h-0 w-0 flex-1 flex-col bg-background">
      <Tabs defaultValue="principal" className="min-h-0 w-full flex-1 gap-0">
        <TabsList
          variant="line"
          className={cn(ALTO_CABECERA_COLUMNA, "w-full shrink-0 justify-start gap-1 border-b border-border pr-3 pl-0")}
        >
          <TabsTrigger value="principal" className="flex-none gap-2 py-3 pr-4 pl-7 text-sm">
            <Icono className="size-5" />
            <span className="flex flex-col items-start gap-0.5">
              <span className="flex items-center gap-2">
                {entrante.nombre}
                <span className="min-w-[5ch] font-mono text-sm font-bold tabular-nums">
                  {formatDuration(iniciadaEn ? Math.max(0, Math.floor((now - iniciadaEn) / 1000)) : 0)}
                </span>
              </span>
              <Badge role="status" variant={conferencia ? "success" : "info"} className="h-4.5 max-w-56 px-1.5 text-[0.65rem]">
                <span className="truncate">
                  {t(conferencia ? "conferencia.recibida.etiquetaConferencia" : "conferencia.recibida.etiqueta", { nombre })}
                </span>
              </Badge>
            </span>
          </TabsTrigger>
          {solapaChat && (
            <TabsTrigger value="chat" className="flex-none gap-2 px-4 py-3 text-sm">
              <MessageSquareText className="size-5" />
              {t("padMock.centerColumn.chat")}
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="principal" className="min-h-0 flex-1 overflow-hidden">
          {mail && entrante.mail ? (
            <div className="flex h-full min-h-0 flex-col">
              <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
                {entrante.mail.hilo.map((m, i) => (
                  <TarjetaMail key={i} mail={m} />
                ))}
              </div>
              <p className="shrink-0 border-t border-border px-4 py-3 text-center text-sm text-muted-foreground">
                {t("conferencia.recibida.soloLectura", { nombre })}
              </p>
            </div>
          ) : video ? (
            <VideoPanel
              nombre={entrante.nombre}
              compartiendo={false}
              onDejarDeCompartir={() => {}}
              clienteComparte={false}
              fijado={fijado}
              onFijar={setFijado}
              pip={false}
              onCerrarPip={() => {}}
              flash={false}
              habla={{ cliente: nivel("cliente"), asesor: nivel("usted") }}
              asesorSilenciado={silenciado}
              invitados={[{ ...otro, estado: fase === "esperando" ? "espera" : "activo", nivel: nivel("otro") }]}
              clienteEnEspera={!conferencia}
              consultadoId={conferencia ? undefined : "otro"}
            />
          ) : conChat ? (
            chatCliente
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-6 overflow-y-auto p-6">
              <div className="flex flex-wrap items-start justify-center gap-x-10 gap-y-6">{recuadros(false)}</div>
              {fase === "esperando" && (
                <p className="max-w-md text-center text-sm text-balance text-muted-foreground">
                  {t("conferencia.recibida.esperando", { nombre })}
                </p>
              )}
            </div>
          )}
        </TabsContent>
        {solapaChat && (
          <TabsContent value="chat" forceMount className="min-h-0 flex-1 overflow-hidden data-[state=inactive]:hidden">
            {chatCliente}
          </TabsContent>
        )}
      </Tabs>

      {/* Solo para probar el mock: lo que hace el otro asesor. */}
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-t border-dashed border-border px-4 py-1.5 text-xs text-muted-foreground">
        {t("conferencia.recibida.simular.titulo", { nombre })}
        {conferencia ? (
          <>
            {simular("seRetira", onQuedarse)}
            {simular("loSaca", onTermina)}
          </>
        ) : (
          <>
            {digital &&
              simular("escribe", () => onLeEscribe(0))}
            {digital && simular("escribeLuego", () => onLeEscribe(5000))}
            {!digital &&
              (fase === "esperando"
                ? simular("leHabla", () => cambiarFase("consulta"))
                : simular("vuelveConCliente", () => cambiarFase("esperando")))}
            {fase === "consulta" && !mail && simular("loSuma", () => cambiarFase("conferencia"))}
            {fase === "consulta" && simular("transfiere", onQuedarse)}
            {simular("termina", onTermina)}
          </>
        )}
      </div>

      {(video || conChat) && fase === "esperando" && (
        <p className="shrink-0 border-t border-border bg-muted/30 px-4 py-2.5 text-sm">
          {t("conferencia.recibida.esperando", { nombre })}
        </p>
      )}

      {webcall && conChat && (
        <div className="flex shrink-0 flex-wrap gap-x-6 gap-y-2 border-t border-border bg-muted/30 px-4 py-2.5">
          {recuadros(true)}
        </div>
      )}

      {enVentana && (
        <ChatInternoVentana
          nombre={nombre}
          subtitulo={t("conferencia.hermes.consultaSubtitulo", { cliente: entrante.nombre })}
          finalizadoPorElOtro={false}
          minimizada={minimizada}
          orden={0}
          capa={30}
          junto="derecha"
          onEnfocar={() => {}}
          onMinimizar={() => setMinimizada(true)}
          onFinalizar={() => {}}
        >
          <ConsultaEscrita
            nombre={nombre}
            nombreCliente={entrante.nombre}
            mensajes={mensajes}
            onEnviar={(texto: string, adjuntos: AdjuntoChat[]) =>
              onEscribir({
                autor: "agente",
                texto,
                adjuntos: adjuntos.length > 0 ? adjuntos : undefined,
                hora: new Date().toLocaleTimeString("es-AR", { hour12: false }),
              })
            }
          />
        </ChatInternoVentana>
      )}

      {/* Sin tipificación ni transferencia: de eso se ocupa quien está a cargo. */}
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-border px-4 py-2.5">
        <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
          <Headset className="size-4 shrink-0 text-primary" />
          <span className="truncate">{t("conferencia.recibida.sigueACargo", { nombre })}</span>
        </p>
        <div className="ml-auto flex items-center gap-2">
          {digital && !conferencia && minimizada && (
            <Button size="sm" variant="outline" onClick={() => setMinimizada(false)}>
              <MessagesSquare className="size-3.5" />
              {t("conferencia.hermes.consultaVer")}
              {sinLeer > 0 && (
                <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[0.65rem] font-semibold text-primary-foreground">
                  {sinLeer}
                </span>
              )}
            </Button>
          )}
          {digital && conferencia && chatear && (
            <ControlButton
              icon={MessagesSquare}
              label={t("conferencia.hermes.chatearCon", { nombre })}
              isMac={isMac}
              tone="neutral"
              onClick={chatear}
            />
          )}
          {!digital && (
            <ControlButton
              icon={silenciado ? MicOff : Mic}
              label={t(silenciado ? "padMock.callControls.reactivar" : "padMock.callControls.silenciar")}
              shortcutKey="M"
              isMac={isMac}
              tone={silenciado ? "active" : "neutral"}
              pressed={silenciado}
              onClick={() => setSilenciado((v) => !v)}
            />
          )}
          <ControlButton
            icon={digital ? LogOut : PhoneOff}
            label={textoSalir}
            shortcutKey="E"
            isMac={isMac}
            tone="destructive"
            onClick={onSalir}
          />
        </div>
      </div>
    </div>
  );
}
