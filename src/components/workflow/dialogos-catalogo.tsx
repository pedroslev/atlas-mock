"use client";

// Diálogos del catálogo de workflows (/flujos y selector de la cuenta):
// ver un flujo en solo lectura, pedir un nombre (crear, renombrar, duplicar) y
// resolver los conflictos de un merge.

import { useState, type ReactNode } from "react";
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
import { WorkflowEditor } from "@/components/workflow/workflow-editor";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { campanias, type Workflow, type WorkflowNode } from "@/lib/mock-data";
import type { CanalWorkflow, ConflictoNodo, Lado } from "@/lib/mock-workflows";

const opcionesCampania = campanias.map((c) => ({ id: c.id, nombre: c.nombre }));

/**
 * Un flujo en un modal de solo lectura: se recorre (mover, acercar) pero no se
 * edita. Lo usan la versión publicada, el historial y el ojo del selector de
 * la cuenta.
 */
export function VerWorkflowDialog({
  open,
  onOpenChange,
  titulo,
  descripcion,
  workflow,
  canal,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titulo: ReactNode;
  descripcion?: ReactNode;
  workflow?: Workflow;
  canal: CanalWorkflow;
}) {
  // El lienzo se monta cuando termina la animación de apertura: durante el
  // zoom de entrada las medidas salen escaladas y el encuadre queda corrido.
  const [animado, setAnimado] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(abre) => {
        if (!abre) setAnimado(false);
        onOpenChange(abre);
      }}
    >
      <DialogContent className="sm:max-w-5xl" data-testid="ver-flujo" onAnimationEnd={() => open && setAnimado(true)}>
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          {descripcion && <DialogDescription>{descripcion}</DialogDescription>}
        </DialogHeader>
        {/* Se monta solo abierto: el lienzo necesita estar visible para medirse. */}
        {open && workflow && (animado ? (
          <WorkflowEditor
            initialWorkflow={workflow}
            campanias={opcionesCampania}
            soloTexto={canal !== "sipcall"}
            soloLectura
          />
        ) : (
          <div className="h-[28rem]" />
        ))}
      </DialogContent>
    </Dialog>
  );
}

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
          <Button type="button" variant="outline">
            {cancelar}
          </Button>
        </DialogClose>
        <Button type="submit" disabled={invalido} data-testid="nombre-dialogo-confirmar">
          {accion}
        </Button>
      </DialogFooter>
    </form>
  );
}

// Resumen legible de un nodo para comparar los dos lados de un conflicto:
// título y propiedades simples (texto, variable, campaña…).
function ResumenNodo({ nodo }: { nodo?: WorkflowNode }) {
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
        <span key={clave} className="text-muted-foreground">
          {clave}: <span className="text-foreground">{String(valor)}</span>
        </span>
      ))}
    </div>
  );
}

/**
 * Conflictos de un merge: por cada nodo que los dos lados tocaron distinto, el
 * tuyo y el del otro (con el nombre de quien lo tocó, para que hablen) y el
 * usuario elige cuál queda. Lo que no choca ya se unió solo.
 */
export function ConflictosDialog({
  conflictos,
  otroUsuario,
  descripcion,
  onCancelar,
  onConfirmar,
}: {
  conflictos: ConflictoNodo[];
  otroUsuario: string;
  // Texto propio cuando el otro lado es la versión publicada (traer cambios).
  descripcion?: string;
  onCancelar: () => void;
  onConfirmar: (elecciones: Record<string, Lado>) => void;
}) {
  const t = useT();
  const [elecciones, setElecciones] = useState<Record<string, Lado>>({});
  const completo = conflictos.every((c) => elecciones[c.nodoId]);

  return (
    <Dialog open={conflictos.length > 0} onOpenChange={(abre) => !abre && onCancelar()}>
      <DialogContent className="sm:max-w-2xl" data-testid="conflictos">
        <DialogHeader>
          <DialogTitle>{t("workflows.conflictos.titulo", { n: conflictos.length })}</DialogTitle>
          <DialogDescription>{descripcion ?? t("workflows.conflictos.descripcion", { usuario: otroUsuario })}</DialogDescription>
        </DialogHeader>
        <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto">
          {conflictos.map((c) => (
            <div key={c.nodoId} className="flex flex-col gap-2" data-testid={`conflicto-${c.nodoId}`}>
              <div className="grid gap-2 sm:grid-cols-2">
                {(["mio", "suyo"] as const).map((lado) => (
                  <button
                    key={lado}
                    type="button"
                    data-testid={`conflicto-${c.nodoId}-${lado}`}
                    aria-pressed={elecciones[c.nodoId] === lado}
                    onClick={() => setElecciones((e) => ({ ...e, [c.nodoId]: lado }))}
                    className={cn(
                      "flex flex-col gap-2 rounded-xl p-3 text-left ring-1 ring-foreground/10 hover:bg-muted",
                      elecciones[c.nodoId] === lado && "ring-2 ring-primary",
                    )}
                  >
                    <span className="text-xs font-medium text-muted-foreground">
                      {lado === "mio" ? t("workflows.conflictos.mio") : t("workflows.conflictos.suyo", { usuario: otroUsuario })}
                    </span>
                    <ResumenNodo nodo={lado === "mio" ? c.mio : c.suyo} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancelar}>
            {t("common.acciones.cancelar")}
          </Button>
          <Button disabled={!completo} onClick={() => onConfirmar(elecciones)} data-testid="conflictos-confirmar">
            {t("workflows.conflictos.confirmar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
