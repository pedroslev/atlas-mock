"use client";

import { useState } from "react";
import { AlertTriangle, Landmark, Replace } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LinkCuenta } from "@/components/workflow/dialogos-catalogo";
import { useT } from "@/lib/i18n";
import type { Cuenta } from "@/lib/mock-data";

/**
 * «Publicar vN»: una descripción opcional de la versión y, apilados, los
 * avisos que aplican (reemplaza a la publicada, errores, nodos sin conectar,
 * cuentas que cambian). El cuerpo scrollea adentro; el pie con los botones
 * queda siempre dentro del diálogo. Restaurar directo una versión usa el mismo
 * diálogo con otro título, otra ayuda y otra acción (`restaurar`).
 */
export function PublicarDialogo({
  open,
  onOpenChange,
  numero,
  reemplaza,
  restaurar,
  sinConectar,
  cuentas,
  errores,
  onIrANodo,
  onPublicar,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Nombre de la versión que se publica o se restaura («4», «2*»).
  numero: string;
  // Nombre de la publicada vigente: si hay, el aviso de que se reemplaza.
  reemplaza?: string;
  // Restaurar directo esa versión en lugar de publicar un borrador.
  restaurar?: boolean;
  sinConectar: number;
  cuentas: Cuenta[];
  // Nodos con errores que bloquean: se listan y «Publicar» queda deshabilitado.
  errores: { id: string; nombre: string; errores: string[] }[];
  onIrANodo: (id: string) => void;
  onPublicar: (descripcion: string) => void;
}) {
  const t = useT();
  const [descripcion, setDescripcion] = useState("");

  return (
    <Dialog
      open={open}
      onOpenChange={(abre) => {
        if (!abre) setDescripcion("");
        onOpenChange(abre);
      }}
    >
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-lg" data-testid="publicar-dialogo">
        <DialogHeader>
          <DialogTitle>{t(restaurar ? "workflows.restaurar.titulo" : "workflows.publicar.titulo", { n: numero })}</DialogTitle>
          <DialogDescription>
            {restaurar ? t("workflows.restaurar.ayuda", { n: numero.replace("*", "") }) : t("workflows.publicar.ayuda")}
          </DialogDescription>
        </DialogHeader>

        <div className="-mx-4 flex min-h-0 flex-col gap-4 overflow-y-auto px-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="publicar-descripcion">{t("workflows.publicar.descripcion")}</Label>
            <Textarea
              id="publicar-descripcion"
              data-testid="publicar-descripcion"
              rows={2}
              value={descripcion}
              placeholder={t("workflows.publicar.descripcionPlaceholder")}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </div>

          {/* Aviso de que la publicada deja de atender. */}
          {reemplaza && (
            <div className="flex gap-2 rounded-lg bg-amber-100 p-3 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100" data-testid="publicar-reemplaza">
              <Replace className="mt-0.5 size-4 shrink-0" />
              <div className="flex flex-col gap-1">
                <span className="font-medium">{t("workflows.publicar.reemplaza", { n: reemplaza })}</span>
                <span>{t("workflows.publicar.reemplazaAyuda", { n: reemplaza })}</span>
              </div>
            </div>
          )}

          {errores.length > 0 && (
            <div className="flex gap-2 rounded-lg bg-destructive/10 p-3 text-sm" data-testid="publicar-errores">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-medium text-destructive">{t("workflows.publicar.errores", { n: errores.length })}</span>
                <span className="text-muted-foreground">
                  {t(restaurar ? "workflows.restaurar.erroresAyuda" : "workflows.publicar.erroresAyuda")}
                </span>
                <ul className="mt-1 flex flex-col gap-1">
                  {errores.map((e) => (
                    <li key={e.id}>
                      {/* Click: cierra el diálogo y centra el nodo en el lienzo. */}
                      <button
                        type="button"
                        className="text-left hover:underline"
                        onClick={() => onIrANodo(e.id)}
                        data-testid={`publicar-error-${e.id}`}
                      >
                        <span className="font-medium">{e.nombre}</span>: {e.errores.join(" · ")}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {sinConectar > 0 && (
            <div className="flex gap-2 rounded-lg bg-destructive/10 p-3 text-sm" data-testid="publicar-sin-conectar">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div className="flex flex-col gap-1">
                <span className="font-medium">{t("workflows.publicar.sinConectar", { n: sinConectar })}</span>
                <span className="text-muted-foreground">{t("workflows.publicar.sinConectarAyuda")}</span>
              </div>
            </div>
          )}

          {cuentas.length > 0 && (
            <div className="flex gap-2 rounded-lg bg-muted p-3 text-sm" data-testid="publicar-cuentas">
              <Landmark className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-medium">{t("workflows.publicar.cuentas", { n: cuentas.length })}</span>
                <span className="text-muted-foreground">{t("workflows.publicar.cuentasAyuda")}</span>
                <details>
                  <summary className="cursor-pointer text-primary">{t("workflows.publicar.verCuentas")}</summary>
                  <ul className="mt-1 flex flex-col gap-1">
                    {cuentas.map((c) => (
                      <li key={c.id}>
                        <LinkCuenta id={c.id} target="_blank" className="hover:underline">
                          {c.nombre}
                        </LinkCuenta>
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button atajo="cancelar" variant="outline">{t("common.acciones.cancelar")}</Button>
          </DialogClose>
          <Button atajo="confirmar" disabled={errores.length > 0} onClick={() => onPublicar(descripcion)} data-testid="publicar-confirmar">
            {t(restaurar ? "workflows.restaurar.accion" : "workflows.publicar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
