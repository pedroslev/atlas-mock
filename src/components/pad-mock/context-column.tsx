"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  User,
  History,
  Eye,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useT, type TranslateFn } from "@/lib/i18n";
import { CANAL_ICON, type HistorialEntrada } from "@/lib/pad-mock/data";
import { ALTO_CABECERA_COLUMNA } from "@/lib/pad-mock/layout";
import { HistorialDetailDialog } from "@/components/pad-mock/historial-detail-dialog";
import { ConversacionChatDialog } from "@/components/pad-mock/conversacion-chat";
import { ConversacionMailDialog } from "@/components/pad-mock/conversacion-mail";
import { ResizeHandle } from "@/components/pad-mock/resize-handle";

// En un chat no hay teléfono: la ficha muestra el nombre del cliente.
type ClienteMock = {
  telefono?: string;
  nombre?: string;
  campania: string;
};

// Tipificación se mudó a la barra de controles de la interacción (siempre
// visible, junto a "Cerrar interacción") — ya no vive en este acordeón.
// Copiloto y Notas se retiraron a pedido para esta fase.
type SeccionId = "cliente" | "historial";

function secciones(t: TranslateFn): { id: SeccionId; label: string; icon: typeof User }[] {
  return [
    { id: "cliente", label: t("padMock.contextColumn.cliente"), icon: User },
    { id: "historial", label: t("padMock.contextColumn.historial"), icon: History },
  ];
}

// A pedido: siempre arranca igual — Cliente e Historial abiertas.
const SECCIONES_ABIERTAS_INIT: SeccionId[] = ["cliente", "historial"];
const HISTORIAL_VISIBLE_INICIAL = 3;
const ANCHO_MIN = 220;
const ANCHO_MAX = 420;
const ANCHO_INICIAL = 240;

// Acordeón 100% React (sin <details>/onToggle nativo — ese combo controlado
// se desincronizaba al cambiar de interacción). Un botón + render condicional,
// nada de estado del navegador que React tenga que perseguir.
function Seccion({
  label,
  icon: Icon,
  abierta,
  onToggle,
  children,
}: {
  label: string;
  icon: typeof User;
  abierta: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-border">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={abierta}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-medium"
      >
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        <span className="flex-1">{label}</span>
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform",
            abierta && "rotate-180"
          )}
        />
      </button>
      {abierta && <div className="px-3 pb-3">{children}</div>}
    </div>
  );
}

function HistorialItem({
  entrada,
  onVerMas,
  onVerConversacion,
}: {
  entrada: HistorialEntrada;
  onVerMas: () => void;
  /** Solo en un chat con conversación guardada. */
  onVerConversacion?: () => void;
}) {
  const t = useT();
  const Icon = CANAL_ICON[entrada.canal];
  return (
    <div className="rounded-md border border-border">
      <div className="flex items-center gap-1.5 px-2 py-1.5 text-xs">
        <Icon className="size-3 shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate font-medium">{entrada.fecha}</span>
        <Badge
          variant={
            entrada.estado === "Resuelto"
              ? "success"
              : entrada.estado === "Derivado a nivel 2"
                ? "info"
                : "warning"
          }
        >
          {entrada.estado}
        </Badge>
      </div>
      {/* Con "Ver conversación" (chats) no entran dos botones al lado del
          resumen en la columna angosta: los dos van en una fila abajo. */}
      <div className="flex flex-col gap-1 border-t border-border px-2 py-1.5">
        <p className="text-xs text-muted-foreground">{entrada.resumen}</p>
        <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
          {onVerConversacion && (
            <button
              type="button"
              onClick={onVerConversacion}
              className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <MessageCircle className="size-3" />
              {t("padMock.historial.verConversacion")}
            </button>
          )}
          <button
            type="button"
            onClick={onVerMas}
            className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <Eye className="size-3" />
            {t("padMock.contextColumn.verMasDetalle")}
          </button>
        </div>
      </div>
    </div>
  );
}

