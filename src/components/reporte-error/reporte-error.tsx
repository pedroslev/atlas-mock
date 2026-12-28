"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Check, Copy, MessageSquareWarning, TriangleAlert, X } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { EtiquetaAlternada } from "@/components/layout/etiqueta-alternada";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLocale, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Reporte de errores de Olimpo y Hermes (Spike ATLAS-1864). Un reporte NO es
// un ticket: es una línea de log (Loki) con la descripción del usuario y el
// momento, para que soporte la encuentre desde Zeus (/admin/errores).
// MOCK: no se envía nada; el diálogo solo muestra la confirmación.

const MAX_DESCRIPCION = 1000;

/**
 * Código de referencia: los primeros 8 caracteres del `request_id` en
 * mayúscula. Es lo que el usuario le dicta a soporte y lo que se busca en Zeus.
 */
export function codigoDe(requestId: string): string {
  return requestId.slice(0, 8).toUpperCase();
}

/** request_id nuevo del pedido simulado (en el real lo genera el front y viaja en el header). */
export function nuevoRequestId(): string {
  return crypto.randomUUID();
}

// --- Interacción en curso (solo Hermes) -----------------------------------
// El header del pad vive fuera de PadMockShell, que es dueño de la cola. El
// shell publica acá la interacción abierta para que el diálogo la adjunte.
let interaccionEnCurso: string | null = null;
const oyentes = new Set<() => void>();

export function setInteraccionEnCurso(valor: string | null) {
  if (valor === interaccionEnCurso) return;
  interaccionEnCurso = valor;
  oyentes.forEach((o) => o());
}

function useInteraccionEnCurso() {
  return useSyncExternalStore(
    (cb) => {
      oyentes.add(cb);
      return () => oyentes.delete(cb);
    },
    () => interaccionEnCurso,
    () => null
  );
}

// Botón de copiar el código, con el "Copiado" por 1,5 s (mismo patrón que
// las claves de API).
function CopiarCodigo({ codigo, testId }: { codigo: string; testId: string }) {
  const t = useT();
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    await navigator.clipboard.writeText(codigo);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  return (
    <Button variant="outline" size="sm" onClick={copiar} data-testid={testId}>
      {copiado ? <Check /> : <Copy />}
      <EtiquetaAlternada activa={copiado} si={t("reporteError.copiado")} no={t("reporteError.copiar")} />
    </Button>
  );
}

// Código monoespaciado + copiar: se repite en el estado Fallido y en la
// confirmación del diálogo.
function CodigoCopiable({ codigo, testId }: { codigo: string; testId: string }) {
  return (
    <div className="flex items-center gap-2">
      <code className="rounded-md bg-muted px-2 py-1 font-mono text-sm font-semibold tracking-wider">{codigo}</code>
      <CopiarCodigo codigo={codigo} testId={testId} />
    </div>
  );
}

/**
 * Estado "Fallido" (ADR-RESILIENCIA-003): mensaje genérico idéntico en Olimpo
 * y Hermes, con el código para copiar y el botón Reportar.
 * - `bloqueante`: reemplaza el contenido (una lectura que falló).
 * - aviso (default): banda no bloqueante sobre el formulario (una escritura
 *   que falló); el formulario queda como estaba. `onCerrar` la descarta.
 */
export function EstadoFallido({
  codigo,
  bloqueante = false,
  onCerrar,
}: {
  codigo: string;
  bloqueante?: boolean;
  onCerrar?: () => void;
}) {
  const t = useT();
  const [reportando, setReportando] = useState(false);

  return (
    <div
      role="alert"
      data-testid={bloqueante ? "estado-fallido-bloqueante" : "estado-fallido-aviso"}
      className={cn(
        "flex gap-3",
        bloqueante
          ? "flex-1 flex-col items-center justify-center rounded-xl border border-border bg-card px-6 py-16 text-center"
          : "items-start rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm"
      )}
    >
      <TriangleAlert className={cn("shrink-0 text-destructive", bloqueante ? "size-8" : "mt-0.5 size-4")} />
      <div className={cn("flex flex-1 flex-col gap-2", bloqueante && "items-center")}>
        <p className="font-medium">{t("reporteError.fallido.titulo")}</p>
        <p className="text-muted-foreground">{t("reporteError.fallido.instruccion")}</p>
        <div className={cn("flex flex-wrap items-center gap-2", bloqueante && "justify-center")}>
          <CodigoCopiable codigo={codigo} testId="estado-fallido-copiar" />
          <Button size="sm" variant="ghost" onClick={() => setReportando(true)} data-testid="estado-fallido-reportar">
            <MessageSquareWarning />
            {t("reporteError.reportar")}
          </Button>
        </div>
      </div>
      {onCerrar && (
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={onCerrar}
          aria-label={t("common.acciones.cerrar")}
          data-testid="estado-fallido-cerrar"
        >
          <X />
        </Button>
      )}
      <DialogoReportar open={reportando} onOpenChange={setReportando} codigoError={codigo} />
    </div>
  );
}

