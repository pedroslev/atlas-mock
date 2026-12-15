"use client";

import { useState } from "react";
import { ChevronsLeft, ChevronsRight, ExternalLink, Home, LayoutGrid, Link2, Plus } from "lucide-react";
import { consultaSinLeer, resumirConferencia, type ConferenciaGuardada } from "@/components/pad-mock/conferencia";
import { Badge } from "@/components/ui/badge";
import { Kbd } from "@/components/ui/kbd";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { AgentStatusSelectorMock } from "@/components/pad-mock/agent-status-selector-mock";
import { NewInteractionDialog } from "@/components/pad-mock/new-interaction-dialog";
import { ResizeHandle } from "@/components/pad-mock/resize-handle";
import { useNow, formatDuration } from "@/lib/pad-mock/use-now";
import {
  accesosRapidosMock,
  CANAL_ICON,
  formatEspera,
  type AgenteDirectorio,
  type CampaniaSaliente,
  type CuentaSaliente,
  type FilaCola,
  type PaginaExterna,
  type EstadoForzado,
} from "@/lib/pad-mock/data";

// A pedido: por ahora el ícono de accesos rápidos no es configurable por
// ítem (ni menú ni interacción) — todos comparten este mismo genérico.
const ICONO_ACCESO_RAPIDO = Link2;

// Chat interno recibido y todavía sin abrir: titila fuerte (fondo primario
// que se apaga y prende, animación `titilar` de globals.css) para que el
// asesor lo vea sin que se le abra la ventana encima de lo que hace.
const FILA_SIN_VER =
  "animate-[titilar_0.9s_ease-in-out_infinite] bg-primary font-medium text-primary-foreground [&_*]:text-primary-foreground [&_kbd]:bg-white/20";

// A pedido: "Mi turno" e "Historial" se unifican en un solo destino,
// "Inicio" — la misma pantalla a la que ya se entra al arrancar el pad sin
// interacciones activas, ahora también accesible desde el menú en
// cualquier momento (con o sin interacción activa).
export type Modo = "interaccion" | "inicio";

const ANCHO_MIN = 168;
const ANCHO_MAX = 320;
const ANCHO_INICIAL = 200;

