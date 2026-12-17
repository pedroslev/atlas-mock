"use client";

// Acciones de supervisión sobre la fila de un agente (definidas en ATLAS-1620).
// MOCK: el usuario conectado tiene todos los permisos; las acciones solo muestran el resultado.
// REAL: se ven las que permite el grupo del supervisor. Antes de ejecutar, el servidor vuelve a
// controlar que la persona supervise a ese agente y que la acción siga disponible, y la registra.
// Notificar usa el envío de Notificaciones (ATLAS-1711).

import { createContext, useContext, useState, type MouseEvent, type ReactNode } from "react";
import { Info, LogOut, Megaphone, MonitorPlay } from "lucide-react";
import { ConAtajo, type AtajoMonitoreo } from "@/components/reporteria/atajos";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PantallaSimulada } from "@/components/reporteria/pantalla-simulada";
import { cn } from "@/lib/utils";
import { esAparte } from "@/lib/ventana";
import { useT } from "@/lib/i18n";
import type { FilaAgente } from "@/lib/mock-reporteria";

/** `aparte`: en otra pestaña, a pantalla completa. */
export type AbrirInteraccion = (id: string, aparte?: boolean) => void;
type Confirmable = "intervenir" | "tomar" | "desloguear";
/** Lo que se hace sobre un agente desde una fila, con su ventana. */
export type AccionAgente = "verPantalla" | "notificar" | "desloguear";
type AgenteDeLaAccion = { id: string; nombre: string };
/**
 * Dentro de un tablero embebido, las ventanas de las acciones no se abren ahí: se le pide a Olimpo,
 * que las muestra sobre toda la pantalla, como Monitorear y Ver detalle.
 */
export const PedirAOlimpo = createContext<((accion: AccionAgente, agente: AgenteDeLaAccion) => void) | null>(null);

/**
 * Solo lo que se decide desde la tabla. Monitorear abre la interacción, y desde ahí se susurra, se
 * interviene o se toma: antes de participar hay que escuchar.
 */
export function AccionesAgente({ agente, interaccionId: deLaFila, avisar, abrir, comoLinks }: { agente: Pick<FilaAgente, "id" | "nombre" | "yo" | "enCurso">; /** En una tabla de interacciones, la de la fila. */ interaccionId?: string; avisar: (texto: string) => void; /** Sin esto no está Monitorear: ya se lo está monitoreando. */ abrir?: AbrirInteraccion; /** Dentro de un tablero de Superset: links de texto, como los dibuja su tabla. */ comoLinks?: boolean }) {
  const t = useT();
  const [accion, setAccion] = useState<AccionAgente | null>(null);
  const pedirAOlimpo = useContext(PedirAOlimpo);
  // Se fija al abrir: si la fila cambia de estado con el menú abierto, la acción va sobre la misma interacción.
  const interaccionId = deLaFila ?? agente.enCurso[0]?.id;
  const nombre = agente.nombre;
  const hacer = (a: AccionAgente) => (pedirAOlimpo ? pedirAOlimpo(a, { id: agente.id, nombre }) : setAccion(a));
  // Monitorear también se abre aparte con Ctrl+clic o con la ruedita, como un link.
  const boton = (accion: string, icono: ReactNode, hacer: (e: MouseEvent) => void, className?: string) => {
    const conRuedita = accion === "monitorear" ? (e: MouseEvent) => e.button === 1 && hacer(e) : undefined;
    return comoLinks ? (
    // Un ícono que es un link: lo que deja dibujar una tabla de Superset. El nombre, al pasar el mouse.
    <button type="button" onClick={hacer} onAuxClick={conRuedita} title={t(`reporteria.sup.${accion}`)} aria-label={t("reporteria.sup.accionSobre", { accion: t(`reporteria.sup.${accion}`), nombre })} className="rounded p-1 text-[#1A85A0] hover:bg-[#E6F6FA] [&_svg]:size-4" data-testid={`${accion}-${deLaFila ?? agente.id}`}>{icono}</button>
  ) : (
    // En la tabla hay uno por fila: el atajo es solo del monitoreo, donde el agente es uno.
    <ConAtajo atajo={abrir ? undefined : (accion as AtajoMonitoreo)} texto={t(`reporteria.sup.${accion}`)}>
      <Button variant="ghost" size="icon-sm" className={className} aria-label={t("reporteria.sup.accionSobre", { accion: t(`reporteria.sup.${accion}`), nombre })} data-testid={`${accion}-${deLaFila ?? agente.id}`} onClick={hacer} onAuxClick={conRuedita}>{icono}</Button>
    </ConAtajo>
  );
  };

  // Sobre uno mismo no hay acciones: no se muestran, en vez de verse deshabilitadas.
  if (agente.yo) return null;
  return (
    <>
      <span className={cn("inline-flex items-center", comoLinks ? "gap-1" : "gap-0.5")} role="group" aria-label={t("reporteria.sup.menu", { nombre })} data-testid={`acciones-${agente.id}`}>
        {abrir && boton("monitorear", <MonitorPlay />, (e) => (interaccionId ? abrir(interaccionId, esAparte(e)) : hacer("verPantalla")))}
        {boton("notificar", <Megaphone />, () => hacer("notificar"))}
        {boton("desloguear", <LogOut />, () => hacer("desloguear"), "hover:text-destructive")}
      </span>

      <DialogoAgente agente={{ id: agente.id, nombre }} accion={accion} avisar={avisar} onCerrar={() => setAccion(null)} />
    </>
  );
}

