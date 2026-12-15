"use client";

// Campañas y grupos que no tienen a nadie asignado (la supervisión general no
// cuenta como "propio"). Cada uno abre el alta con ese destino ya elegido.

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useT } from "@/lib/i18n";
import { campanias, gruposTrabajo } from "@/lib/mock-data";
import { puedeModulo } from "@/lib/mock-claves-api";
import { alcanza, esGeneral, usuario, useReglas, useSupervision } from "@/lib/mock-supervision";

export function SinSupervisor() {
  const t = useT();
  const s = useSupervision();
  const vigentes = useReglas().filter((r) => usuario(r.usuarioId)?.habilitado);
  const limitadas = vigentes.filter((r) => !esGeneral(r));

  const filas = [
    {
      tipo: "campania" as const,
      titulo: t("supervision.sin.campanias"),
      items: campanias.filter((c) => !limitadas.some((r) => alcanza(r, "campania", c.id, s.areaDeGrupo))),
    },
    {
      tipo: "grupo" as const,
      titulo: t("supervision.sin.grupos"),
      items: gruposTrabajo.filter((g) => !limitadas.some((r) => alcanza(r, "grupo", g.id, s.areaDeGrupo))),
    },
  ].filter((f) => f.items.length > 0);

  if (filas.length === 0) return null;

  return (
    <Card data-testid="sin-supervisor" className="shrink-0">
      <CardHeader>
        <CardTitle>
          {t(vigentes.some(esGeneral) ? "supervision.sin.titulo" : "supervision.sin.nadie")}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {filas.map((f) => (
          <div key={f.tipo} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="w-24 text-muted-foreground">{f.titulo}</span>
            {f.items.map((x) => (
              <Badge key={x.id} variant="outline" asChild={puedeModulo("Supervisión", "escritura")}>
                {puedeModulo("Supervisión", "escritura") ? (
                  <Link href={`/supervision/nueva?${f.tipo}=${x.id}`}>{x.nombre}</Link>
                ) : (
                  x.nombre
                )}
              </Badge>
            ))}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
