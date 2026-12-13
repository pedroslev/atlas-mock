"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CircleCheck, Clock, Paperclip, X } from "lucide-react";
import { BORDE_CRITICIDAD, IconoCriticidad } from "@/components/notificaciones/criticidad";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  atender,
  casosActivos,
  comentar,
  MINUTOS_RECORDAR,
  minutosDesde,
  nombreDe,
  SEGUNDOS_EN_PANTALLA,
  sinAtender,
  USUARIO_ACTUAL_ID,
  type Notificacion,
} from "@/lib/notificaciones";
import { useLocale, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** `pendiente`: ya se vio, pero falta confirmarla y vuelve al ingresar. */
export type Flotante =
  | { tipo: "recibida"; id: string; notificacion: Notificacion; recordatorio?: boolean; pendiente?: boolean }
  | { tipo: "enviada"; id: string; cantidad: number; programada?: string }
  /** Una automática que estaba en pantalla y se atendió o se resolvió. */
  | { tipo: "cierre"; id: string; notificacion: Notificacion };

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
  enPausa = false,
  onCerrar,
  className,
  children,
  ...props
}: {
  segundos: number;
  /** Frena la cuenta, además del puntero encima. */
  enPausa?: boolean;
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
    if (encima || enPausa || !visible) return;
    const fin = setTimeout(onCerrar, segundos * 1000);
    return () => clearTimeout(fin);
  }, [encima, enPausa, visible, segundos, onCerrar]);

  return (
    <div
      className={cn(TARJETA, className)}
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
  criticas,
  flotantes,
  onAbrir,
  onCerrar,
  onRecordar,
}: {
  /** Críticas sin confirmar: se ve una por vez y no se va sola. */
  criticas: Notificacion[];
  flotantes: Flotante[];
  onAbrir: (n: Notificacion) => void;
  onCerrar: (id: string) => void;
  onRecordar: (id: string, minutos: number) => void;
}) {
  const t = useT();
  if (flotantes.length === 0 && criticas.length === 0) return null;
  const aLaVista = flotantes.slice(0, MAX_A_LA_VEZ);
  return createPortal(
    <div
      className="pointer-events-none fixed top-16 right-4 z-40 flex w-88 max-w-[calc(100vw-2rem)] flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {criticas.length > 0 && (
        <TarjetaCritica key={criticas[0].id} n={criticas[0]} mas={criticas.length - 1} onAbrir={onAbrir} />
      )}
      {aLaVista.map((f) =>
        f.tipo === "enviada" ? (
          <TarjetaEnviada key={f.id} id={f.id} cantidad={f.cantidad} programada={f.programada} onCerrar={onCerrar} />
        ) : f.tipo === "cierre" ? (
          <TarjetaCierre key={f.id} id={f.id} n={f.notificacion} onCerrar={onCerrar} />
        ) : (
          <TarjetaRecibida key={f.id} flotante={f} onAbrir={onAbrir} onCerrar={onCerrar} onRecordar={onRecordar} />
        )
      )}
      {flotantes.length > MAX_A_LA_VEZ && (
        <p className="self-end rounded-full border bg-popover px-2.5 py-0.5 text-xs text-muted-foreground shadow-sm">
          {t("notificaciones.flotante.mas", { n: flotantes.length - MAX_A_LA_VEZ })}
        </p>
      )}
    </div>,
    document.body
  );
}

const TARJETA =
  "pointer-events-auto relative w-full rounded-xl border border-l-4 bg-popover text-popover-foreground shadow-lg animate-in fade-in-0 slide-in-from-right-8 duration-200";