/**
 * Diálogo "Reportar un problema". Con `codigoError` (viene de un Fallido) el
 * reporte usa ese código; sin él, el del propio envío. Junta solo el contexto
 * que la pantalla ya conoce: hora, ruta, app e interacción abierta (Hermes).
 */
export function DialogoReportar({
  open,
  onOpenChange,
  codigoError,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  codigoError?: string;
}) {
  const t = useT();
  const { locale } = useLocale();
  const pathname = usePathname();
  const interaccion = useInteraccionEnCurso();
  const [descripcion, setDescripcion] = useState("");
  // Hora en que se abrió el diálogo: es el momento que el usuario reporta.
  const [hora, setHora] = useState<Date | null>(null);
  const [enviado, setEnviado] = useState<string | null>(null);

  const enHermes = pathname.startsWith("/pad");
  const app = enHermes ? "hermes-front" : "olimpo-front";

  // Al abrir se fija la hora; al cerrar se limpia para el próximo reporte.
  // Se ajusta en render (no en un efecto) porque `open` lo maneja el padre.
  if (open && hora === null) setHora(new Date());
  if (!open && hora !== null) {
    setHora(null);
    setDescripcion("");
    setEnviado(null);
  }

  function enviar() {
    // MOCK: el real manda la línea de log al backend de la app y vuelve su request_id.
    setEnviado(codigoError ?? codigoDe(nuevoRequestId()));
  }

  const horaTexto = hora?.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) ?? "";
  const contexto: [string, string][] = [
    [t("reporteError.contexto.hora"), horaTexto],
    [t("reporteError.contexto.pantalla"), pathname],
    ...(codigoError ? ([[t("reporteError.contexto.codigo"), codigoError]] as [string, string][]) : []),
    ...(enHermes && interaccion ? ([[t("reporteError.contexto.interaccion"), interaccion]] as [string, string][]) : []),
    [t("reporteError.contexto.app"), app],
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="reporte-error-dialogo">
        <DialogHeader>
          <DialogTitle>{t("reporteError.dialogo.titulo")}</DialogTitle>
          <DialogDescription>{t("reporteError.dialogo.noTicket")}</DialogDescription>
        </DialogHeader>

        {enviado ? (
          <div className="flex flex-col gap-3" data-testid="reporte-error-confirmacion">
            <p className="text-sm">{t("reporteError.dialogo.enviado")}</p>
            <CodigoCopiable codigo={enviado} testId="reporte-error-confirmacion-copiar" />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="reporte-error-descripcion">{t("reporteError.dialogo.quePaso")}</Label>
              <Textarea
                id="reporte-error-descripcion"
                value={descripcion}
                maxLength={MAX_DESCRIPCION}
                onChange={(e) => setDescripcion(e.target.value)}
                className="min-h-24"
                data-testid="reporte-error-dialogo-descripcion"
              />
              <span className="self-end text-xs text-muted-foreground tabular-nums">
                {descripcion.length}/{MAX_DESCRIPCION}
              </span>
            </div>

            {/* Contexto de solo lectura: lo que viaja con el reporte. */}
            <div className="flex flex-col gap-1.5 rounded-lg bg-muted/50 p-3 text-xs" data-testid="reporte-error-dialogo-contexto">
              <span className="font-medium text-muted-foreground">{t("reporteError.dialogo.seEnviaCon")}</span>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                {contexto.map(([etiqueta, valor]) => (
                  <div key={etiqueta} className="contents">
                    <dt className="text-muted-foreground">{etiqueta}</dt>
                    <dd className="truncate font-mono">{valor}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}

        <DialogFooter>
          {enviado ? (
            <Button onClick={() => onOpenChange(false)} data-testid="reporte-error-dialogo-cerrar">
              {t("common.acciones.cerrar")}
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="reporte-error-dialogo-cancelar">
                {t("common.acciones.cancelar")}
              </Button>
              <Button onClick={enviar} disabled={!descripcion.trim()} data-testid="reporte-error-dialogo-enviar">
                {t("reporteError.dialogo.enviar")}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Botón sutil del header (Olimpo y Hermes): abre el diálogo sin código de error. */
export function BotonReportarHeader() {
  const t = useT();
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <ActionTooltip label={t("reporteError.dialogo.titulo")}>
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="flex size-8 items-center justify-center rounded-lg hover:bg-white/10"
          aria-label={t("reporteError.dialogo.titulo")}
          data-testid="reporte-error-boton-header"
        >
          <MessageSquareWarning className="size-4.5" />
        </button>
      </ActionTooltip>
      <DialogoReportar open={abierto} onOpenChange={setAbierto} />
    </>
  );
}
