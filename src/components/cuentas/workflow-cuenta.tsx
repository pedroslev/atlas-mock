"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { ExternalLink, Eye } from "lucide-react";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/lib/i18n";
import { puedeModulo } from "@/lib/mock-claves-api";
import { publicada, useWorkflows, type CanalWorkflow } from "@/lib/mock-workflows";

// Workflow elegido en la cuenta. Es un store mínimo (como estado-conexiones)
// porque el selector (en CuentaForm) y «Confirmar» (en la PageHeader de la
// página) no comparten un padre de cliente. `inicial` es el que tenía la
// cuenta al abrirla: cambiarlo avisa antes de guardar.
// `faltaDato`: el formulario tiene un dato obligatorio sin completar (por
// ejemplo, la dirección de una cuenta de email) y «Confirmar» no guarda.
type Eleccion = { requerido: boolean; elegido?: string; inicial?: string; faltaDato?: boolean };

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

/** Marca si falta un dato obligatorio del formulario de la cuenta. */
export function fijarFaltaDato(falta: boolean) {
  if (eleccion.faltaDato !== falta) fijar({ faltaDato: falta });
}

export function useWorkflowElegido() {
  return useSyncExternalStore(suscribir, leer, leer);
}

/**
 * Selector de workflow de la cuenta (obligatorio si la cuenta recibe
 * interacciones). Lista solo workflows del canal de la cuenta con versión
 * publicada; el ojo abre el flujo publicado en solo lectura (otra pestaña) y «Crear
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
          {/* El ojo (Flujos.lectura) abre el editor del flujo en otra pestaña, con la
              versión publicada en solo lectura. */}
          {puedeModulo("Flujos", "lectura") && (
          <ActionTooltip label={t("cuentas.workflow.ver")} atajo="ver">
            {actual ? (
              <Button variant="outline" size="icon" asChild aria-label={t("cuentas.workflow.ver")} data-testid="cuenta-flujo-ver">
                <Link href={`/flujos/${actual.id}?version=publicada`} target="_blank" rel="noopener">
                  <Eye />
                </Link>
              </Button>
            ) : (
              <Button type="button" variant="outline" size="icon" disabled aria-label={t("cuentas.workflow.ver")} data-testid="cuenta-flujo-ver">
                <Eye />
              </Button>
            )}
          </ActionTooltip>
          )}
          {/* «Crear flujo» solo con Flujos.escritura. */}
          {puedeModulo("Flujos", "escritura") && (
          <Button atajo="nuevo" variant="link" asChild data-testid="cuenta-flujo-crear">
            <Link href={`/flujos/nuevo?canal=${canal}`} target="_blank" rel="noopener">
              {t("cuentas.workflow.crear")}
              <ExternalLink />
            </Link>
          </Button>
          )}
        </div>
        {/* Línea reservada siempre (min-h-4 = una línea text-xs): el aviso de
            flujo requerido aparece y se va sin empujar la ayuda de abajo. */}
        <p
          className="min-h-4 text-xs text-destructive"
          data-testid="cuenta-flujo-requerido"
          role={requerido && !elegido ? "alert" : undefined}
        >
          {requerido && !elegido && t("cuentas.workflow.requerido")}
        </p>
        <p className="text-xs text-muted-foreground">{t("cuentas.workflow.ayuda")}</p>
      </CardContent>
    </Card>
  );
}