/** Lo que muestra toda notificación: criticidad, asunto, comienzo y quién la envía. */
function Resumen({ n, recordatorio }: { n: Notificacion; recordatorio?: boolean }) {
  const t = useT();
  return (
    <>
      <IconoCriticidad criticidad={n.criticidad} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="sr-only">{t(`notificaciones.criticidad.${n.criticidad}`)}</span>
        {recordatorio && (
          <span className="flex items-center gap-1 text-xs font-medium text-primary">
            <Clock className="size-3" />
            {t("notificaciones.recordar.recordatorio")}
          </span>
        )}
        {n.situacion?.insistio && sinAtender(n) && (
          <span className="text-xs font-medium text-destructive">
            {t("alertas.situacion.sinAtender", { n: minutosDesde(n.situacion.inicio, Date.parse(n.situacion.insistio)) })}
          </span>
        )}
        <span className="truncate text-sm font-semibold">{n.asunto}</span>
        {casosActivos(n).length > 1 && (
          <span className="text-xs font-medium">{t("alertas.situacion.casos", { n: casosActivos(n).length })}</span>
        )}
        <span className="line-clamp-2 text-sm text-muted-foreground">{textoPlano(n.html)}</span>
        <span className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="truncate">{nombreDe(n.remitenteId)}</span>
          {n.adjuntos.length > 0 && (
            <span className="flex shrink-0 items-center gap-1">
              <Paperclip className="size-3" />
              {n.adjuntos.length}
            </span>
          )}
          {n.pideConfirmacion && n.criticidad !== "critica" && (
            <span className="shrink-0 font-medium text-foreground">{t("notificaciones.flotante.pide")}</span>
          )}
        </span>
      </span>
    </>
  );
}

function AccionesAutomatica({ n, onAbrir }: { n: Notificacion; onAbrir: (n: Notificacion) => void }) {
  const t = useT();
  return (
    <span className="flex gap-2">
      <Button size="sm" variant="ghost" onClick={() => onAbrir(n)} data-testid="notif-ver">
        {t("alertas.atender.ver")}
      </Button>
      <Button size="sm" onClick={() => atender(n.id)} data-testid="notif-atender">
        {t("alertas.atender.boton")}
      </Button>
    </span>
  );
}

// No desaparece de golpe: dice por qué dejó de avisar y se va. A quien la
// atendió le pide ahí mismo el comentario, sin obligarlo: ya dejó de avisarles a
// los demás. Se va solo, pero espera mientras escribe.
function TarjetaCierre({ id, n, onCerrar }: { id: string; n: Notificacion; onCerrar: (id: string) => void }) {
  const t = useT();
  const [cerrar] = useState(() => () => onCerrar(id));
  const [comentario, setComentario] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const atendida = n.situacion?.atendida;
  const propia = atendida?.usuarioId === USUARIO_ACTUAL_ID;
  const pide = propia && !atendida.comentario;
  return (
    <Tarjeta
      segundos={pide ? 10 : 5}
      enPausa={escribiendo || comentario.trim() !== ""}
      onCerrar={cerrar}
      className="border-l-success"
      data-testid="notif-cierre"
    >
      <p className="flex items-start gap-2 p-3 pr-9 text-sm">
        <CircleCheck className="size-5 shrink-0 text-success" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-medium">{n.asunto}</span>
          <span className="text-muted-foreground">
            {propia
              ? t("alertas.cierre.vos")
              : atendida
                ? t("alertas.cierre.otro", { nombre: nombreDe(atendida.usuarioId) })
                : t(`alertas.cierre.${n.situacion?.fin?.motivo ?? "resuelta"}`)}
          </span>
        </span>
      </p>
      {pide && (
        <form
          className="flex gap-2 px-3 pb-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!comentario.trim()) return;
            comentar(n.id, comentario);
            cerrar();
          }}
        >
          <Input
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            onFocus={() => setEscribiendo(true)}
            onBlur={() => setEscribiendo(false)}
            maxLength={200}
            placeholder={t("alertas.atender.queHiciste")}
            aria-label={t("alertas.atender.queHiciste")}
            className="h-8"
            data-testid="cierre-comentario"
          />
          <Button type="submit" size="sm" className="h-8" disabled={!comentario.trim()} data-testid="cierre-guardar">
            {t("alertas.atender.guardar")}
          </Button>
        </form>
      )}
    </Tarjeta>
  );
}

