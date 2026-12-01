"use client";

// MOCK: el borrador se autoguarda en el catálogo de localStorage.
// REAL: PUT del borrador a la API de workflows de olimpo-api (autoguardado);
// publicar y mergear son operaciones propias de esa API.

import { useCallback, useState } from "react";
import { useParams } from "next/navigation";
import { Check, Pencil } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ActionTooltip } from "@/components/layout/action-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { infoCanal } from "@/components/cuentas/tipos";
import { MergearEnMio, PublicarBorrador } from "@/components/workflow/acciones-borrador";
import { NombreDialog } from "@/components/workflow/dialogos-catalogo";
import { WorkflowEditor } from "@/components/workflow/workflow-editor";
import { useT } from "@/lib/i18n";
import { usuarioActual } from "@/lib/mock-claves-api";
import { campanias, type Workflow } from "@/lib/mock-data";
import {
  estaAlDia,
  fechaCorta,
  guardarBorrador,
  nombreUsuario,
  renombrarBorrador,
  useWorkflow,
} from "@/lib/mock-workflows";

const opcionesCampania = campanias.map((c) => ({ id: c.id, nombre: c.nombre }));

// Editor de un borrador. El dueño lo edita y se guarda solo (sin botón
// guardar); los demás lo ven en solo lectura y pueden mergearlo al suyo.
export default function BorradorPage() {
  const t = useT();
  const { id, borradorId } = useParams<{ id: string; borradorId: string }>();
  const { wf, listo } = useWorkflow(id);
  const [renombrando, setRenombrando] = useState(false);
  const [mergeando, setMergeando] = useState(false);
  const borrador = wf?.borradores.find((b) => b.id === borradorId);

  const autoguardar = useCallback((workflow: Workflow) => guardarBorrador(id, borradorId, workflow), [id, borradorId]);

  if (!wf || !borrador) {
    // Un borrador publicado o mergeado deja de existir.
    return listo ? (
      <div className="flex flex-col gap-6">
        <PageHeader title={t("workflows.borradores.noExiste")} backHref={wf ? `/flujos/${wf.id}` : "/flujos"} />
      </div>
    ) : null;
  }

  const propio = borrador.duenoId === usuarioActual.id;
  const canal = infoCanal(wf.canal);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-2">
            {borrador.nombre}
            {propio && (
              <ActionTooltip label={t("workflows.borradores.renombrar")}>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("workflows.borradores.renombrar")}
                  onClick={() => setRenombrando(true)}
                  data-testid="renombrar-borrador"
                >
                  <Pencil />
                </Button>
              </ActionTooltip>
            )}
          </span>
        }
        description={
          <span className="flex flex-wrap items-center gap-2">
            <canal.icon className="size-4" />
            {wf.nombre}
            <span>·</span>
            {t("workflows.borrador.de", {
              usuario: nombreUsuario(borrador.duenoId),
              version: borrador.baseVersion > 0 ? t("workflows.version", { n: borrador.baseVersion }) : t("workflows.borradores.sinVersion"),
            })}
            {!estaAlDia(wf, borrador) && <Badge variant="secondary">{t("workflows.borradores.desactualizado")}</Badge>}
          </span>
        }
        backHref={`/flujos/${wf.id}`}
        actions={
          propio ? (
            <>
              {/* Autoguardado: no hay botón guardar, solo el indicador. */}
              <span className="flex items-center gap-1 text-sm text-muted-foreground" data-testid="indicador-guardado">
                <Check className="size-4" />
                {t("workflows.guardado", { hora: fechaCorta(borrador.editadoEl) })}
              </span>
              <PublicarBorrador wf={wf} borrador={borrador} />
            </>
          ) : (
            <>
              <Badge variant="outline">{t("workflows.soloLectura")}</Badge>
              <Button onClick={() => setMergeando(true)} data-testid="mergear-en-mio">
                {t("workflows.mergear.titulo")}
              </Button>
            </>
          )
        }
      />

      <Card>
        <CardContent>
          <WorkflowEditor
            // Se rearma cuando el contenido cambia desde afuera (merge o traer cambios).
            key={`${borrador.id}-${borrador.revision}`}
            initialWorkflow={borrador.workflow}
            campanias={opcionesCampania}
            soloTexto={wf.canal !== "sipcall"}
            soloLectura={!propio}
            onChange={propio ? autoguardar : undefined}
          />
        </CardContent>
      </Card>

      <NombreDialog
        open={renombrando}
        onOpenChange={setRenombrando}
        titulo={t("workflows.borradores.renombrar")}
        inicial={borrador.nombre}
        accion={t("common.acciones.guardar")}
        onConfirmar={(nombre) => {
          renombrarBorrador(wf.id, borrador.id, nombre);
          setRenombrando(false);
        }}
      />

      {mergeando && <MergearEnMio wf={wf} origen={borrador} open onOpenChange={setMergeando} />}
    </div>
  );
}
