"use client";

import { use } from "react";
import Link from "next/link";
import { PencilRuler } from "lucide-react";
import { IconoCriticidad } from "@/components/notificaciones/criticidad";
import { PageHeader } from "@/components/layout/page-header";
import { ALERTA_VACIA, condicionesIniciales, esDeConducta, fraseCuando, PLANTILLAS, useAlertas, VIGILA, type Alerta } from "@/lib/alertas";
import { useT } from "@/lib/i18n";
import { AlertaEditor } from "../alerta-editor";

const TARJETA =
  "flex items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary hover:bg-accent/40";

// Una sección por cosa a vigilar; lo que hace el agente va junto, después de Agente.
const SECCIONES = VIGILA.flatMap((v) => {
  const seccion = { id: v as string, titulo: `alertas.vigila.${v}`, casos: PLANTILLAS.filter((p) => p.vigila === v && !esDeConducta(p)) };
  return v === "agente"
    ? [seccion, { id: "conducta", titulo: "alertas.conducta", casos: PLANTILLAS.filter(esDeConducta) }]
    : [seccion];
});

// Primero se elige un caso armado o desde cero; después se ajusta en la misma
// pantalla que la edición. Duplicar saltea el primer paso.
export default function NuevaAlertaPage({
  searchParams,
}: {
  searchParams: Promise<{ desde?: string; duplicar?: string }>;
}) {
  const t = useT();
  const { desde, duplicar } = use(searchParams);
  const original = useAlertas().find((a) => a.id === duplicar);
  const plantilla = PLANTILLAS.find((p) => p.id === desde);

  if (original) return <AlertaEditor key={original.id} inicial={{ ...original, id: "", abiertas: 0 }} />;
  if (plantilla)
    return (
      <AlertaEditor
        key={plantilla.id}
        inicial={{ ...ALERTA_VACIA, ...plantilla, id: "", nombre: t(`alertas.plantilla.${plantilla.id}`) } as Alerta}
      />
    );
  if (desde === "cero")
    return <AlertaEditor key="cero" inicial={{ ...ALERTA_VACIA, id: "", ...condicionesIniciales("agente") }} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("alertas.plantilla.titulo")} description={t("alertas.plantilla.ayuda")} backHref="/alertas" />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Link href="/alertas/nueva?desde=cero" className={`${TARJETA} border-dashed`} data-testid="plantilla-cero">
          <PencilRuler className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
          <span className="flex flex-col gap-1">
            <span className="text-sm font-medium">{t("alertas.plantilla.cero")}</span>
            <span className="text-xs text-muted-foreground">{t("alertas.plantilla.cero.ayuda")}</span>
          </span>
        </Link>
      </div>
      {SECCIONES.map(({ id, titulo, casos }) => (
        <section key={id} className="flex flex-col gap-2" data-testid={`casos-${id}`}>
          <h2 className="text-sm font-medium text-muted-foreground">{t(titulo)}</h2>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {casos.map((p) => (
              <Link key={p.id} href={`/alertas/nueva?desde=${p.id}`} className={TARJETA} data-testid={`plantilla-${p.id}`}>
                <IconoCriticidad criticidad={p.criticidad ?? ALERTA_VACIA.criticidad} className="mt-0.5" />
                <span className="flex flex-col gap-1">
                  <span className="text-sm font-medium">{t(`alertas.plantilla.${p.id}`)}</span>
                  <span className="text-xs text-muted-foreground">
                    {fraseCuando({ ...ALERTA_VACIA, ...p }, t).replace(/,$/, ".")}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
