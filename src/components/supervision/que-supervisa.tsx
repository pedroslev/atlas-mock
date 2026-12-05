"use client";

// Detalle del usuario → Qué supervisa (ATLAS-1620). Solo consulta.

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useT } from "@/lib/i18n";
import { getCampania, getGrupoTrabajo, getProyecto } from "@/lib/mock-data";
import { limiteVacio, useSupervision, type Asignacion } from "@/lib/mock-supervision";
import { detalleLimite } from "./supervisores-card";

export function QueSupervisa({ usuarioId }: { usuarioId: string }) {
  const t = useT();
  const s = useSupervision();
  const mias = s.asignaciones.filter((a) => a.usuarioId === usuarioId);

  function destino(a: Asignacion) {
    switch (a.tipo) {
      case "general":
        return { texto: t("supervision.que.todo"), href: "/configuracion/supervisores" };
      case "area":
        return {
          texto: t("supervision.que.area", { nombre: s.areas.find((x) => x.id === a.destinoId)?.nombre ?? "" }),
          href: `/grupos-de-trabajo/areas/${a.destinoId}`,
        };
      case "grupo":
        return {
          texto: t("supervision.que.grupo", { nombre: getGrupoTrabajo(a.destinoId)?.nombre ?? "" }),
          href: `/grupos-de-trabajo/${a.destinoId}`,
        };
      case "proyecto":
        return {
          texto: t("supervision.que.proyecto", { nombre: getProyecto(a.destinoId)?.nombre ?? "" }),
          href: `/proyectos/${a.destinoId}`,
        };
      default:
        return {
          texto: t("supervision.que.campania", { nombre: getCampania(a.destinoId)?.nombre ?? "" }),
          href: `/campanias/${a.destinoId}`,
        };
    }
  }

  return (
    <Card data-testid="que-supervisa">
      <CardHeader>
        <CardTitle>{t("supervision.que.titulo")}</CardTitle>
        <CardDescription>{t("supervision.que.desc")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {mias.length === 0 && <p className="text-sm text-muted-foreground">{t("supervision.que.nada")}</p>}
        {mias.map((a) => {
          const d = destino(a);
          return (
            <div
              key={`${a.tipo}:${a.destinoId}`}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg px-3 py-2 text-sm ring-1 ring-foreground/10"
            >
              <Link href={d.href} className="font-medium hover:underline">{d.texto}</Link>
              {a.limite &&
                (limiteVacio(s, a.limite) ? (
                  <Badge variant="destructive">{t("supervision.nadie")}</Badge>
                ) : (
                  <span className="text-muted-foreground">{t("supervision.veA", { detalle: detalleLimite(t, s, a.limite) })}</span>
                ))}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
