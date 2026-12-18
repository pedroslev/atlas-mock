"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { MensajeRepetido } from "@/components/layout/campos-unicos";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { infoCanal } from "@/components/cuentas/tipos";
import { useT } from "@/lib/i18n";
import { CANALES_WORKFLOW, crearWorkflow, nombreRepetido, type CanalWorkflow } from "@/lib/mock-workflows";

// Alta de workflow: nombre (único en el tenant), canal (fijo desde acá: los
// nodos se adaptan a él) y descripción. Crear abre el primer borrador en el
// editor; el workflow no atiende nada hasta que se publica.
export function NuevoWorkflowForm({ canalInicial }: { canalInicial?: CanalWorkflow }) {
  const t = useT();
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [canal, setCanal] = useState<CanalWorkflow | undefined>(
    CANALES_WORKFLOW.includes(canalInicial as CanalWorkflow) ? canalInicial : undefined,
  );
  const repetido = nombreRepetido(nombre);
  const listo = nombre.trim() && !repetido && canal;

  function crear() {
    if (!listo) return;
    const { id, borradorId } = crearWorkflow({ nombre, canal, descripcion });
    router.push(`/flujos/${id}?borrador=${borradorId}`);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("workflows.nuevo")}
        backHref="/flujos"
        actions={
          <>
            <Button atajo="cancelar" variant="outline" asChild>
              <Link href="/flujos">{t("common.acciones.cancelar")}</Link>
            </Button>
            <Button atajo="confirmar" onClick={crear} disabled={!listo} data-guarda-cambios data-testid="crear-flujo">
              {t("workflows.crear")}
            </Button>
          </>
        }
      />
      <Card>
        <CardHeader>
          <CardTitle>{t("workflows.datos")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="workflow-nombre">{t("common.comunes.nombre")}</Label>
            <Input
              id="workflow-nombre"
              data-testid="flujo-nombre"
              value={nombre}
              aria-invalid={repetido}
              placeholder={t("workflows.nombrePlaceholder")}
              onChange={(e) => setNombre(e.target.value)}
            />
            {repetido && <MensajeRepetido />}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="workflow-canal">{t("workflows.col.canal")}</Label>
            <Select value={canal} onValueChange={(v) => setCanal(v as CanalWorkflow)}>
              <SelectTrigger id="workflow-canal" className="w-full" data-testid="flujo-canal">
                <SelectValue placeholder={t("workflows.canalPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {CANALES_WORKFLOW.map((c) => {
                  const { icon: Icono, tKey } = infoCanal(c);
                  return (
                    <SelectItem key={c} value={c} data-testid={`flujo-canal-${c}`}>
                      <Icono className="size-4" />
                      {t(tKey)}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{t("workflows.canalAyuda")}</p>
          </div>
          <div className="flex flex-col gap-1.5 lg:col-span-2">
            <Label htmlFor="workflow-descripcion">{t("common.comunes.descripcion")}</Label>
            <Textarea
              id="workflow-descripcion"
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
