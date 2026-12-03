"use client";

// Permisos de supervisión del grupo (ATLAS-1620): qué pueden hacer sus miembros
// sobre lo que supervisan. Ver en vivo no está: viene con la asignación.
// Susurrar, intervenir y tomar incluyen monitorear.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useT } from "@/lib/i18n";
import type { PermisoSupervision } from "@/lib/mock-data";

const SECCIONES: { titulo: string; permisos: PermisoSupervision[] }[] = [
  { titulo: "interaccion", permisos: ["monitorear", "susurrar", "intervenir", "tomar", "finalizar", "marcar"] },
  { titulo: "agente", permisos: ["verPantalla", "notificar", "desloguear", "cambiarEstado"] },
  { titulo: "revision", permisos: ["revisar"] },
];

const EN_REVISION: PermisoSupervision[] = ["finalizar", "marcar", "cambiarEstado"];
const INCLUYEN_MONITOREAR: PermisoSupervision[] = ["susurrar", "intervenir", "tomar"];

export function PermisosSupervision({ iniciales }: { iniciales: PermisoSupervision[] }) {
  const t = useT();
  const [permisos, setPermisos] = useState<PermisoSupervision[]>(iniciales);

  function toggle(p: PermisoSupervision) {
    setPermisos((actuales) => {
      if (actuales.includes(p)) {
        const fuera = p === "monitorear" ? [p, ...INCLUYEN_MONITOREAR] : [p];
        return actuales.filter((x) => !fuera.includes(x));
      }
      const nuevos = new Set([...actuales, p]);
      if (INCLUYEN_MONITOREAR.includes(p)) nuevos.add("monitorear");
      return [...nuevos];
    });
  }

  return (
    <div className="flex flex-col gap-2" data-testid="permisos-supervision">
      <h3 className="text-sm font-semibold text-foreground">{t("supervision.permisos.titulo")}</h3>
      <p className="text-sm text-muted-foreground">{t("supervision.permisos.desc")}</p>
      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        {SECCIONES.map((seccion, i) => (
          <div key={seccion.titulo}>
            <div className={`border-b bg-muted/50 px-3 py-2 text-sm font-medium${i > 0 ? " border-t" : ""}`}>
              {t(`supervision.permisos.${seccion.titulo}`)}
            </div>
            {seccion.permisos.map((p, j) => (
              <label
                key={p}
                className={`grid grid-cols-[24px_minmax(0,280px)_1fr] items-center gap-x-2 px-3 py-2 text-sm${j > 0 ? " border-t" : ""}`}
              >
                <Checkbox
                  checked={permisos.includes(p)}
                  onCheckedChange={() => toggle(p)}
                  data-testid={`permiso-supervision-${p}`}
                />
                <span className="flex flex-wrap items-center gap-2 font-medium">
                  {t(`supervision.permiso.${p}`)}
                  {EN_REVISION.includes(p) && <Badge variant="secondary">{t("supervision.permisos.enRevision")}</Badge>}
                </span>
                <span className="text-muted-foreground">{t(`supervision.permiso.${p}.ayuda`)}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
