"use client";

// Piezas compartidas del catálogo de flujos: el diálogo que pide un nombre
// (renombrar, duplicar), el de eliminar un flujo y el resumen legible de un
// nodo (panel de merge).

import { useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MensajeRepetido } from "@/components/layout/campos-unicos";
import { useT } from "@/lib/i18n";
import { puedeModulo } from "@/lib/mock-claves-api";
import { cn } from "@/lib/utils";
import { campanias, type WorkflowNode } from "@/lib/mock-data";

/**
 * Pide un nombre que no se puede repetir (workflow) o uno libre (borrador).
 * `repetido` dice si el valor ya existe; el botón se bloquea mientras tanto.
 */
export function NombreDialog({
  open,
  onOpenChange,
  titulo,
  descripcion,
  inicial,
  accion,
  repetido = () => false,
  onConfirmar,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titulo: string;
  descripcion?: string;
  inicial: string;
  accion: string;
  repetido?: (nombre: string) => boolean;
  onConfirmar: (nombre: string) => void;
}) {
  const t = useT();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {/* key: al reabrir, el campo vuelve al valor inicial. */}
        {open && (
          <FormNombre
            key={inicial}
            titulo={titulo}
            descripcion={descripcion}
            inicial={inicial}
            accion={accion}
            repetido={repetido}
            onConfirmar={onConfirmar}
            cancelar={t("common.acciones.cancelar")}
            etiqueta={t("common.comunes.nombre")}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function FormNombre({
  titulo,
  descripcion,
  inicial,
  accion,
  repetido,
  onConfirmar,
  cancelar,
  etiqueta,
}: {
  titulo: string;
  descripcion?: string;
  inicial: string;
  accion: string;
  repetido: (nombre: string) => boolean;
  onConfirmar: (nombre: string) => void;
  cancelar: string;
  etiqueta: string;
}) {
  const [nombre, setNombre] = useState(inicial);
  const yaExiste = repetido(nombre);
  const invalido = !nombre.trim() || yaExiste;
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!invalido) onConfirmar(nombre);
      }}
    >
      <DialogHeader>
        <DialogTitle>{titulo}</DialogTitle>
        {descripcion && <DialogDescription>{descripcion}</DialogDescription>}
      </DialogHeader>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nombre-dialogo">{etiqueta}</Label>
        <Input
          id="nombre-dialogo"
          data-testid="nombre-dialogo"
          value={nombre}
          aria-invalid={yaExiste}
          onChange={(e) => setNombre(e.target.value)}
          autoFocus
        />
        {yaExiste && <MensajeRepetido />}
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button atajo="cancelar" type="button" variant="outline">
            {cancelar}
          </Button>
        </DialogClose>
        <Button atajo="confirmar" type="submit" disabled={invalido} data-testid="nombre-dialogo-confirmar">
          {accion}
        </Button>
      </DialogFooter>
    </form>
  );
}

// Resumen legible de un nodo para comparar los dos lados de un conflicto:
// título y propiedades simples (texto, variable, campaña…).
// Propiedades con rótulo propio (`workflows.prop.<clave>`); el resto muestra la clave.
const PROPIEDADES = ["texto", "variable", "audioNombre", "url", "metodo", "cel", "valor", "operador", "timeoutSeg", "destino", "esperaSeg", "sipHeaders"];
// El destino de la Transferencia se muestra con nombre, no con el valor guardado.
const valorPropiedad = (tipo: string, clave: string, valor: unknown, t: (k: string) => string) =>
  tipo === "derivacion" && clave === "modo" ? t(`workflows.prop.destinoTransferencia.${String(valor)}`) : String(valor);

export function ResumenNodo({ nodo }: { nodo?: WorkflowNode }) {
  const t = useT();
  if (!nodo) {
    return <p className="text-sm text-muted-foreground italic">{t("workflows.conflictos.borrado")}</p>;
  }
  const campania = campanias.find((c) => c.id === nodo.campaniaId)?.nombre;
  const propiedades = Object.entries(nodo.data ?? {}).filter(
    ([clave, valor]) => clave !== "titulo" && clave !== "colapsado" && ["string", "number", "boolean"].includes(typeof valor),
  );
  return (
    <div className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{(nodo.data?.titulo as string | undefined) || t(`cuentas.flujo.${nodo.type}`)}</span>
      {campania && <span className="text-muted-foreground">{t("workflows.conflictos.campania", { nombre: campania })}</span>}
      {propiedades.map(([clave, valor]) => (
        <span key={clave} className="break-words text-muted-foreground">
          {nodo.type === "derivacion" && clave === "modo"
            ? t("cuentas.flujo.transferencia.modo")
            : PROPIEDADES.includes(clave)
              ? t(`workflows.prop.${clave}`)
              : clave}
          :{" "}
          <span className="text-foreground">{valorPropiedad(nodo.type, clave, valor, t)}</span>
        </span>
      ))}
    </div>
  );
}

// Eliminar el flujo: con cuentas no se puede y se dice cuáles; sin cuentas, se confirma.
export function EliminarFlujo({
  open,
  onOpenChange,
  cuentas,
  onEliminar,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cuentas: { id: string; nombre: string }[];
  onEliminar: () => void;
}) {
  const t = useT();
  const bloqueado = cuentas.length > 0;
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-md" data-testid={bloqueado ? "eliminar-bloqueado" : "eliminar-flujo"}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {bloqueado ? t("workflows.eliminar.bloqueado.titulo") : t("common.comunes.eliminarTitulo")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {bloqueado
              ? t("workflows.eliminar.bloqueado.descripcion", { n: cuentas.length })
              : t("workflows.eliminar.descripcion")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {bloqueado && (
          <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto text-sm">
            {cuentas.map((c) => (
              <li key={c.id}>
                <LinkCuenta
                  id={c.id}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                  data-testid={`eliminar-cuenta-${c.id}`}
                >
                  {c.nombre}
                  <ExternalLink className="size-3.5" />
                </LinkCuenta>
              </li>
            ))}
          </ul>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>{bloqueado ? t("common.acciones.cerrar") : t("common.acciones.cancelar")}</AlertDialogCancel>
          {!bloqueado && (
            <AlertDialogAction variant="destructive" onClick={onEliminar} data-testid="eliminar-confirmar">
              {t("common.acciones.eliminar")}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * Link a una cuenta solo con Cuentas.lectura; sin ese permiso, el nombre como
 * texto (sin estilo de link ni el ícono de pestaña nueva).
 */
export function LinkCuenta({
  id,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Link>, "href"> & { id: string }) {
  if (puedeModulo("Cuentas", "lectura")) {
    return (
      <Link href={`/cuentas/${id}`} className={className} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <span className={cn(className, "text-foreground! no-underline! hover:bg-transparent! [&>svg]:hidden")}>{children}</span>
  );
}
