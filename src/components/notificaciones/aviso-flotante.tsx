"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CircleCheck, Paperclip, X } from "lucide-react";
import { BORDE_CRITICIDAD, IconoCriticidad } from "@/components/notificaciones/criticidad";
import { nombreDe, SEGUNDOS_EN_PANTALLA, type Notificacion } from "@/lib/notificaciones";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type Flotante =
  | { tipo: "recibida"; id: string; notificacion: Notificacion }
  | { tipo: "enviada"; id: string; cantidad: number };

const MAX_A_LA_VEZ = 3;

function suscribirVisibilidad(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

/** Texto del mensaje sin formato, para el resumen. */
export function textoPlano(html: string) {
  return html
    .replace(/<\/(p|li|h3|div)>|<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function Tarjeta({
  segundos,
  onCerrar,
  className,
  children,
  ...props
}: {
  segundos: number;
  onCerrar: () => void;
} & React.ComponentProps<"div">) {
  const t = useT();
  const [encima, setEncima] = useState(false);
  const visible = useSyncExternalStore(
    suscribirVisibilidad,
    () => document.visibilityState === "visible",
    () => true
  );
  // La cuenta se frena con el puntero encima, y no corre mientras la pestaña
  // no se ve: así la encuentra quien vuelve.
  useEffect(() => {
    if (encima || !visible) return;
    const fin = setTimeout(onCerrar, segundos * 1000);
    return () => clearTimeout(fin);
  }, [encima, visible, segundos, onCerrar]);

  return (
    <div
      className={cn(
        "pointer-events-auto relative w-full rounded-xl border border-l-4 bg-popover text-popover-foreground shadow-lg animate-in fade-in-0 slide-in-from-right-8 duration-200",
        className
      )}
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onFocus={() => setEncima(true)}
      onBlur={() => setEncima(false)}
      {...props}
    >
      {children}
      <button
        type="button"
        onClick={onCerrar}
        aria-label={t("common.acciones.cerrar")}
        className="absolute top-2 right-2 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

// Avisos flotantes, arriba a la derecha y debajo de la barra, iguales en
// Olimpo y en Hermes. Quedan por debajo de las ventanas y de los avisos de
// interacción entrante: nunca los tapan.
export function AvisosFlotantes({
  flotantes,
  onAbrir,
  onCerrar,
}: {
  flotantes: Flotante[];
  onAbrir: (n: Notificacion) => void;
  onCerrar: (id: string) => void;
}) {
  const t = useT();
  if (flotantes.length === 0) return null;
  const aLaVista = flotantes.slice(0, MAX_A_LA_VEZ);
  return createPortal(
    <div
      className="pointer-events-none fixed top-16 right-4 z-40 flex w-88 max-w-[calc(100vw-2rem)] flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {aLaVista.map((f) => (
        <TarjetaFlotante key={f.id} flotante={f} onAbrir={onAbrir} onCerrar={onCerrar} />
      ))}
      {flotantes.length > MAX_A_LA_VEZ && (
        <p className="self-end rounded-full border bg-popover px-2.5 py-0.5 text-xs text-muted-foreground shadow-sm">
          {t("notificaciones.flotante.mas", { n: flotantes.length - MAX_A_LA_VEZ })}
        </p>
      )}
    </div>,
    document.body
  );
}

function TarjetaFlotante({
  flotante: f,
  onAbrir,
  onCerrar,
}: {
  flotante: Flotante;
  onAbrir: (n: Notificacion) => void;
  onCerrar: (id: string) => void;
}) {
  const t = useT();
  // El mismo cierre entre renders, para no reiniciar la cuenta.
  const [cerrar] = useState(() => () => onCerrar(f.id));

  if (f.tipo === "enviada") {
    return (
      <Tarjeta segundos={5} onCerrar={cerrar} className="border-l-success" data-testid="notif-enviada">
        <p className="flex items-center gap-2 p-3 pr-9 text-sm font-medium">
          <CircleCheck className="size-5 shrink-0 text-success" />
          {f.cantidad === 1
            ? t("notificaciones.flotante.enviadaUna")
            : t("notificaciones.flotante.enviada", { n: f.cantidad })}
        </p>
      </Tarjeta>
    );
  }

  const n = f.notificacion;
  return (
    <Tarjeta
      segundos={SEGUNDOS_EN_PANTALLA[n.criticidad]}
      onCerrar={cerrar}
      className={BORDE_CRITICIDAD[n.criticidad]}
      data-testid="notif-flotante"
    >
      <button type="button" onClick={() => onAbrir(n)} className="flex w-full gap-2.5 rounded-xl p-3 pr-9 text-left">
        <IconoCriticidad criticidad={n.criticidad} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="sr-only">{t(`notificaciones.criticidad.${n.criticidad}`)}</span>
          <span className="truncate text-sm font-semibold">{n.asunto}</span>
          <span className="line-clamp-2 text-sm text-muted-foreground">{textoPlano(n.html)}</span>
          <span className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="truncate">{nombreDe(n.remitenteId)}</span>
            {n.adjuntos.length > 0 && (
              <span className="flex shrink-0 items-center gap-1">
                <Paperclip className="size-3" />
                {n.adjuntos.length}
              </span>
            )}
            {n.pideConfirmacion && (
              <span className="shrink-0 font-medium text-foreground">{t("notificaciones.flotante.pide")}</span>
            )}
          </span>
        </span>
      </button>
    </Tarjeta>
  );
}