// Sin X ni cuenta: sale de la pantalla solo al confirmar la lectura, y eso se
// hace con el mensaje completo a la vista, en el panel. Una automática se puede
// atender desde acá.
function TarjetaCritica({ n, mas, onAbrir }: { n: Notificacion; mas: number; onAbrir: (n: Notificacion) => void }) {
  const t = useT();
  return (
    <div className={cn(TARJETA, BORDE_CRITICIDAD.critica)} data-testid="notif-critica">
      <div className="flex gap-2.5 p-3 pb-2">
        <Resumen n={n} />
      </div>
      <div className="flex items-center justify-between gap-2 px-3 pb-3">
        <span className="text-xs text-muted-foreground">
          {mas > 0 && t(mas === 1 ? "notificaciones.flotante.otraCritica" : "notificaciones.flotante.otrasCriticas", { n: mas })}
        </span>
        {n.situacion && !n.soloAviso ? (
          <AccionesAutomatica n={n} onAbrir={onAbrir} />
        ) : (
          <Button size="sm" onClick={() => onAbrir(n)} data-testid="notif-leer-confirmar">
            {t("notificaciones.flotante.leerConfirmar")}
          </Button>
        )}
      </div>
    </div>
  );
}

function TarjetaEnviada({
  id,
  cantidad,
  programada,
  onCerrar,
}: {
  id: string;
  cantidad: number;
  /** Cuándo sale, si quedó programada. */
  programada?: string;
  onCerrar: (id: string) => void;
}) {
  const t = useT();
  const { locale } = useLocale();
  // El mismo cierre entre renders, para no reiniciar la cuenta.
  const [cerrar] = useState(() => () => onCerrar(id));
  return (
    <Tarjeta segundos={5} onCerrar={cerrar} className="border-l-success" data-testid="notif-enviada">
      <p className="flex items-center gap-2 p-3 pr-9 text-sm font-medium">
        <CircleCheck className="size-5 shrink-0 text-success" />
        {programada
          ? t("notificaciones.flotante.programada", {
              fecha: new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "short" }).format(
                new Date(programada)
              ),
            })
          : cantidad === 1
            ? t("notificaciones.flotante.enviadaUna")
            : t("notificaciones.flotante.enviada", { n: cantidad })}
      </p>
    </Tarjeta>
  );
}

function TarjetaRecibida({
  flotante,
  onAbrir,
  onCerrar,
  onRecordar,
}: {
  flotante: Extract<Flotante, { tipo: "recibida" }>;
  onAbrir: (n: Notificacion) => void;
  onCerrar: (id: string) => void;
  onRecordar: (id: string, minutos: number) => void;
}) {
  const t = useT();
  const n = flotante.notificacion;
  const [cerrar] = useState(() => () => onCerrar(flotante.id));
  const [eligiendo, setEligiendo] = useState(false);
  // No se ofrece recordarla para después de que venza.
  const [minutos] = useState(() =>
    MINUTOS_RECORDAR.filter((m) => !n.vence || Date.now() + m * 60_000 < Date.parse(n.vence))
  );
  return (
    <Tarjeta
      segundos={SEGUNDOS_EN_PANTALLA[n.criticidad === "importante" ? "importante" : "informativa"]}
      enPausa={eligiendo}
      onCerrar={cerrar}
      className={BORDE_CRITICIDAD[n.criticidad]}
      data-testid="notif-flotante"
    >
      <button type="button" onClick={() => onAbrir(n)} className="flex w-full gap-2.5 rounded-xl p-3 pr-9 pb-1.5 text-left">
        <Resumen n={n} recordatorio={flotante.recordatorio} />
      </button>
      <div className="flex items-center justify-end gap-1 px-2 pb-2">
        {n.situacion && !n.soloAviso && (
          <Button size="sm" className="order-last" onClick={() => atender(n.id)} data-testid="notif-atender">
            {t("alertas.atender.boton")}
          </Button>
        )}
        <DropdownMenu modal={false} open={eligiendo} onOpenChange={setEligiendo}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={cn(minutos.length === 0 && "hidden")}
              data-testid="notif-recordar"
            >
              <Clock />
              {t("notificaciones.recordar.boton")}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {minutos.map((m) => (
              <DropdownMenuItem key={m} onSelect={() => onRecordar(n.id, m)}>
                {m === 60 ? t("notificaciones.recordar.enUnaHora") : t("notificaciones.recordar.en", { n: m })}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Tarjeta>
  );
}
