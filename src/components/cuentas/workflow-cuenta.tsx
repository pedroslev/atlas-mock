"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ExternalLink, Eye } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VerWorkflowDialog } from "@/components/workflow/dialogos-catalogo";
import { useT } from "@/lib/i18n";
import { publicada, useWorkflows, type CanalWorkflow } from "@/lib/mock-workflows";

// Workflow elegido en la cuenta. Es un store mínimo (como estado-conexiones)
// porque el selector (en CuentaForm) y «Confirmar» (en la PageHeader de la
// página) no comparten un padre de cliente. `inicial` es el que tenía la
// cuenta al abrirla: cambiarlo avisa antes de guardar.
type Eleccion = { requerido: boolean; elegido?: string; inicial?: string };

let eleccion: Eleccion = { requerido: false };
const oyentes = new Set<() => void>();

function fijar(cambio: Partial<Eleccion>) {
  eleccion = { ...eleccion, ...cambio };
  oyentes.forEach((avisar) => avisar());
}

const suscribir = (avisar: () => void) => {
  oyentes.add(avisar);
  return () => oyentes.delete(avisar);
};
const leer = () => eleccion;

export function useWorkflowElegido() {
  return useSyncExternalStore(suscribir, leer, leer);
}

/**
 * Selector de workflow de la cuenta (obligatorio si la cuenta recibe
 * interacciones). Lista solo workflows del canal de la cuenta con versión
 * publicada; el ojo abre la versión publicada en solo lectura y «Crear
 * workflow» abre el alta en otra pestaña, para no perder la cuenta a medio
 * cargar. La lista se actualiza sola al volver: el catálogo está en
 * localStorage y avisa con el evento `storage` (ver mock-store.ts).
 */
export function WorkflowCuenta({
  canal,
  inicial,
  requerido,
}: {
  canal: CanalWorkflow;
  inicial?: string;
  requerido: boolean;
}) {
  const t = useT();
  const workflows = useWorkflows();
  const { elegido } = useWorkflowElegido();
  const [viendo, setViendo] = useState(false);
  const opciones = workflows.filter((w) => w.canal === canal && publicada(w));
  const actual = opciones.find((w) => w.id === elegido);

  // Al abrir la cuenta arranca con su workflow; al salir se limpia para que
  // otra cuenta no lo herede.
  useEffect(() => {
    fijar({ elegido: inicial, inicial });
    return () => fijar({ elegido: undefined, inicial: undefined, requerido: false });
  }, [inicial]);

  // En el alta, si cambia el tipo de cuenta, el workflow elegido puede no ser
  // del canal nuevo: se descarta.
  useEffect(() => {
    if (elegido && !opciones.some((w) => w.id === elegido)) fijar({ elegido: undefined });
  }, [elegido, opciones]);

  useEffect(() => fijar({ requerido }), [requerido]);

  return (
    <Card data-testid="flujo-cuenta">
      <CardHeader>
        <CardTitle>{t("cuentas.workflow.titulo")}</CardTitle>
        <CardDescription>{t("cuentas.workflow.descripcion")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1.5">
        <Label htmlFor="cuenta-workflow">{t("cuentas.workflow.campo")}</Label>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={elegido ?? ""} onValueChange={(v) => fijar({ elegido: v })}>
            <SelectTrigger
              id="cuenta-workflow"
              className="w-full sm:w-80"
              data-testid="cuenta-flujo"
              aria-invalid={requerido && !elegido}
            >
              <SelectValue placeholder={t(opciones.length ? "cuentas.workflow.elegir" : "cuentas.workflow.ninguno")} />
            </SelectTrigger>
            <SelectContent>
              {opciones.map((w) => (
                <SelectItem key={w.id} value={w.id} data-testid={`cuenta-flujo-${w.id}`}>
                  {w.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <ActionTooltip label={t("cuentas.workflow.ver")}>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={!actual}
              aria-label={t("cuentas.workflow.ver")}
              onClick={() => setViendo(true)}
              data-testid="cuenta-flujo-ver"
            >
              <Eye />
            </Button>
          </ActionTooltip>
          <Button variant="link" asChild data-testid="cuenta-flujo-crear">
            <Link href={`/flujos/nuevo?canal=${canal}`} target="_blank" rel="noopener">
              {t("cuentas.workflow.crear")}
              <ExternalLink />
            </Link>
          </Button>
        </div>
        {requerido && !elegido && (
          <p className="text-xs text-destructive" data-testid="cuenta-flujo-requerido">
            {t("cuentas.workflow.requerido")}
          </p>
        )}
        <p className="text-xs text-muted-foreground">{t("cuentas.workflow.ayuda")}</p>
      </CardContent>

      <VerWorkflowDialog
        open={viendo}
        onOpenChange={setViendo}
        titulo={actual?.nombre}
        descripcion={t("workflows.soloLectura")}
        workflow={actual && publicada(actual)?.workflow}
        canal={canal}
      />
    </Card>
  );
}