// Mismo patrón visual que el sidenav REAL de Hermes: bloque de estado
// arriba, ítems de navegación abajo. A diferencia del real, este colapsa a
// pedido explícito del agente (botón), no solo por viewport angosto, y su
// ancho expandido es ajustable a mano (ResizeHandle). La cola (brief §3)
// vive acá, entre el estado y el resto de la navegación — cada fila abre esa
// interacción, reemplazando la vieja solapa única "Llamada".
export function LeftNav({
  modo,
  onModo,
  cola,
  conferencias,
  finalizadas,
  chatsInternosAbiertos,
  interaccionActivaId,
  onSeleccionarInteraccion,
  onIniciarInteraccion,
  onLlamarInterno,
  onChatearInterno,
  accesoActivoId,
  onAbrirAcceso,
  enEspera,
  holdStartedAt,
  estadoAgenteId,
  estadoAgenteDesde,
  onEstadoAgenteChange,
  ultimaCampaniaId,
  ultimaCuentaId,
  estadoSistema,
  sinNuevas = false,
}: {
  modo: Modo;
  onModo: (m: Modo) => void;
  /** Ordenada: primero las interacciones de cliente, después las internas. */
  cola: FilaCola[];
  /** Consulta o conferencia en curso de cada interacción. */
  conferencias: Record<string, ConferenciaGuardada>;
  finalizadas: string[];
  /** Chats internos con la ventana flotante abierta (no minimizada). */
  chatsInternosAbiertos: string[];
  interaccionActivaId: string | null;
  onSeleccionarInteraccion: (id: string) => void;
  onIniciarInteraccion: (campania: CampaniaSaliente, cuenta: CuentaSaliente, numero: string) => void;
  onLlamarInterno: (agente: AgenteDirectorio) => void;
  onChatearInterno: (agente: AgenteDirectorio) => void;
  accesoActivoId: string | null;
  onAbrirAcceso: (id: string) => void;
  enEspera: boolean;
  holdStartedAt: number | null;
  estadoAgenteId: string;
  estadoAgenteDesde: number;
  onEstadoAgenteChange: (id: string) => void;
  ultimaCampaniaId?: string;
  ultimaCuentaId?: string;
  estadoSistema?: EstadoForzado & { desde?: number; eligeDespues?: boolean };
  /** Sin micrófono o parlante no se puede iniciar ninguna interacción. */
  sinNuevas?: boolean;
}) {
  const t = useT();
  const [colapsado, setColapsado] = useState(false);
  const [ancho, setAncho] = useState(ANCHO_INICIAL);
  const [nuevaInteraccionAbierta, setNuevaInteraccionAbierta] = useState(false);
  if (sinNuevas && nuevaInteraccionAbierta) setNuevaInteraccionAbierta(false);
  // Tickea siempre: lo usa tanto el cronómetro del estado del agente (arriba
  // del todo) como el tiempo en espera de la fila en Hold.
  const now = useNow(true);
  const cronometroEstado = formatDuration(Math.max(0, Math.floor((now - estadoAgenteDesde) / 1000)));
  // Inicio se ve tanto si el agente lo eligió explícitamente desde el menú
  // como si es simplemente lo que se muestra por defecto (sin interacción
  // activa) — el botón del menú tiene que marcarse como activo en los dos
  // casos. Pero NO si hay un acceso rápido abierto (pad-mock-shell.tsx tapa
  // todo el contenido con QuickAccessOverlay en ese caso): antes el botón
  // se quedaba marcado como seleccionado aunque lo que se viera fuera otra
  // sección del menú.
  const mostrarInicio =
    accesoActivoId === null && (modo === "inicio" || interaccionActivaId === null);

  // Solo externo ("pestana"/"blank"): abre el link directo en pestaña nueva
  // y no queda marcado como seleccionado — a pedido, no debe "posicionarse"
  // ahí como si fuera un acceso embebido.
  function manejarAcceso(a: PaginaExterna) {
    if (a.modo === "pestana") {
      window.open(a.url, "_blank", "noopener,noreferrer");
      return;
    }
    onAbrirAcceso(a.id);
  }

  const dialogos = (
    <>
      <NewInteractionDialog
        open={nuevaInteraccionAbierta}
        onOpenChange={setNuevaInteraccionAbierta}
        onContactar={onIniciarInteraccion}
        onLlamarInterno={onLlamarInterno}
        onChatearInterno={onChatearInterno}
        campaniaIdInicial={ultimaCampaniaId}
        cuentaIdInicial={ultimaCuentaId}
      />
    </>
  );

  // La cola llega ordenada: primero las interacciones de cliente, después
  // las internas. El número de Alt+N es la posición en esa lista completa.
  const clientes = cola.filter((f) => !f.interno);
  const internas = cola.filter((f) => f.interno);
  // Una interacción está activa si es la que se ve en el centro; un chat
  // interno, si su ventana flotante está abierta.
  const esActiva = (f: FilaCola) =>
    f.chatInterno
      ? chatsInternosAbiertos.includes(f.id)
      : accesoActivoId === null && modo === "interaccion" && f.id === interaccionActivaId;

  // Consulta en un chat o un mail: mensajes sin leer, del lado de quien consulta
  // y del de quien la recibe. La consulta no tiene fila propia: es parte de la
  // interacción, así que se avisa en la suya.
  const sinLeer = (f: FilaCola) => {
    if (f.porAceptar || finalizadas.includes(f.id)) return 0;
    if (f.consultaDe) return f.consultaDe.fase === "consulta" ? f.consultaDe.mensajes.length - f.consultaDe.vistos : 0;
    return f.canal === "chat" || f.canal === "mail" ? consultaSinLeer(conferencias[f.id]) : 0;
  };

  // Fila del menú expandido (la misma para las dos secciones).
  const filaExpandida = (f: FilaCola) => {
    const i = cola.indexOf(f);
    const Icon = CANAL_ICON[f.canal];
            const activa = esActiva(f);
            const enCurso = finalizadas.includes(f.id) ? undefined : conferencias[f.id];
            // Consulta recibida: a la par de las demás, con su etiqueta.
            const recibida = f.consultaDe && {
              texto: t(f.consultaDe.fase === "conferencia" ? "conferencia.hermes.corto.conferencia" : "conferencia.recibida.corto"),
              tono: f.consultaDe.fase === "conferencia" ? ("success" as const) : ("info" as const),
            };
            const resumen =
              recibida ??
              (enCurso &&
                resumirConferencia(t, enCurso, { digital: f.canal === "chat" || f.canal === "mail", corto: true }));
            // En espera: la activa con Hold, o una llamada interna que quedó
            // retenida por una entrante con atención forzada.
            const desdeHold = activa && enEspera ? holdStartedAt : (f.retenidaDesde ?? null);
            const enHold = desdeHold !== null;
            const tiempo = enHold
              ? formatDuration(Math.max(0, Math.floor((now - desdeHold) / 1000)))
              : formatEspera(f.esperaSeg);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onSeleccionarInteraccion(f.id)}
                aria-current={activa ? "true" : undefined}
                aria-keyshortcuts={`Alt+${i + 1}`}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-left text-xs transition-colors",
                  f.chatSinVer
                    ? FILA_SIN_VER
                    : activa
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60"
                )}
              >
                <Icon className={cn("size-3.5 shrink-0", f.porAceptar && "animate-pulse text-primary")} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium tabular-nums">{f.numeroCliente}</span>
                  {resumen && (
                    <span className="mt-0.5 flex min-w-0 items-center gap-1">
                      <Badge variant={resumen.tono} className="h-4 min-w-0 justify-start px-1.5 text-[0.6rem]">
                        <span className="truncate">{resumen.texto}</span>
                      </Badge>
                      {sinLeer(f) > 0 && (
                        <span
                          aria-label={t("conferencia.hermes.sinLeer", { n: sinLeer(f) })}
                          title={t("conferencia.hermes.sinLeer", { n: sinLeer(f) })}
                          className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-[0.6rem] font-semibold text-primary-foreground"
                        >
                          {sinLeer(f)}
                        </span>
                      )}
                    </span>
                  )}
                  {f.porAceptar && (
                    <span className="truncate text-[0.65rem] font-medium text-primary">
                      {f.canal !== "chat" && f.canal !== "mail" ? t("padMock.webcallEntrante.sonando") : t("padMock.chatEntrante.porAceptar")}
                    </span>
                  )}
                  {f.interno && (
                    <span className="truncate text-[0.65rem] text-muted-foreground">
                      {f.chatInterno
                        ? t(f.chatSinVer ? "padMock.chatInterno.nuevo" : "padMock.chatInterno.titulo")
                        : f.sonando
                          ? "Llamando…"
                          : t("padMock.llamadaInterna.titulo")}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "shrink-0 font-mono text-[0.65rem] tabular-nums",
                    enHold ? "font-semibold text-warning" : "text-muted-foreground"
                  )}
                >
                  {tiempo}
                </span>
                <Kbd className="shrink-0">Alt {i + 1}</Kbd>
              </button>
            );
  };

  // Fila del menú colapsado: solo el ícono.
  const filaColapsada = (f: FilaCola) => {
    const i = cola.indexOf(f);
    const Icon = CANAL_ICON[f.canal];
    const activa = esActiva(f);
    return (
      <button
        key={f.id}
        type="button"
        title={`${f.numeroCliente} · Alt+${i + 1}`}
        onClick={() => onSeleccionarInteraccion(f.id)}
        aria-current={activa ? "true" : undefined}
        className={cn(
          "relative flex size-8 items-center justify-center rounded-lg transition-colors",
          f.chatSinVer
            ? FILA_SIN_VER
            : activa
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "hover:bg-sidebar-accent/60"
        )}
      >
        <Icon className={cn("size-4", f.porAceptar && "animate-pulse text-primary")} />
        {sinLeer(f) > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.6rem] font-semibold text-primary-foreground">
            {sinLeer(f)}
          </span>
        )}
      </button>
    );
  };

  if (colapsado) {
    return (
      <aside className="flex h-full w-12 shrink-0 flex-col items-center gap-2 border-r border-sidebar-border bg-sidebar p-1.5 text-sidebar-foreground">
        <Button variant="ghost" size="icon-sm" aria-label={t("padMock.leftNav.expandirMenu")} onClick={() => setColapsado(false)}>
          <ChevronsRight className="size-4" />
        </Button>

        <AgentStatusSelectorMock
          colapsado
          estadoId={estadoAgenteId}
          onEstadoIdChange={onEstadoAgenteChange}
          cronometro={cronometroEstado}
          estadoSistema={estadoSistema}
        />

        {/* Cola: alto natural, con un tope (max-h) + scroll propio para
            cuando hay muchas filas — a diferencia de flex-1, no fuerza el
            bloque a estirarse cuando está vacía o corta. */}
        <div className="flex max-h-[50vh] min-h-0 flex-col gap-1 overflow-y-auto">
          {clientes.map(filaColapsada)}
        </div>

        {/* Internas: abajo, pegadas a Accesos rápidos y lejos de las de
            cliente, para que el asesor no las confunda (ver menú expandido). */}
        {internas.length > 0 && (
          <div className="mt-auto flex max-h-[30vh] min-h-0 shrink-0 flex-col gap-1 overflow-y-auto border-t border-sidebar-border pt-2">
            {internas.map(filaColapsada)}
          </div>
        )}

        {/* Accesos rápidos — a pedido, siempre justificado abajo (mt-auto),
            no pegado a donde termine la cola: su posición no debe saltar
            según cuántas interacciones haya en curso. Si hay internas, el
            mt-auto lo toman ellas y Accesos rápidos queda justo debajo. */}
        <div className={cn("flex max-h-[6.5rem] shrink-0 flex-col gap-1 overflow-y-auto border-t border-sidebar-border pt-2", internas.length === 0 && "mt-auto")}>
          {accesosRapidosMock.map((a) => (
            <button
              key={a.id}
              type="button"
              title={a.nombre}
              onClick={() => manejarAcceso(a)}
              aria-current={accesoActivoId === a.id ? "true" : undefined}
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-lg",
                accesoActivoId === a.id ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/60"
              )}
            >
              <ICONO_ACCESO_RAPIDO className="size-4" />
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1 border-t border-sidebar-border pt-1.5">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("padMock.leftNav.inicio")}
            title={t("padMock.leftNav.inicio")}
            onClick={() => onModo("inicio")}
            className={cn(mostrarInicio && "bg-sidebar-accent text-sidebar-accent-foreground")}
          >
            <Home className="size-4" />
          </Button>
        </div>

        {dialogos}
      </aside>
    );
  }

  return (
    <aside
      className="relative flex h-full shrink-0 flex-col gap-2 border-r border-sidebar-border bg-sidebar p-2 text-sidebar-foreground"
      style={{ width: ancho }}
    >
      <ResizeHandle side="right" onResize={(d) => setAncho((w) => Math.min(ANCHO_MAX, Math.max(ANCHO_MIN, w + d)))} />

      <div className="flex items-center justify-between">
        <span className="px-1 text-[0.65rem] font-medium text-muted-foreground">{t("padMock.leftNav.miEstado")}</span>
        <Button variant="ghost" size="icon-sm" aria-label={t("padMock.leftNav.contraerMenu")} onClick={() => setColapsado(true)}>
          <ChevronsLeft className="size-3.5" />
        </Button>
      </div>
      <div className="-mt-1 border-b border-sidebar-border pb-2">
        <AgentStatusSelectorMock
          colapsado={false}
          estadoId={estadoAgenteId}
          onEstadoIdChange={onEstadoAgenteChange}
          cronometro={cronometroEstado}
          estadoSistema={estadoSistema}
        />
      </div>

      {/* Cola — alto natural, con un tope (max-h) + scroll propio para
          cuando hay muchas filas, en vez de flex-1 (que forzaba el bloque
          a estirarse aunque estuviera vacío o corto — a pedido, ver
          Accesos rápidos más abajo). Alt+N salta a la fila N (ver el
          listener global en pad-mock-shell.tsx). Si la interacción activa
          está en Hold, su fila muestra el tiempo en espera (ámbar) en vez
          del tiempo de cola original. */}
      <div className="flex max-h-[50vh] min-h-0 flex-col gap-1 overflow-y-auto">
        <div className="flex items-center justify-between px-1">
          <span className="text-[0.65rem] font-medium text-muted-foreground">{t("padMock.leftNav.interaccionesEnCurso")}</span>
          <button
            type="button"
            aria-label={t("padMock.leftNav.iniciarInteraccion")}
            title={t(sinNuevas ? "audio.conexion.sinNuevas" : "padMock.leftNav.iniciarInteraccion")}
            disabled={sinNuevas}
            onClick={() => setNuevaInteraccionAbierta(true)}
            className="flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
        <div className="flex flex-col gap-0.5">
          {clientes.length === 0 && (
            <p className="px-1.5 py-1 text-xs text-muted-foreground italic">{t("padMock.leftNav.sinInteracciones")}</p>
          )}
          {clientes.map(filaExpandida)}
        </div>
      </div>

      {/* Internas: llamadas y chats con otros agentes. Van abajo, justo
          encima de Accesos rápidos y lejos de las interacciones de cliente,
          para que el asesor no las confunda (a pedido). La fila de un chat
          interno abre su ventana flotante, no cambia la interacción activa. */}
      {internas.length > 0 && (
        <div
          className="mt-auto flex max-h-[30vh] min-h-0 shrink-0 flex-col gap-1 border-t border-sidebar-border pt-2"
          data-testid="left-nav-internas"
        >
          <span className="px-1 text-[0.65rem] font-medium text-muted-foreground">
            {t("padMock.leftNav.internas")}
          </span>
          <div className="flex min-h-0 flex-col gap-0.5 overflow-y-auto">{internas.map(filaExpandida)}</div>
        </div>
      )}

      {/* Accesos rápidos ("shortcut buttons") — no pertenecen a ninguna
          interacción puntual. Ícono genérico compartido (a pedido, por
          ahora no es configurable por ítem — ver ICONO_ACCESO_RAPIDO). Al
          elegir uno, pad-mock-shell.tsx tapa TODO el área de contenido
          (menos este menú y el navbar) con QuickAccessOverlay — no es un
          modal. A pedido, la lista muestra como máximo 3 accesos y el
          resto queda atrás de scroll propio (max-h calculado para 3 filas
          de 28px + 2 gaps de 2px). mt-auto: a pedido, siempre justificado
          abajo — no pegado a donde termine la cola, para que su posición
          no salte según cuántas interacciones haya en curso. Si hay
          internas, el mt-auto lo toman ellas y esto queda justo debajo. */}
      <div className={cn("flex shrink-0 flex-col gap-1 border-t border-sidebar-border pt-2", internas.length === 0 && "mt-auto")}>
        <span className="px-1 text-[0.65rem] font-medium text-muted-foreground">{t("padMock.leftNav.accesosRapidos")}</span>
        <div className="flex max-h-[5.5rem] flex-col gap-0.5 overflow-y-auto">
        {accesosRapidosMock.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => manejarAcceso(a)}
            aria-current={accesoActivoId === a.id ? "true" : undefined}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-left text-xs transition-colors",
              accesoActivoId === a.id
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60"
            )}
          >
            <ICONO_ACCESO_RAPIDO className="size-3.5 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{a.nombre}</span>
            {a.modo === "pestana" ? (
              <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
            ) : (
              <LayoutGrid className="size-3 shrink-0 text-muted-foreground" />
            )}
          </button>
        ))}
        </div>
      </div>

      {/* Inicio — unifica lo que antes eran "Mi turno" e "Historial" como
          solapas separadas (a pedido). Va justo debajo de Accesos rápidos,
          sin mt-auto propio: Accesos rápidos ya reclamó el espacio libre,
          si los dos tuvieran mt-auto competirían y se separarían. */}
      <div className="flex shrink-0 flex-col gap-0.5 border-t border-sidebar-border pt-1.5">
        <button
          type="button"
          onClick={() => onModo("inicio")}
          aria-current={mostrarInicio ? "true" : undefined}
          className={cn(
            "flex h-8 w-full items-center gap-2 rounded-lg px-2 text-xs transition-colors",
            mostrarInicio
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60"
          )}
        >
          <Home className="size-4 shrink-0" />
          {t("padMock.leftNav.inicio")}
        </button>
      </div>

      {dialogos}
    </aside>
  );
}
