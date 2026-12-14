"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { GripHorizontal, MessagesSquare, Minus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HiloChat, Redactor } from "@/components/pad-mock/conversation-panel";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { AdjuntoChat, MensajeChat } from "@/lib/pad-mock/data";

// Tamaño fijo de la ventana y margen mínimo contra los bordes de la pantalla.
const ANCHO = 400;
const ALTO = 520;
const MARGEN = 8;
// Cada ventana nueva se abre corrida respecto de la anterior, para que no
// queden una exactamente encima de la otra.
const CORRIMIENTO = 28;

// Consulta de un chat o un mail: empieza debajo de las solapas y termina antes
// de donde se le escribe al cliente, para no tapar Enviar.
const ARRIBA_CONSULTA = 122;
const LIBRE_ABAJO_CONSULTA = 318;
const altoConsulta = () => Math.min(ALTO, Math.max(360, window.innerHeight - ARRIBA_CONSULTA - LIBRE_ABAJO_CONSULTA));

/** Deja la ventana entera dentro de la pantalla. */
function dentroDePantalla(x: number, y: number, alto = ALTO) {
  return {
    x: Math.min(Math.max(MARGEN, x), Math.max(MARGEN, window.innerWidth - ANCHO - MARGEN)),
    y: Math.min(Math.max(MARGEN, y), Math.max(MARGEN, window.innerHeight - alto - MARGEN)),
  };
}