// Brief §5 — acordeón, cada sección se abre/cierra por separado. Colapsa a una
// tira de íconos verticales; un click sobre un ícono reabre la columna con esa
// sección puntual abierta. Ancho ajustable (ResizeHandle en el borde
// izquierdo) — a pedido, tanto esta columna como el menú se pueden acomodar.
export function ContextColumn({
  colapsada,
  onToggle,
  cliente,
  historial,
}: {
  colapsada: boolean;
  onToggle: () => void;
  cliente: ClienteMock;
  historial: HistorialEntrada[];
}) {
  const t = useT();
  const SECCIONES = secciones(t);
  const [abiertas, setAbiertas] = useState<Set<SeccionId>>(new Set(SECCIONES_ABIERTAS_INIT));
  const [historialCompleto, setHistorialCompleto] = useState(false);
  const [detalleId, setDetalleId] = useState<string | null>(null);
  const [conversacionId, setConversacionId] = useState<string | null>(null);
  const [ancho, setAncho] = useState(ANCHO_INICIAL);

  function toggle(id: SeccionId) {
    setAbiertas((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function abrirDesdeColapsada(id: SeccionId) {
    setAbiertas(new Set([id]));
    onToggle();
  }

  const historialVisible = historialCompleto ? historial : historial.slice(0, HISTORIAL_VISIBLE_INICIAL);
  const detalle = historial.find((h) => h.id === detalleId);
  const conversacion = historial.find((h) => h.id === conversacionId);

  if (colapsada) {
    return (
      <div className="flex w-12 shrink-0 flex-col items-center gap-2 border-l border-border bg-card py-2">
        <Button variant="ghost" size="icon-sm" aria-label={t("padMock.contextColumn.expandirContexto")} onClick={onToggle}>
          <ChevronsLeft className="size-4" />
        </Button>
        <div className="flex flex-col gap-1.5">
          {SECCIONES.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant="ghost"
              size="icon-sm"
              aria-label={label}
              title={label}
              onClick={() => abrirDesdeColapsada(id)}
            >
              <Icon className="size-4" />
            </Button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex shrink-0 flex-col border-l border-border bg-card" style={{ width: ancho }}>
      <ResizeHandle side="left" onResize={(d) => setAncho((w) => Math.min(ANCHO_MAX, Math.max(ANCHO_MIN, w + d)))} />
      {/* ALTO_CABECERA_COLUMNA: mismo alto que la barra de solapas de
          CenterColumn (fuente única compartida — ver layout.ts), para que
          las dos columnas arranquen alineadas. */}
      <div
        className={cn(
          ALTO_CABECERA_COLUMNA,
          "flex shrink-0 items-center justify-between border-b border-border px-3"
        )}
      >
        <span className="text-[0.65rem] font-semibold tracking-wide text-muted-foreground uppercase">
          {t("padMock.contextColumn.contexto")}
        </span>
        <Button variant="ghost" size="icon-sm" aria-label={t("padMock.contextColumn.colapsarContexto")} onClick={onToggle}>
          <ChevronsRight className="size-3.5" />
        </Button>
      </div>

      {/* scrollbar-gutter:stable — a pedido: al contraer un acordeón, el
          contenido a veces deja de necesitar scroll y la scrollbar del
          navegador desaparece, corriendo todo (chevrons incluidos) unos
          px hacia el borde. Reservando el espacio siempre, aparezca o no
          la scrollbar, esas posiciones quedan fijas. */}
      <div className="flex-1 overflow-y-auto [scrollbar-gutter:stable]">
        <Seccion
          label={t("padMock.contextColumn.cliente")}
          icon={User}
          abierta={abiertas.has("cliente")}
          onToggle={() => toggle("cliente")}
        >
          <dl className="flex flex-col gap-1.5 text-xs">
            {cliente.nombre ? (
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">{t("padMock.contextColumn.nombre")}</dt>
                <dd className="text-right">{cliente.nombre}</dd>
              </div>
            ) : (
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">{t("padMock.contextColumn.telefono")}</dt>
                <dd className="text-right tabular-nums">{cliente.telefono}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">{t("padMock.contextColumn.campania")}</dt>
              <dd className="text-right font-medium">{cliente.campania}</dd>
            </div>
          </dl>
        </Seccion>

        <Seccion
          label={t("padMock.contextColumn.historial")}
          icon={History}
          abierta={abiertas.has("historial")}
          onToggle={() => toggle("historial")}
        >
          <div className="flex flex-col gap-1.5">
            {historial.length === 0 && (
              <p className="text-xs text-muted-foreground">{t("padMock.contextColumn.historialVacio")}</p>
            )}
            {historialVisible.map((h) => (
              <HistorialItem
                key={h.id}
                entrada={h}
                onVerMas={() => setDetalleId(h.id)}
                onVerConversacion={
                  (h.canal === "chat" && h.conversacion) || (h.canal === "mail" && h.hiloMail)
                    ? () => setConversacionId(h.id)
                    : undefined
                }
              />
            ))}
            {!historialCompleto && historial.length > HISTORIAL_VISIBLE_INICIAL && (
              <button
                type="button"
                onClick={() => setHistorialCompleto(true)}
                className="text-xs font-medium text-primary hover:underline"
              >
                {t("padMock.contextColumn.verMas", { n: historial.length - HISTORIAL_VISIBLE_INICIAL })}
              </button>
            )}
          </div>
        </Seccion>
      </div>

      <HistorialDetailDialog entrada={detalle} open={detalleId !== null} onOpenChange={(o) => !o && setDetalleId(null)} />
      {conversacion?.hiloMail && (
        <ConversacionMailDialog
          open
          onOpenChange={(o) => !o && setConversacionId(null)}
          titulo={`${t("padMock.centerColumn.mail")} · ${conversacion.fecha} · ${conversacion.agente}`}
          hilo={conversacion.hiloMail}
        />
      )}
      {conversacion?.conversacion && (
        <ConversacionChatDialog
          open
          onOpenChange={(o) => !o && setConversacionId(null)}
          titulo={`${t("padMock.historial.chat")} · ${conversacion.fecha} · ${conversacion.agente}`}
          mensajes={conversacion.conversacion}
        />
      )}
    </div>
  );
}
