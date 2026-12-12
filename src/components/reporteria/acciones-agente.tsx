"use client";

// Acciones de supervisión sobre la fila de un agente (definidas en ATLAS-1620).
// MOCK: el usuario conectado tiene todos los permisos; las acciones solo muestran el resultado.
// REAL: se ven las que permite el grupo del supervisor. Antes de ejecutar, el servidor vuelve a
// controlar que la persona supervise a ese agente y que la acción siga disponible, y la registra.
// Notificar usa el envío de Notificaciones (ATLAS-1711).

import { useState } from "react";
import { Ear, LogOut, MessageSquare, Mic, MonitorPlay, PhoneForwarded, UserPlus, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PantallaSimulada } from "@/components/reporteria/pantalla-simulada";
import { useT } from "@/lib/i18n";
import type { FilaAgente } from "@/lib/mock-reporteria";

export type AbrirInteraccion = (id: string, accion?: string) => void;
type Confirmable = "intervenir" | "tomar" | "desloguear";

export function AccionesAgente({ agente, avisar, abrir }: { agente: FilaAgente; avisar: (texto: string) => void; abrir: AbrirInteraccion }) {
  const t = useT();
  const [confirmar, setConfirmar] = useState<Confirmable | null>(null);
  const [dialogo, setDialogo] = useState<"notificar" | "verPantalla" | null>(null);
  const [mensaje, setMensaje] = useState("");
  // Se fija al abrir: si la fila cambia de estado con el menú abierto, la acción va sobre la misma interacción.
  const [interaccionId, setInteraccionId] = useState(agente.interaccionId);
  const nombre = agente.nombre;

  const ir = (accion: string) => interaccionId && abrir(interaccionId, accion);
  const porque = agente.yo ? t("reporteria.sup.vosMismo") : !agente.interaccionId ? t("reporteria.sup.sinInteraccion") : null;

  return (
    <>
      <DropdownMenu onOpenChange={(v) => v && setInteraccionId(agente.interaccionId)}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={t("reporteria.sup.menu", { nombre })} data-testid={`acciones-${agente.id}`}>
            <Zap />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>{t("reporteria.sup.interaccion")}</DropdownMenuLabel>
          {porque && <p className="px-1.5 pb-1 text-xs text-muted-foreground">{porque}</p>}
          <DropdownMenuItem disabled={!!porque} onSelect={() => ir("monitorear")}><Ear />{t("reporteria.sup.monitorear")}</DropdownMenuItem>
          <DropdownMenuItem disabled={!!porque} onSelect={() => ir("susurrar")}><Mic />{t("reporteria.sup.susurrar")}</DropdownMenuItem>
          <DropdownMenuItem disabled={!!porque} onSelect={() => setConfirmar("intervenir")}><UserPlus />{t("reporteria.sup.intervenir")}</DropdownMenuItem>
          <DropdownMenuItem disabled={!!porque} onSelect={() => setConfirmar("tomar")}><PhoneForwarded />{t("reporteria.sup.tomar")}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>{t("reporteria.sup.agente")}</DropdownMenuLabel>
          <DropdownMenuItem disabled={agente.yo} onSelect={() => (interaccionId ? ir("verPantalla") : setDialogo("verPantalla"))}><MonitorPlay />{t("reporteria.sup.verPantalla")}</DropdownMenuItem>
          <DropdownMenuItem disabled={agente.yo} onSelect={() => setDialogo("notificar")}><MessageSquare />{t("reporteria.sup.notificar")}</DropdownMenuItem>
          <DropdownMenuItem variant="destructive" disabled={agente.yo} onSelect={() => setConfirmar("desloguear")}><LogOut />{t("reporteria.sup.desloguear")}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmarAccion
        accion={confirmar}
        nombre={nombre}
        onCancelar={() => setConfirmar(null)}
        onConfirmar={(a) => {
          setConfirmar(null);
          if (a === "desloguear") avisar(t("reporteria.sup.hecho.desloguear", { nombre }));
          else ir(a);
        }}
      />

      {/* Sin una interacción en curso solo hay pantalla para ver. */}
      <Dialog open={dialogo === "verPantalla"} onOpenChange={(v) => !v && setDialogo(null)}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{t("reporteria.sup.pantalla.titulo", { nombre })}</DialogTitle>
            <DialogDescription>{t("reporteria.sup.pantalla.desc")}</DialogDescription>
          </DialogHeader>
          <PantallaSimulada />
        </DialogContent>
      </Dialog>

      <Dialog open={dialogo === "notificar"} onOpenChange={(v) => !v && setDialogo(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("reporteria.sup.notificar.titulo", { nombre })}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`msj-${agente.id}`}>{t("reporteria.sup.notificar.mensaje")}</Label>
            <Textarea id={`msj-${agente.id}`} value={mensaje} onChange={(e) => setMensaje(e.target.value)} rows={4} />
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">{t("common.acciones.cancelar")}</Button></DialogClose>
            <Button
              disabled={!mensaje.trim()}
              onClick={() => {
                setDialogo(null);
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
  accion, nombre, onCancelar, onConfirmar,
}: {
  accion: Confirmable | null;
  nombre: string;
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
            <AlertDialogDescription>{t(`reporteria.sup.${accion}.desc`, { nombre })}</AlertDialogDescription>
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