// Chat interno entre dos agentes, como ventana flotante sobre el pad: el
// asesor la arrastra desde la cabecera y la deja donde quiera, también encima
// de la interacción del cliente, para consultar a un compañero o a su
// supervisor sin salir de lo que está atendiendo. No toma el centro ni cambia
// la interacción activa.
//
// Mismo criterio que la llamada interna (no hay cliente: sin columna de
// contexto, sin páginas externas, sin tipificación), con el hilo y el
// redactor del chat con clientes sin plantillas: texto con formato, emojis,
// archivos y notas de voz. No ocupa al agente: no cambia su estado y le
// siguen llegando interacciones.
//
// Minimizada no se desmonta (queda oculta): conserva el hilo, lo que se
// estaba escribiendo y la posición. Se vuelve a abrir desde su fila en
// "Internas" del menú izquierdo.
//
// Se abre ya conectado para los dos: no hay aceptación.
//
// MOCK: el otro agente nunca contesta; lo que se escribe (y los archivos) se suma al hilo local. "Simular…" existe
// solo para mostrar el cierre del otro lado. La posición vive en
// la ventana y se pierde al recargar.
// REAL: hermes-worker. Iniciar es POST /api/internal-chats, que lo abre para
// los dos. Los mensajes y los archivos viajan por los mismos chat.send / chat.message /
// chat.upload_request del chat con clientes, identificados por
// internal_chat_id, sobre una conversación de atlas-iris con dos
// participantes de rol asesor. La posición y el minimizado son del navegador:
// no viajan al servidor. Ver
// documentacion/producto/funcionalidades/chats-internos/.
export function ChatInternoVentana({
  nombre,
  finalizadoPorElOtro,
  minimizada,
  orden,
  capa,
  onEnfocar,
  onMinimizar,
  onFinalizar,
  onSimularFinDelOtro,
  junto,
  subtitulo,
  children,
}: {
  /** Nombre del otro agente. */
  nombre: string;
  /** El otro agente finalizó el chat: el hilo queda de solo lectura. */
  finalizadoPorElOtro: boolean;
  /** Oculta (sigue montada); se reabre desde su fila del menú izquierdo. */
  minimizada: boolean;
  /** Número de ventana (0, 1, 2…): corre la posición inicial. */
  orden: number;
  /** Capa: la última ventana tocada queda encima de las demás. */
  capa: number;
  /** Trae la ventana al frente. */
  onEnfocar: () => void;
  onMinimizar: () => void;
  /** Finalizar (abierto) o cerrar (ya finalizado). */
  onFinalizar: () => void;
  onSimularFinDelOtro?: () => void;
  /** Abierta desde una llamada (ATLAS-1639): de qué lado, para no tapar los
   *  controles ni, en la videollamada, los recuadros. */
  junto?: "izquierda" | "derecha";
  /** Consulta de un chat o un mail (ATLAS-1639): la misma ventana con su propio
   *  contenido. Se termina desde la franja de la consulta, no desde acá. */
  subtitulo?: string;
  children?: ReactNode;
}) {
  const t = useT();
  const [mensajes, setMensajes] = useState<MensajeChat[]>([]);
  const [alto] = useState(() => (children ? altoConsulta() : ALTO));
  // Arranca abajo a la derecha, corrida según cuántas ventanas haya.
  const [pos, setPos] = useState(() =>
    dentroDePantalla(
      junto === "izquierda" ? 240 + orden * CORRIMIENTO : window.innerWidth - ANCHO - 24 - orden * CORRIMIENTO,
      children ? ARRIBA_CONSULTA : window.innerHeight - ALTO - (junto ? 150 : 24) - orden * CORRIMIENTO,
      alto
    )
  );
  // Distancia entre el puntero y la esquina de la ventana mientras se arrastra.
  const arrastre = useRef<{ dx: number; dy: number } | null>(null);

  // Suma el mensaje al hilo. REAL: chat.send; el mensaje aparece cuando
  // vuelve su chat.message.
  function enviar(texto: string, adjuntos: AdjuntoChat[]) {
    const hora = new Date().toLocaleTimeString("es-AR", { hour12: false });
    setMensajes((cur) => [
      ...cur,
      { autor: "agente", texto, hora, adjuntos: adjuntos.length > 0 ? adjuntos : undefined },
    ]);
  }

  // Arrastre desde la cabecera. Los botones de la cabecera no arrastran.
  function empezarArrastre(e: ReactPointerEvent<HTMLElement>) {
    if ((e.target as HTMLElement).closest("button")) return;
    arrastre.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function arrastrar(e: ReactPointerEvent<HTMLElement>) {
    if (!arrastre.current) return;
    setPos(dentroDePantalla(e.clientX - arrastre.current.dx, e.clientY - arrastre.current.dy, alto));
  }
  function soltar() {
    arrastre.current = null;
  }

  return (
    <section
      role="dialog"
      aria-label={`${subtitulo ?? t("padMock.chatInterno.titulo")}: ${nombre}`}
      data-testid="chat-interno-ventana"
      hidden={minimizada}
      onPointerDownCapture={onEnfocar}
      className={cn(
        "fixed flex flex-col overflow-hidden rounded-xl border border-border bg-background shadow-2xl",
        minimizada && "hidden"
      )}
      style={{ left: pos.x, top: pos.y, width: ANCHO, height: alto, zIndex: capa }}
    >
      <header
        onPointerDown={empezarArrastre}
        onPointerMove={arrastrar}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        data-testid="chat-interno-cabecera"
        className="flex shrink-0 cursor-grab touch-none items-center gap-2 border-b border-border bg-muted/50 px-3 py-2 select-none active:cursor-grabbing"
      >
        <GripHorizontal className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <MessagesSquare className="size-4 shrink-0 text-muted-foreground" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-semibold" data-testid="chat-interno-nombre">
            {nombre}
          </span>
          <span className="text-xs text-muted-foreground">{subtitulo ?? t("padMock.chatInterno.titulo")}</span>
        </div>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={t("padMock.chatInterno.minimizar")}
          title={t("padMock.chatInterno.minimizar")}
          data-testid="chat-interno-minimizar"
          onClick={onMinimizar}
        >
          <Minus className="size-4" />
        </Button>
        {!children && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="gap-1.5"
          data-testid="chat-interno-finalizar"
          onClick={onFinalizar}
        >
          <X className="size-4" />
          {finalizadoPorElOtro
            ? t("padMock.chatInterno.cerrar")
            : t("padMock.chatInterno.finalizar")}
        </Button>
        )}
      </header>

      {children ? <div className="min-h-0 flex-1">{children}</div> : (
      <>
      <div className="min-h-0 flex-1">
        {mensajes.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">
            {t("padMock.chatInterno.vacio", { nombre })}
          </p>
        ) : (
          <HiloChat mensajes={mensajes} />
        )}
      </div>
      {finalizadoPorElOtro ? (
        <p
          className="shrink-0 border-t border-border px-4 py-3 text-center text-sm text-muted-foreground"
          data-testid="chat-interno-finalizado"
        >
          {t("padMock.chatInterno.finalizadoPorElOtro", { nombre })}
        </p>
      ) : (
        <Redactor onEnviar={enviar} sinPlantillas />
      )}
      {onSimularFinDelOtro && !finalizadoPorElOtro && (
        <button
          type="button"
          onClick={onSimularFinDelOtro}
          className="shrink-0 pb-2 text-center text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
        >
          {t("padMock.chatInterno.simularFinDelOtro")}
        </button>
      )}
      </>
      )}
    </section>
  );
}