/** Las ventanas de Ver pantalla, Notificar y Cerrar sesión sobre un agente. */
export function DialogoAgente({ agente, accion, avisar, onCerrar }: { agente: AgenteDeLaAccion; accion: AccionAgente | null; avisar: (texto: string) => void; onCerrar: () => void }) {
  const t = useT();
  const [mensaje, setMensaje] = useState("");
  const nombre = agente.nombre;
  return (
    <>
      <ConfirmarAccion
        accion={accion === "desloguear" ? "desloguear" : null}
        nombre={nombre}
        onCancelar={onCerrar}
        onConfirmar={() => {
          onCerrar();
          avisar(t("reporteria.sup.hecho.desloguear", { nombre }));
        }}
      />

      {/* Sin una interacción en curso solo hay pantalla para ver. */}
      <Dialog open={accion === "verPantalla"} onOpenChange={(v) => !v && onCerrar()}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{t("reporteria.sup.pantalla.titulo", { nombre })}</DialogTitle>
            <DialogDescription>{t("reporteria.sup.pantalla.desc")}</DialogDescription>
          </DialogHeader>
          <PantallaSimulada />
        </DialogContent>
      </Dialog>

      <Dialog open={accion === "notificar"} onOpenChange={(v) => !v && onCerrar()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("reporteria.sup.notificar.titulo", { nombre })}</DialogTitle>
          </DialogHeader>
          {/* MOCK: un mensaje simple. REAL: el formulario de Notificaciones con este agente ya elegido. */}
          <p className="flex items-start gap-2 rounded-lg bg-info-tint px-3 py-2 text-sm" data-testid="notificar-spike"><Info className="mt-0.5 size-4 shrink-0" />{t("reporteria.sup.notificar.spike")}</p>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`msj-${agente.id}`}>{t("reporteria.sup.notificar.mensaje")}</Label>
            <Textarea id={`msj-${agente.id}`} value={mensaje} onChange={(e) => setMensaje(e.target.value)} rows={4} />
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">{t("common.acciones.cancelar")}</Button></DialogClose>
            <Button
              disabled={!mensaje.trim()}
              onClick={() => {
                onCerrar();
                setMensaje("");
                avisar(t("reporteria.sup.hecho.notificar", { nombre }));
              }}
            >
              {t("reporteria.sup.notificar.enviar")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ConfirmarAccion({
  accion, nombre, enChat, onCancelar, onConfirmar,
}: {
  accion: Confirmable | null;
  nombre: string;
  enChat?: boolean;
  onCancelar: () => void;
  onConfirmar: (a: Confirmable) => void;
}) {
  const t = useT();
  return (
    <AlertDialog open={accion !== null} onOpenChange={(v) => !v && onCancelar()}>
      {accion && (
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t(`reporteria.sup.${accion}.titulo`, { nombre })}</AlertDialogTitle>
            <AlertDialogDescription>{t(`reporteria.sup.${accion}${enChat && accion !== "desloguear" ? "Chat" : ""}.desc`, { nombre })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.acciones.cancelar")}</AlertDialogCancel>
            <AlertDialogAction variant={accion === "desloguear" ? "destructive" : "default"} onClick={() => onConfirmar(accion)}>
              {t(`reporteria.sup.${accion}`)}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      )}
    </AlertDialog>
  );
}
